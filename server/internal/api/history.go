package api

import (
	"context"
	"encoding/json"
	"net/http"
	"net/url"
	"sarwa.local/market/internal/market"
	"time"
)

type historian interface {
	History(context.Context, string, string) (market.Series, error)
}

// Only validated catalog IDs and three periods enter this per-feed cache.
// Serialize private reads so rapid selections cannot fan out upstream.
func cachedHistory(provider historian) func(context.Context, string, string) (market.Series, error) {
	type entry struct {
		series  market.Series
		expires time.Time
	}
	cache := map[[2]string]entry{}
	gate := make(chan struct{}, 1)
	return func(ctx context.Context, id, period string) (market.Series, error) {
		select {
		case gate <- struct{}{}:
			defer func() { <-gate }()
		case <-ctx.Done():
			return market.Series{}, ctx.Err()
		}
		key := [2]string{id, period}
		if e, ok := cache[key]; ok && time.Now().Before(e.expires) {
			return e.series, nil
		}
		series, err := provider.History(ctx, id, period)
		if err == nil {
			cache[key] = entry{series, time.Now().Add(15 * time.Second)}
		}
		return series, err
	}
}

func history(demo DemoCatalog, live LiveFeed) http.HandlerFunc {
	var private func(context.Context, string, string) (market.Series, error)
	if provider, ok := live.(historian); ok {
		private = cachedHistory(provider)
	}
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != "GET" {
			w.Header().Set("Allow", "GET")
			problem(w, 405, "method", "GET required")
			return
		}
		q, err := url.ParseQuery(r.URL.RawQuery)
		source, period, id := q.Get("source"), q.Get("range"), r.PathValue("id")
		_, step := market.Resolution(period)
		if err != nil || len(q) != 2 || len(q["range"]) != 1 || len(q["source"]) != 1 || step == 0 || (source != "demo" && source != "live") {
			problem(w, 400, "invalid_query", "Specify source and range")
			return
		}
		items, feed := demo.Instruments(), "synthetic"
		read := demo.History
		if source == "live" {
			if live == nil {
				problem(w, 403, "source_disabled", "Live is disabled")
				return
			}
			items, feed = live.Instruments(), "iex"
			read = private
		}
		for _, item := range items {
			if item.ID != id {
				continue
			}
			if read != nil {
				series, err := read(r.Context(), id, period)
				if err == nil {
					json.NewEncoder(w).Encode(map[string]any{"context": catalogContext(source, feed), "series": series})
					return
				}
			}
			w.WriteHeader(503)
			json.NewEncoder(w).Encode(map[string]any{"code": "history_unavailable", "message": "History unavailable", "retryable": true, "retryAfterSeconds": 5})
			return
		}
		problem(w, 404, "unknown_instrument", "Unknown instrument")
	}
}
