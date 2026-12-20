package demo_test

import (
	"reflect"
	"testing"
	"time"

	"sarwa.local/market/internal/demo"
)

// D2: Demo charts need enough observations to read a trend at every range.
func TestD2DenseDeterministicHistory(t *testing.T) {
	c := demo.Catalog{}
	for period, least := range map[string]int{"1D": 150, "1W": 100, "1Y": 240} {
		s, err := c.History(t.Context(), "demo-atls", period)
		if err != nil {
			t.Fatal(err)
		}
		if len(s.Bars) < least {
			t.Errorf("%s has %d bars, want at least %d", period, len(s.Bars), least)
			continue
		}
		last := s.Bars[len(s.Bars)-1]
		if last.Close != "104.80" || s.AsOf == nil || !s.AsOf.Equal(time.Date(2026, 12, 17, 17, 0, 0, 0, time.UTC)) {
			t.Errorf("%s ends at %s %v, want the replay price at noon", period, last.Close, s.AsOf)
		}
		again, _ := c.History(t.Context(), "demo-atls", period)
		if !reflect.DeepEqual(s, again) {
			t.Errorf("%s is not deterministic", period)
		}
	}
	week, _ := c.History(t.Context(), "demo-atls", "1W")
	if week.Bars[0].Start.Before(time.Date(2026, 12, 11, 14, 30, 0, 0, time.UTC)) {
		t.Error("1W starts before the fifth session")
	}
	for _, period := range []string{"1D", "1W", "1Y"} {
		if s, _ := c.History(t.Context(), "demo-luma", period); len(s.Bars) != 0 {
			t.Error("LUMA must stay without history")
		}
	}
}
