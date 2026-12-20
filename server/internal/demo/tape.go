package demo

import (
	"fmt"
	"hash/fnv"
	"math"
	"math/rand/v2"
	"time"

	"sarwa.local/market/internal/market"
)

// The replay clock starts at noon in New York so the current session already
// has a morning of minute bars. History ends exactly where the stream begins.
var noon = time.Date(2026, 12, 17, 17, 0, 0, 0, time.UTC)

// Synthetic exchange holidays inside the one-year window.
var holidays = map[string]bool{
	"2025-12-25": true, "2026-01-01": true, "2026-01-19": true, "2026-02-16": true, "2026-04-03": true,
	"2026-05-25": true, "2026-06-19": true, "2026-07-03": true, "2026-09-07": true, "2026-11-26": true,
}

const sessionMinutes = 390

// sessions lists regular sessions after 17 Dec 2025 through the replay day.
func sessions() ([]market.Session, error) {
	loc, err := time.LoadLocation("America/New_York")
	if err != nil {
		return nil, err
	}
	var days []market.Session
	for d := time.Date(2025, 12, 18, 9, 30, 0, 0, loc); !d.After(time.Date(2026, 12, 17, 9, 30, 0, 0, loc)); d = d.AddDate(0, 0, 1) {
		if d.Weekday() == time.Saturday || d.Weekday() == time.Sunday || holidays[d.Format("2006-01-02")] {
			continue
		}
		open := d.UTC()
		days = append(days, market.Session{Open: open, Close: open.Add(sessionMinutes * time.Minute)})
	}
	return days, nil
}

func seed(id string) uint64 {
	h := fnv.New64a()
	h.Write([]byte(id))
	return h.Sum64()
}

// bridge returns n prices after start that end exactly at end. A random walk
// minus its linear drift keeps the path pinned at both observed prices.
func bridge(r *rand.Rand, start, end float64, n int, sigma float64) []float64 {
	walk := make([]float64, n)
	sum := 0.0
	for i := range walk {
		sum += r.NormFloat64() * sigma
		walk[i] = sum
	}
	out := make([]float64, n)
	from, to := math.Log(start), math.Log(end)
	for i := range walk {
		t := float64(i+1) / float64(n)
		out[i] = math.Exp(from + t*(to-from) + walk[i] - t*sum)
	}
	return out
}

type minute struct{ open, high, low, close int }

// tape derives minute bars for every session of one instrument. Each session
// has its own random stream, so a day looks the same in every range.
func tape(s stock, days []market.Session) [][]minute {
	if len(s.closes) == 0 {
		return nil
	}
	base := seed(s.ID)
	daily := rand.New(rand.NewPCG(base, 0))
	past := len(days) - 1
	// Walk daily closes backwards from the known previous close.
	closes := make([]float64, past)
	closes[past-1] = float64(s.previous)
	for i := past - 2; i >= 0; i-- {
		closes[i] = closes[i+1] / math.Exp(0.0004+daily.NormFloat64()*0.015)
	}
	var whole, fraction int
	fmt.Sscanf(s.price, "%d.%d", &whole, &fraction)
	current := whole*100 + fraction
	sigma := 0.015 / math.Sqrt(sessionMinutes) * 0.8
	out := make([][]minute, len(days))
	prev := closes[0] / math.Exp(daily.NormFloat64()*0.015)
	for d := range days {
		r := rand.New(rand.NewPCG(base, uint64(d+1)))
		open := prev * math.Exp(r.NormFloat64()*0.004)
		var path []float64
		switch {
		case d == past:
			// Today runs from the open to the replay price at noon.
			path = bridge(r, open, float64(current), int(noon.Sub(days[d].Open)/time.Minute), sigma)
		case d == past-1:
			// The previous session ends with the minutes Markets draws as its trend.
			tail := len(s.closes)
			path = bridge(r, open, float64(s.closes[0]), sessionMinutes-tail+1, sigma)
			for _, c := range s.closes[1:] {
				path = append(path, float64(c))
			}
		default:
			path = bridge(r, open, closes[d], sessionMinutes, sigma)
		}
		bars := make([]minute, len(path))
		last := int(math.Round(open))
		for i, p := range path {
			c := int(math.Round(p))
			spread := math.Abs(r.NormFloat64()) * sigma * p * 0.6
			bars[i] = minute{last, max(last, c) + int(math.Round(spread)), max(1, min(last, c)-int(math.Round(spread*0.8))), c}
			last = c
		}
		out[d] = bars
		prev = path[len(path)-1]
	}
	return out
}

func cents(p int) string { return fmt.Sprintf("%d.%02d", p/100, p%100) }

// samples folds minute bars into buckets of the requested step.
func samples(day market.Session, bars []minute, step time.Duration) []market.Sample {
	size := int(step / time.Minute)
	var out []market.Sample
	for i := 0; i+size <= len(bars); i += size {
		group := bars[i : i+size]
		hi, lo := group[0].high, group[0].low
		for _, b := range group {
			hi, lo = max(hi, b.high), min(lo, b.low)
		}
		out = append(out, market.Sample{At: day.Open.Add(time.Duration(i) * time.Minute),
			Open: cents(group[0].open), High: cents(hi), Low: cents(lo), Close: cents(group[size-1].close)})
	}
	return out
}
