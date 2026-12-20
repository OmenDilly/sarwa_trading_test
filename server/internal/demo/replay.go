package demo

import (
	"fmt"
	"math"
	"math/rand/v2"
	"time"

	"sarwa.local/market/internal/market"
)

// Replay starts a new synthetic clock for each accepted connection at noon,
// where History ends. Two scripted ATLS trades come first.
func (Catalog) Replay() []map[string]market.Latest {
	at := noon.Add(1)
	atlas := market.Latest{Trade: market.Trade{ID: "atls1", At: at, Price: "104.80"}, Version: 7}
	initial := map[string]market.Latest{"demo-atls": atlas}
	for _, s := range stocks[1:] {
		initial[s.ID] = market.Latest{Trade: market.Trade{ID: s.ID + "1", At: at, Price: s.price}, Version: 1}
	}
	up, _ := atlas.Apply(market.Trade{ID: "atls2", At: at.Add(1), Price: "105.10"})
	down, _ := up.Apply(market.Trade{ID: "atls3", At: at.Add(2), Price: "104.60"})
	return []map[string]market.Latest{initial, {"demo-atls": up}, {"demo-atls": down}}
}

// Tick continues the session after the scripted replay. Tick n trades n
// seconds after noon. The walk is deterministic for a given sequence, and it
// stops at the synthetic close.
func (Catalog) Tick(last map[string]market.Latest, n int) map[string]market.Latest {
	at := noon.Add(time.Duration(n) * time.Second)
	if !at.Before(noon.Add(4 * time.Hour)) {
		return nil
	}
	r := rand.New(rand.NewPCG(uint64(n), 17))
	next := map[string]market.Latest{}
	for _, s := range stocks {
		prev, ok := last[s.ID]
		if !ok || r.Float64() < 0.35 {
			continue
		}
		var whole, fraction int
		fmt.Sscanf(prev.Price, "%d.%d", &whole, &fraction)
		price := int(math.Round(float64(whole*100+fraction) * math.Exp(r.NormFloat64()*0.0007)))
		if price == whole*100+fraction || price < 1 {
			continue
		}
		v, _ := prev.Apply(market.Trade{ID: fmt.Sprintf("%s-t%d", s.ID, n), At: at, Price: cents(price)})
		next[s.ID] = v
	}
	return next
}
