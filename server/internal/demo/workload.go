package demo

import (
	"fmt"
	"math"
	"math/rand/v2"
	"time"

	"sarwa.local/market/internal/market"
)

// Burst schedule of the benchmark protocol: each 30 s period has 20 s of
// steady input and then 10 s at 20 events per instrument per second.
const (
	period      = 220 // frames per 30 s period: 20 steady + 200 burst
	steadyCount = 20
	burstStep   = 50 * time.Millisecond
)

// Workload replaces the Demo trading pace for local benchmarks. Every
// instrument trades on every frame, once a second or in bursts. It is never
// served by the hosted Demo.
type Workload struct {
	Catalog
	Burst bool
	Drop  time.Duration // close each stream after this long; 0 keeps it open
	Unit  time.Duration // real length of one schedule second; 0 means 1 s
}

// offset is the schedule time of frame k after the snapshot, in schedule seconds.
func (w Workload) offset(k int) time.Duration {
	if !w.Burst || k <= 0 {
		return time.Duration(k) * time.Second
	}
	p, r := (k-1)/period, (k-1)%period
	at := time.Duration(30*p) * time.Second
	if r < steadyCount {
		return at + time.Duration(r+1)*time.Second
	}
	return at + steadyCount*time.Second + time.Duration(r-steadyCount+1)*burstStep
}

// At is the real delay of frame k after the snapshot.
func (w Workload) At(k int) time.Duration {
	unit := w.Unit
	if unit == 0 {
		unit = time.Second
	}
	o := w.offset(k)
	return o/time.Second*unit + o%time.Second*unit/time.Second
}

// DropAfter is how long a stream stays open before the server drops it.
func (w Workload) DropAfter() time.Duration { return w.Drop }

// Tick moves every instrument once. Tick n is frame n+2, after the two
// scripted ATLS frames, and trades at that frame's schedule time.
func (w Workload) Tick(last map[string]market.Latest, n int) map[string]market.Latest {
	at := noon.Add(w.offset(n + 2))
	r := rand.New(rand.NewPCG(uint64(n), 23))
	next := map[string]market.Latest{}
	for _, s := range stocks {
		prev, ok := last[s.ID]
		if !ok {
			continue
		}
		var whole, fraction int
		fmt.Sscanf(prev.Price, "%d.%d", &whole, &fraction)
		old := whole*100 + fraction
		price := int(math.Round(float64(old) * math.Exp(r.NormFloat64()*0.0004)))
		if price == old {
			price = old + 1
			if r.IntN(2) == 0 && old > 1 {
				price = old - 1
			}
		}
		v, _ := prev.Apply(market.Trade{ID: fmt.Sprintf("%s-w%d", s.ID, n), At: at, Price: cents(max(price, 1))})
		next[s.ID] = v
	}
	return next
}
