package demo_test

import (
	"context"
	"reflect"
	"runtime"
	"sync"
	"testing"

	"sarwa.local/market/internal/demo"
)

func allocated(f func()) uint64 {
	var before, after runtime.MemStats
	runtime.GC()
	runtime.ReadMemStats(&before)
	f()
	runtime.ReadMemStats(&after)
	return after.TotalAlloc - before.TotalAlloc
}

// M6 hosted Demo: Markets requests 1D history for all 24 rows at launch. On
// the VPS each request built a year of minute samples and 24 at once exceeded
// the 96 MB service limit. History is deterministic, so a repeat costs little
// and concurrent first requests compute once.
func TestDemoHistoryMemory(t *testing.T) {
	c := demo.Catalog{}
	ids := []string{"demo-kite", "demo-nova", "demo-pine"}
	for _, period := range []string{"1D", "1W", "1Y"} {
		cold := allocated(func() {
			if _, err := c.History(context.Background(), ids[0], period); err != nil {
				t.Fatal(err)
			}
		})
		if cold > 16<<20 {
			t.Errorf("%s first request allocated %d MB", period, cold>>20)
		}
		warm := allocated(func() { c.History(context.Background(), ids[0], period) })
		if warm > 256<<10 {
			t.Errorf("%s repeat allocated %d KB", period, warm>>10)
		}
	}
	var wg sync.WaitGroup
	results := make([]any, 24)
	concurrent := allocated(func() {
		for i := range results {
			wg.Add(1)
			go func() {
				defer wg.Done()
				s, _ := c.History(context.Background(), ids[1], "1D")
				results[i] = s
			}()
		}
		wg.Wait()
	})
	if concurrent > 16<<20 {
		t.Errorf("24 concurrent first requests allocated %d MB", concurrent>>20)
	}
	for _, r := range results[1:] {
		if !reflect.DeepEqual(r, results[0]) {
			t.Fatal("concurrent requests disagree")
		}
	}
}
