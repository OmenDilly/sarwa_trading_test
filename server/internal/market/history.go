package market

import (
	"errors"
	"math"
	"strconv"
	"time"
)

type Sample struct {
	At    time.Time `json:"t"`
	Open  string    `json:"o"`
	High  string    `json:"h"`
	Low   string    `json:"l"`
	Close string    `json:"c"`
}
type Bar struct {
	Slot    int       `json:"slot"`
	Start   time.Time `json:"start"`
	End     time.Time `json:"end"`
	Open    string    `json:"open"`
	High    string    `json:"high"`
	Low     string    `json:"low"`
	Close   string    `json:"close"`
	Partial bool      `json:"partial"`
}
type Series struct {
	InstrumentID string     `json:"instrumentId"`
	Range        string     `json:"range"`
	Interval     string     `json:"interval"`
	SessionScope string     `json:"sessionScope"`
	Adjustment   string     `json:"adjustment"`
	Coverage     string     `json:"coverage"`
	From         time.Time  `json:"from"`
	To           time.Time  `json:"to"`
	AsOf         *time.Time `json:"asOf"`
	Bars         []Bar      `json:"bars"`
}

func Resolution(period string) (string, time.Duration) {
	switch period {
	case "1D":
		return "1Min", time.Minute
	case "1W":
		return "15Min", 15 * time.Minute
	case "1Y":
		return "1Day", 30 * time.Minute
	}
	return "", 0
}
func number(value string) float64 {
	n, err := strconv.ParseFloat(value, 64)
	if err != nil || math.IsInf(n, 0) || math.IsNaN(n) {
		return 0
	}
	return n
}

// Aggregate consumes already split-adjusted buckets. Last revision wins before
// computing extrema, so a correction can remove a previous high or low.
func Aggregate(id, period string, days []Session, until time.Time, input []Sample) (Series, error) {
	interval, step := Resolution(period)
	invalid := errors.New("invalid history")
	if step == 0 || len(days) == 0 || len(days) > 370 {
		return Series{}, invalid
	}
	s := Series{id, period, interval, "regular", "split", "complete", days[0].Open, until, nil, []Bar{}}
	byTime := make(map[int64]Sample, len(input))
	for _, b := range input {
		byTime[b.At.UnixNano()] = b
	}
	slot := 0
	for i, d := range days {
		span := d.Close.Sub(d.Open)
		if span <= 0 || span > 8*time.Hour || span%step != 0 || i > 0 && d.Open.Before(days[i-1].Close) {
			return Series{}, invalid
		}
		var daily *Bar
		for t := d.Open; !t.Add(step).After(d.Close) && !t.Add(step).After(until); t = t.Add(step) {
			index := slot
			if period != "1Y" {
				slot++
			}
			b, ok := byTime[t.UnixNano()]
			if !ok {
				s.Coverage = "partial"
				continue
			}
			o, h, l, c := number(b.Open), number(b.High), number(b.Low), number(b.Close)
			if l <= 0 || l > min(o, c) || h < max(o, c) {
				return Series{}, invalid
			}
			end := t.Add(step)
			s.AsOf = &end
			if daily != nil {
				if h > number(daily.High) {
					daily.High = b.High
				}
				if l < number(daily.Low) {
					daily.Low = b.Low
				}
				daily.Close = b.Close
				continue
			}
			bar := Bar{index, t, end, b.Open, b.High, b.Low, b.Close, false}
			if period == "1Y" {
				bar.Start = d.Open
				bar.End = d.Close
				bar.Partial = d.Close.After(until)
				daily = &bar
			} else {
				s.Bars = append(s.Bars, bar)
			}
		}
		if period == "1Y" {
			slot++
			if daily != nil {
				s.Bars = append(s.Bars, *daily)
			}
		}
	}
	if len(s.Bars) == 0 {
		s.Coverage = "empty"
	}
	return s, nil
}
