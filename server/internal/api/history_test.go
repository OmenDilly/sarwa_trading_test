package api_test

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"os"
	"reflect"
	"sarwa.local/market/internal/api"
	"sarwa.local/market/internal/demo"
	"sarwa.local/market/internal/market"
	"testing"
)

func TestD1D2History(t *testing.T) {
	h := api.New(demo.Catalog{})
	for path, status := range map[string]int{"demo-atls/history?source=demo&range=1D": 200, "demo-atls/history?source=demo&range=1W": 200, "demo-atls/history?source=demo&range=1Y": 200, "demo-luma/history?source=demo&range=1D": 200, "demo-atls/history?source=demo&range=1M": 400, "demo-atls/history?source=demo&range=1D&range=1Y": 400, "demo-missing/history?source=demo&range=1D": 404, "us-aapl/history?source=live&range=1D": 403} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "/v1/instruments/"+path, nil))
		if w.Code != status {
			t.Errorf("%s got %d", path, w.Code)
			continue
		}
		if status != 200 {
			continue
		}
		var got, want map[string]any
		if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
			t.Fatal(err)
		}
		series := got["series"].(map[string]any)
		bars := series["bars"].([]any)
		if series["instrumentId"] == "demo-luma" {
			if len(bars) != 0 || series["coverage"] != "empty" || series["asOf"] != nil {
				t.Error("invalid empty series")
			}
		} else if series["range"] == "1D" {
			data, err := os.ReadFile("../../../contracts/v1/history.demo.json")
			if err != nil || json.Unmarshal(data, &want) != nil || !reflect.DeepEqual(got, want) {
				t.Error("history contract mismatch")
			}
		} else if series["range"] != path[len(path)-2:] || len(bars) < 5 || bars[len(bars)-1].(map[string]any)["close"] != "104.80" {
			t.Error("wrong range or close")
		}
	}
}

type historyFeed struct {
	fakeLive
	calls int
}

func (f *historyFeed) History(_ context.Context, id, period string) (market.Series, error) {
	f.calls++
	if f.calls == 1 {
		return market.Series{}, context.DeadlineExceeded
	}
	return market.Series{InstrumentID: id, Range: period}, nil
}
func TestR4HistoryRetryAndCache(t *testing.T) {
	feed := &historyFeed{}
	h := api.NewPrivate(demo.Catalog{}, feed)
	for i, period := range []string{"1D", "1D", "1D", "1W", "1Y"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "/v1/instruments/us-test/history?source=live&range="+period, nil))
		if i == 0 && w.Code != 503 || i > 0 && w.Code != 200 {
			t.Fatal(w.Code)
		}
	}
	if feed.calls != 4 {
		t.Fatal("expected four upstream reads, got", feed.calls)
	}
}
