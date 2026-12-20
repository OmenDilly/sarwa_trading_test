package alpaca

import (
	"context"
	"encoding/json"
	"net/url"
	"testing"
	"time"
)

func TestD2R5AdjustedHistory(t *testing.T) {
	now := time.Date(2026, 11, 27, 19, 0, 0, 0, time.UTC)
	calls := 0
	get := func(_ context.Context, path string, q url.Values, out any) error {
		if path == "https://paper-api.alpaca.markets/v2/calendar" {
			return json.Unmarshal([]byte(`[{"date":"2026-11-27","open":"09:30","close":"13:00"}]`), out)
		}
		calls++
		if q.Get("adjustment") != "split" || q.Get("feed") != "iex" || q.Get("timeframe") != "1Min" || q.Get("symbols") != "AAPL" || q.Get("end") != "2026-11-27T17:59:59Z" {
			t.Fatal("wrong history request")
		}
		if q.Get("page_token") == "" {
			return json.Unmarshal([]byte(`{"bars":{"AAPL":[{"t":"2026-11-27T14:30:00Z","o":50.01,"h":51,"l":49,"c":50.125}]},"next_page_token":"next"}`), out)
		}
		return json.Unmarshal([]byte(`{"bars":{"AAPL":[{"t":"2026-11-27T17:59:00Z","o":50.2,"h":51,"l":49,"c":50.5}]}}`), out)
	}
	s, err := loadHistory(context.Background(), get, "us-aapl", "AAPL", "1D", now)
	if err != nil || calls != 2 || len(s.Bars) != 2 || s.Bars[0].Close != "50.125" || s.Bars[1].Slot != 209 {
		t.Fatal("split basis or page lost", err)
	}
}
func TestR4BoundPages(t *testing.T) {
	calls := 0
	get := func(_ context.Context, _ string, _ url.Values, out any) error {
		calls++
		return json.Unmarshal([]byte(`{"bars":{},"next_page_token":"repeat"}`), out)
	}
	if _, err := pages(context.Background(), get, "AAPL", url.Values{}); err == nil || calls > 4 {
		t.Fatal("unbounded pagination")
	}
}
