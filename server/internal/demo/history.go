package demo

import (
	"context"
	"sarwa.local/market/internal/market"
)

// History serves dense synthetic bars: minutes for 1D, 15-minute buckets
// over five sessions for 1W and daily bars for 1Y. Every range ends at the
// replay price at noon on 17 Dec 2026, where the stream continues.
func (Catalog) History(_ context.Context, id, period string) (market.Series, error) {
	days, err := sessions()
	if err != nil {
		return market.Series{}, err
	}
	var minutes [][]market.Sample
	_, step := market.Resolution(period)
	for _, s := range stocks {
		if s.ID != id {
			continue
		}
		for d, bars := range tape(s, days) {
			minutes = append(minutes, samples(days[d], bars, step))
		}
	}
	switch period {
	case "1D":
		days = days[len(days)-1:]
	case "1W":
		days = days[len(days)-5:]
	}
	var input []market.Sample
	if len(minutes) > 0 {
		for _, day := range minutes[len(minutes)-len(days):] {
			input = append(input, day...)
		}
	}
	return market.Aggregate(id, period, days, noon, input)
}
