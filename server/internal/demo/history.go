package demo

import (
	"context"
	"sync"

	"sarwa.local/market/internal/market"
)

// History is deterministic, so each instrument and period is computed once.
// One lock serializes first computations: 24 rows asking at launch build one
// tape at a time instead of 24 at once. Callers must not modify the result.
var history = struct {
	sync.Mutex
	series map[[2]string]market.Series
}{series: map[[2]string]market.Series{}}

// History serves dense synthetic bars: minutes for 1D, 15-minute buckets
// over five sessions for 1W and daily bars for 1Y. Every range ends at the
// replay price at noon on 17 Dec 2026, where the stream continues.
func (Catalog) History(_ context.Context, id, period string) (market.Series, error) {
	history.Lock()
	defer history.Unlock()
	key := [2]string{id, period}
	if s, ok := history.series[key]; ok {
		return s, nil
	}
	s, err := build(id, period)
	if err == nil {
		history.series[key] = s
	}
	return s, err
}

func build(id, period string) (market.Series, error) {
	days, err := sessions()
	if err != nil {
		return market.Series{}, err
	}
	shown := days
	switch period {
	case "1D":
		shown = days[len(days)-1:]
	case "1W":
		shown = days[len(days)-5:]
	}
	_, step := market.Resolution(period)
	var input []market.Sample
	for _, s := range stocks {
		if s.ID != id {
			continue
		}
		bars := tape(s, days)
		// Fold only the shown sessions; earlier minutes only seed the walk.
		for d := len(days) - len(shown); d < len(bars); d++ {
			input = append(input, samples(days[d], bars[d], step)...)
		}
	}
	return market.Aggregate(id, period, shown, noon, input)
}
