package api_test

import (
	"encoding/json"
	"net/http/httptest"
	"os"
	"reflect"
	"sarwa.local/market/internal/api"
	"sarwa.local/market/internal/demo"
	"testing"
)

// S1, R6. The catalog has no current prices and must never expose Live.
func TestCatalog(t *testing.T) {
	h := api.New(demo.Catalog{})
	for _, tt := range []struct {
		method, query string
		status        int
	}{
		{"GET", "source=demo", 200}, {"GET", "source=live", 403}, {"GET", "", 400},
		{"GET", "source=demo&source=live", 400}, {"GET", "source=other", 400},
		{"GET", "source=demo&x=%ZZ", 400}, {"GET", "source=demo&token=secret", 400}, {"POST", "source=demo", 405},
	} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(tt.method, "/v1/instruments?"+tt.query, nil))
		if w.Code != tt.status || w.Header().Get("Content-Type") != "application/json" {
			t.Fatalf("%v: %d %s", tt, w.Code, w.Body)
		}
		var got, want map[string]any
		if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
			t.Fatal(err)
		}
		if w.Code != 200 {
			if got["retryable"] != false || got["code"] == nil || got["message"] == nil {
				t.Errorf("invalid problem %v", got)
			}
			continue
		}
		data, err := os.ReadFile("../../../contracts/v1/instruments.demo.json")
		if err != nil {
			t.Fatal(err)
		}
		if err = json.Unmarshal(data, &want); err != nil || !reflect.DeepEqual(got, want) {
			t.Fatalf("contract mismatch %v %v", got, err)
		}
	}
}

func TestS1Trends(t *testing.T) {
	h := api.New(demo.Catalog{})
	for query, status := range map[string]int{"demo&ids=demo-atls": 200, "live&ids=us-aapl": 403, "demo&ids=demo-unknown": 400} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "/v1/trends?source="+query, nil))
		if w.Code != status {
			t.Errorf("got %d want %d", w.Code, status)
		}
		if status == 200 {
			data, err := os.ReadFile("../../../contracts/v1/trends.demo.json")
			var got, want any
			if err != nil || json.Unmarshal(data, &want) != nil || json.Unmarshal(w.Body.Bytes(), &got) != nil || !reflect.DeepEqual(got, want) {
				t.Error("trend mismatch")
			}
		}
	}
}
