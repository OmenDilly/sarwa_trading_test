package bench_test

import (
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"sarwa.local/market/internal/api"
	"sarwa.local/market/internal/bench"
	"sarwa.local/market/internal/demo"
)

// R1 under load: a subscriber counts frames, sees the scheduled drop and
// measures how long a fresh snapshot takes to arrive.
func TestSubscriberRecordsDropAndRecovery(t *testing.T) {
	w := demo.Workload{Burst: true, Unit: 10 * time.Millisecond, Drop: 400 * time.Millisecond}
	s := httptest.NewServer(api.New(w))
	defer s.Close()
	r, err := bench.Subscribe(t.Context(), bench.Config{Origin: s.URL, Duration: time.Second})
	if err != nil {
		t.Fatal(err)
	}
	if r.Drops < 1 || len(r.Recoveries) < 1 || r.Snapshots < 2 {
		t.Fatalf("missed the drop: %+v", r)
	}
	// 100 schedule seconds at steady pace would be 100 frames.
	if r.Frames < 150 || r.Quotes < r.Frames || r.Errors != 0 {
		t.Fatalf("unexpected counts: %+v", r)
	}
	if p := r.Gap(0.95); p <= 0 || p > 500*time.Millisecond {
		t.Fatalf("p95 gap %v", p)
	}
	for _, d := range r.Recoveries {
		if d <= 0 || d > 500*time.Millisecond {
			t.Fatalf("recovery %v", d)
		}
	}
}

// A slow subscriber reads late; the server must not stall other streams.
func TestSlowSubscriberDoesNotStallOthers(t *testing.T) {
	w := demo.Workload{Burst: true, Unit: 10 * time.Millisecond}
	s := httptest.NewServer(api.New(w))
	defer s.Close()
	done := make(chan bench.Report, 1)
	go func() {
		r, _ := bench.Subscribe(t.Context(), bench.Config{Origin: s.URL, Duration: time.Second, ReadDelay: 20 * time.Millisecond})
		done <- r
	}()
	fast, err := bench.Subscribe(t.Context(), bench.Config{Origin: s.URL, Duration: time.Second})
	if err != nil {
		t.Fatal(err)
	}
	slow := <-done
	if fast.Frames < 150 || slow.Frames >= fast.Frames || slow.Frames == 0 {
		t.Fatalf("fast %d frames, slow %d", fast.Frames, slow.Frames)
	}
}

// R4 and R5 on a device: the proxy fails the first history requests and
// holds chosen ranges back, so late and failed responses can be produced.
func TestFaultProxy(t *testing.T) {
	s := httptest.NewServer(api.New(demo.Catalog{}))
	defer s.Close()
	p, err := bench.NewProxy(s.URL, bench.Faults{FailHistory: 1, Delay: map[string]time.Duration{"1D": 300 * time.Millisecond}})
	if err != nil {
		t.Fatal(err)
	}
	ps := httptest.NewServer(p)
	defer ps.Close()
	get := func(path string) (int, time.Duration) {
		start := time.Now()
		res, err := http.Get(ps.URL + path)
		if err != nil {
			t.Fatal(err)
		}
		io.Copy(io.Discard, res.Body)
		res.Body.Close()
		return res.StatusCode, time.Since(start)
	}
	if code, _ := get("/v1/instruments/demo-atls/history?source=demo&range=1W"); code != http.StatusServiceUnavailable {
		t.Fatalf("first history answered %d", code)
	}
	if code, took := get("/v1/instruments/demo-atls/history?source=demo&range=1W"); code != 200 || took > 250*time.Millisecond {
		t.Fatalf("retry answered %d after %v", code, took)
	}
	if code, took := get("/v1/instruments/demo-atls/history?source=demo&range=1D"); code != 200 || took < 300*time.Millisecond {
		t.Fatalf("1D answered %d after %v, want a delay", code, took)
	}
	if code, _ := get("/v1/instruments?source=demo"); code != 200 {
		t.Fatalf("catalog answered %d", code)
	}
}
