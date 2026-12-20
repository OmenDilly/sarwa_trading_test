package api

import (
	"encoding/json"
	"net/http"
	"net/url"
	"sarwa.local/market/internal/market"
	"time"
)

type DemoCatalog interface {
	historian
	Instruments() []market.Instrument
	Previous(string) int
	Closes(string) []int
	Replay() []map[string]market.Latest
	Tick(map[string]market.Latest, int) map[string]market.Latest
}

func New(demo DemoCatalog) http.Handler {
	return NewPrivate(demo, nil)
}

func NewPrivate(demo DemoCatalog, live LiveFeed) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/v1/instruments/{id}/history", history(demo, live))
	mux.HandleFunc("/v1/trends", trends(demo, live))
	mux.HandleFunc("/v1/stream", stream(demo, live))
	mux.HandleFunc("/v1/instruments", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != http.MethodGet {
			w.Header().Set("Allow", "GET")
			problem(w, 405, "method", "GET required")
			return
		}
		q, err := url.ParseQuery(r.URL.RawQuery)
		if err != nil || len(q) != 1 || len(q["source"]) != 1 {
			problem(w, 400, "invalid_query", "Specify one source")
			return
		}
		pair := demo.Instruments()
		source, feed := "demo", "synthetic"
		sources := []string{"demo"}
		if live != nil {
			sources = append(sources, "live")
		}
		switch q.Get("source") {
		case "live":
			if live == nil {
				problem(w, 403, "source_disabled", "Live is disabled")
				return
			}
			pair = live.Instruments()
			source, feed = "live", "iex"
		case "demo":
		default:
			problem(w, 400, "invalid_source", "Unknown source")
			return
		}
		items := make([]map[string]any, 0)
		for _, i := range pair {
			items = append(items, map[string]any{"id": i.ID, "symbol": i.Symbol, "name": i.Name, "currency": i.Currency, "markKey": nil})
		}
		json.NewEncoder(w).Encode(map[string]any{
			"context":     catalogContext(source, feed),
			"instruments": items, "availableSources": sources, "supportedRanges": []string{"1D", "1W", "1Y"},
		})
	})
	return mux
}

func problem(w http.ResponseWriter, status int, code, message string) {
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]any{"code": code, "message": message, "retryable": false})
}

func catalogContext(source, feed string) map[string]any {
	generated := "2026-12-17T14:30:00Z"
	if source == "live" {
		generated = time.Now().UTC().Format(time.RFC3339Nano)
	}
	return map[string]any{
		"source": source, "feed": feed, "generatedAt": generated, "feedState": "unavailable",
		"market": map[string]any{"state": "unknown", "timeZone": "America/New_York", "sessionDate": nil, "opensAt": nil, "closesAt": nil, "nextOpenAt": nil},
	}
}
