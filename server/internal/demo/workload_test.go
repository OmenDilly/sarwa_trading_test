package demo_test

import (
	"reflect"
	"testing"
	"time"

	"sarwa.local/market/internal/demo"
	"sarwa.local/market/internal/market"
)

// Benchmark protocol: steady input is one event per instrument per second.
func TestSteadyWorkloadSchedule(t *testing.T) {
	w := demo.Workload{}
	for k, want := range map[int]time.Duration{0: 0, 1: time.Second, 2: 2 * time.Second, 25: 25 * time.Second, 120: 120 * time.Second} {
		if got := w.At(k); got != want {
			t.Errorf("frame %d at %v, want %v", k, got, want)
		}
	}
}

// Bursts: ten seconds at 20 events per instrument per second in every 30 s.
func TestBurstWorkloadSchedule(t *testing.T) {
	w := demo.Workload{Burst: true}
	cases := map[int]time.Duration{
		0: 0, 1: time.Second, 20: 20 * time.Second,
		21: 20*time.Second + 50*time.Millisecond, 220: 30 * time.Second,
		221: 31 * time.Second, 240: 50 * time.Second, 241: 50*time.Second + 50*time.Millisecond,
		440: 60 * time.Second,
	}
	for k, want := range cases {
		if got := w.At(k); got != want {
			t.Errorf("frame %d at %v, want %v", k, got, want)
		}
	}
	perSecond := map[int]int{}
	for k := 1; k <= 440; k++ {
		perSecond[int((w.At(k)-time.Nanosecond)/time.Second)]++
	}
	if perSecond[5] != 1 || perSecond[25] != 20 || perSecond[55] != 20 || perSecond[35] != 1 {
		t.Errorf("frames per second %v", perSecond)
	}
	fast := demo.Workload{Burst: true, Unit: 10 * time.Millisecond}
	if got := fast.At(221); got != 310*time.Millisecond {
		t.Errorf("scaled frame at %v", got)
	}
}

// Every instrument trades on every tick, deterministically and in order.
func TestWorkloadTickTradesEveryInstrument(t *testing.T) {
	w := demo.Workload{Burst: true}
	frames := w.Replay()
	last := map[string]market.Latest{}
	for _, f := range frames {
		for id, v := range f {
			last[id] = v
		}
	}
	first := w.Tick(last, 1)
	if len(first) != len(w.Instruments()) {
		t.Fatalf("%d of %d instruments traded", len(first), len(w.Instruments()))
	}
	for id, v := range first {
		if v.Price == last[id].Price || v.Version <= last[id].Version {
			t.Fatalf("%s did not move: %+v after %+v", id, v, last[id])
		}
	}
	if !reflect.DeepEqual(first, w.Tick(last, 1)) {
		t.Fatal("tick is not deterministic")
	}
	// Tick n is frame n+2 after the two scripted ATLS frames.
	want := time.Date(2026, 12, 17, 17, 0, 20, 100_000_000, time.UTC)
	if at := w.Tick(last, 20)["demo-kite"].At; !at.Equal(want) {
		t.Errorf("tick 20 traded at %v, want %v", at, want)
	}
}
