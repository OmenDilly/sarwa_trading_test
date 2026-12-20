package market

import (
	"testing"
	"time"
)

func TestD2R5Sessions(t *testing.T) {
	loc, _ := time.LoadLocation("America/New_York")
	var days []Session
	for _, d := range []string{"2026-03-06", "2026-03-09", "2026-11-27"} {
		a, _ := time.ParseInLocation("2006-01-02 15:04", d+" 09:30", loc)
		hours := 390
		if d == "2026-11-27" {
			hours = 210
		}
		days = append(days, Session{Open: a.UTC(), Close: a.Add(time.Duration(hours) * time.Minute).UTC()})
	}
	if days[0].Open.Hour() != 14 || days[1].Open.Hour() != 13 {
		t.Fatal("DST")
	}
	bars := []Sample{}
	for _, day := range days {
		for _, at := range []time.Time{day.Open, day.Close.Add(-30 * time.Minute), day.Close} {
			bars = append(bars, Sample{at, "100.00", "102.00", "98.00", "101.00"})
		}
	}
	bars = append(bars, Sample{days[2].Close.Add(-30 * time.Minute), "99.00", "100.00", "97.00", "98.00"})
	s, err := Aggregate("test", "1Y", days, days[2].Close, bars)
	if err != nil || len(s.Bars) != 3 || s.Bars[2].Close != "98.00" || s.Bars[2].Low != "97.00" || s.Bars[2].High != "102.00" || s.Bars[2].End != days[2].Close || s.Coverage != "partial" {
		t.Fatal("correction or early close", s, err)
	}
	s, err = Aggregate("test", "1D", days[2:], days[2].Close, bars)
	if err != nil || len(s.Bars) != 2 || s.Bars[1].Slot != 180 {
		t.Fatal("gap or session leakage")
	}
}
