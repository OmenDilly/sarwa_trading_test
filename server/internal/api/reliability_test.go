package api_test

import (
	"context"
	"net/http"
	"net/http/httptest"
	"runtime"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
	"sarwa.local/market/internal/api"
	"sarwa.local/market/internal/demo"
	"sarwa.local/market/internal/market"
)

func demoSubscription(id string) map[string]any {
	ids := []string{}
	for _, i := range (demo.Catalog{}).Instruments() {
		ids = append(ids, i.ID)
	}
	return map[string]any{"type": "subscribe", "subscriptionId": id, "source": "demo", "instrumentIds": ids}
}

func dial(t *testing.T, ctx context.Context, url string) *websocket.Conn {
	t.Helper()
	c, _, err := websocket.Dial(ctx, "ws"+url[4:]+"/v1/stream", nil)
	if err != nil {
		t.Fatal(err)
	}
	return c
}

// Wait for background goroutines to settle back to a baseline.
func settles(baseline int) bool {
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if runtime.NumGoroutine() <= baseline {
			return true
		}
		time.Sleep(20 * time.Millisecond)
	}
	return false
}

// Bounded resources: concurrent streams above the cap are refused before
// the upgrade, and a closed stream frees its slot.
func TestM6StreamConnectionCap(t *testing.T) {
	s := httptest.NewServer(api.New(demo.Catalog{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()
	open := make([]*websocket.Conn, 0, api.MaxStreams)
	for range api.MaxStreams {
		open = append(open, dial(t, ctx, s.URL))
	}
	_, res, err := websocket.Dial(ctx, "ws"+s.URL[4:]+"/v1/stream", nil)
	if err == nil || res == nil || res.StatusCode != http.StatusServiceUnavailable {
		t.Fatalf("accepted a stream above the cap: %v", err)
	}
	open[0].Close(websocket.StatusNormalClosure, "")
	deadline := time.Now().Add(2 * time.Second)
	for {
		c, _, err := websocket.Dial(ctx, "ws"+s.URL[4:]+"/v1/stream", nil)
		if err == nil {
			c.CloseNow()
			break
		}
		if time.Now().After(deadline) {
			t.Fatal("closed stream kept its slot")
		}
		time.Sleep(20 * time.Millisecond)
	}
	for _, c := range open[1:] {
		c.CloseNow()
	}
}

// Invalid frames: malformed JSON closes the socket, and a client cannot
// make the server answer an unbounded run of rejected subscriptions.
func TestM6InvalidFrames(t *testing.T) {
	s := httptest.NewServer(api.New(demo.Catalog{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 5*time.Second)
	defer cancel()

	c := dial(t, ctx, s.URL)
	if err := c.Write(ctx, websocket.MessageText, []byte("{not json")); err != nil {
		t.Fatal(err)
	}
	if _, _, err := c.Read(ctx); err == nil {
		t.Fatal("malformed frame kept the socket open")
	}
	c.CloseNow()

	c = dial(t, ctx, s.URL)
	defer c.CloseNow()
	bad := demoSubscription("bad")
	bad["source"] = "live"
	errors := 0
	for range api.MaxRejected + 2 {
		if wsjson.Write(ctx, c, bad) != nil {
			break
		}
	}
	for {
		var msg map[string]any
		if wsjson.Read(ctx, c, &msg) != nil {
			break
		}
		errors++
	}
	if errors != api.MaxRejected {
		t.Fatalf("answered %d rejected subscriptions, want %d then close", errors, api.MaxRejected)
	}
}

// Cross-origin browser pages cannot open the stream. Origin is not
// authentication; it only blocks cross-site WebSocket hijacking.
func TestM6RejectsForeignOrigin(t *testing.T) {
	s := httptest.NewServer(api.New(demo.Catalog{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 2*time.Second)
	defer cancel()
	_, res, err := websocket.Dial(ctx, "ws"+s.URL[4:]+"/v1/stream", &websocket.DialOptions{HTTPHeader: http.Header{"Origin": {"https://evil.example"}}})
	if err == nil || res == nil || res.StatusCode != http.StatusForbidden {
		t.Fatalf("accepted a foreign origin: %v", err)
	}
}

// Leaked connections: streams that subscribe, receive and drop leave no
// goroutines behind, including clients that vanish without a close frame.
func TestM6StreamsDoNotLeak(t *testing.T) {
	s := httptest.NewServer(api.New(demo.Catalog{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 8*time.Second)
	defer cancel()
	warm := dial(t, ctx, s.URL)
	warm.CloseNow()
	settles(0)
	baseline := runtime.NumGoroutine()
	for i := range 20 {
		c := dial(t, ctx, s.URL)
		if err := wsjson.Write(ctx, c, demoSubscription("leak")); err != nil {
			t.Fatal(err)
		}
		var msg map[string]any
		if err := wsjson.Read(ctx, c, &msg); err != nil {
			t.Fatal(err)
		}
		if i%2 == 0 {
			c.Close(websocket.StatusNormalClosure, "")
		} else {
			c.CloseNow()
		}
	}
	s.CloseClientConnections()
	if !settles(baseline) {
		t.Fatalf("goroutines grew from %d to %d", baseline, runtime.NumGoroutine())
	}
}

type holdingLive struct{ fakeLive }

func (h holdingLive) Run(ctx context.Context, publish func(market.Update) error) error {
	if err := h.fakeLive.Run(ctx, publish); err != nil {
		return err
	}
	<-ctx.Done()
	return ctx.Err()
}

// The private pair applies the same rejection budget as Demo.
func TestM6LiveRejectionBudget(t *testing.T) {
	s := httptest.NewServer(api.NewPrivate(demo.Catalog{}, holdingLive{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 3*time.Second)
	defer cancel()
	c := dial(t, ctx, s.URL)
	defer c.CloseNow()
	sub := map[string]any{"type": "subscribe", "source": "live", "instrumentIds": []string{"us-test", "us-other"}, "subscriptionId": "one"}
	if err := wsjson.Write(ctx, c, sub); err != nil {
		t.Fatal(err)
	}
	var msg map[string]any
	if err := wsjson.Read(ctx, c, &msg); err != nil || msg["type"] != "snapshot" {
		t.Fatalf("no snapshot: %v", err)
	}
	sub["subscriptionId"] = "two"
	for range api.MaxRejected + 2 {
		if wsjson.Write(ctx, c, sub) != nil {
			break
		}
	}
	errors := 0
	for wsjson.Read(ctx, c, &msg) == nil {
		errors++
	}
	if errors != api.MaxRejected || ctx.Err() != nil {
		t.Fatalf("answered %d rejected subscriptions, want %d then close", errors, api.MaxRejected)
	}
}
