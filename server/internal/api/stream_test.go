package api_test

import (
	"context"
	"encoding/json"
	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
	"net/http/httptest"
	"os"
	"reflect"
	"sarwa.local/market/internal/api"
	"sarwa.local/market/internal/demo"
	"sarwa.local/market/internal/market"
	"testing"
	"time"
)

func TestS2R1DemoStream(t *testing.T) {
	s := httptest.NewServer(api.New(demo.Catalog{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), 8*time.Second)
	defer cancel()
	c, _, err := websocket.Dial(ctx, "ws"+s.URL[4:]+"/v1/stream", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.CloseNow()
	data, err := os.ReadFile("../../../contracts/v1/stream.demo.json")
	if err != nil {
		t.Fatal(err)
	}
	var frames []map[string]any
	if err = json.Unmarshal(data, &frames); err != nil {
		t.Fatal(err)
	}
	send := func() {
		if err := wsjson.Write(ctx, c, frames[0]); err != nil {
			t.Fatal(err)
		}
	}
	read := func() map[string]any {
		var msg map[string]any
		if err := wsjson.Read(ctx, c, &msg); err != nil {
			t.Fatal(err)
		}
		return msg
	}
	frames[0]["source"] = "live"
	send()
	if read()["type"] != "error" {
		t.Fatal("accepted Live")
	}
	frames[0]["source"] = "demo"
	send()
	send()
	var epoch string
	for _, want := range frames[1:] {
		got := read()
		for _, q := range got["quotes"].([]any) {
			rev := q.(map[string]any)["revision"].(map[string]any)
			if epoch == "" {
				epoch = rev["epoch"].(string)
			}
			if epoch == "" || rev["epoch"] != epoch {
				t.Fatal("unstable epoch")
			}
			rev["epoch"] = "example"
		}
		if !reflect.DeepEqual(got, want) {
			t.Fatalf("unexpected frame %+v", got)
		}
	}
	// S2: after the scripted replay the synthetic market keeps trading.
	last := map[string]float64{}
	for range 2 {
		got := read()
		quotes, _ := got["quotes"].([]any)
		if got["type"] != "quotes" || len(quotes) == 0 {
			t.Fatalf("replay stopped %+v", got)
		}
		for _, q := range quotes {
			q := q.(map[string]any)
			version := q["revision"].(map[string]any)["version"].(float64)
			if version <= last[q["instrumentId"].(string)] || q["changePercent"] == nil {
				t.Fatalf("invalid continuation %+v", q)
			}
			last[q["instrumentId"].(string)] = version
		}
	}
}

type fakeLive struct{}

func (fakeLive) Instruments() []market.Instrument {
	return []market.Instrument{{ID: "us-test"}, {ID: "us-other"}}
}
func (fakeLive) Run(ctx context.Context, publish func(market.Update) error) error {
	at := time.Date(2026, 1, 5, 14, 30, 0, 1, time.UTC)
	return publish(market.Update{Full: true, Session: market.Session{Open: at, Close: at.Add(time.Hour), Next: at.Add(24 * time.Hour)}, Values: map[string]market.Latest{"us-test": {Trade: market.Trade{At: at, Price: "104.80"}, Version: 2}, "us-other": {Version: 1}}, Received: map[string]time.Time{"us-test": at}})
}

func TestR3R6Live(t *testing.T) {
	s := httptest.NewServer(api.NewPrivate(demo.Catalog{}, fakeLive{}))
	defer s.Close()
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	c, _, err := websocket.Dial(ctx, "ws"+s.URL[4:]+"/v1/stream", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.CloseNow()
	if err = wsjson.Write(ctx, c, map[string]any{"type": "subscribe", "source": "live", "instrumentIds": []string{"us-test", "us-other"}, "subscriptionId": "one"}); err != nil {
		t.Fatal(err)
	}
	var msg struct {
		Context struct{ Market struct{ State string } }
		Quotes  []struct {
			Price    *string
			TradedAt *time.Time
		}
	}
	if err = wsjson.Read(ctx, c, &msg); err != nil {
		t.Fatal(err)
	}
	if msg.Context.Market.State != "closed" || len(msg.Quotes) != 2 || *msg.Quotes[0].Price != "104.80" || msg.Quotes[0].TradedAt == nil || msg.Quotes[1].Price != nil {
		t.Fatal("invalid closed snapshot")
	}
}
