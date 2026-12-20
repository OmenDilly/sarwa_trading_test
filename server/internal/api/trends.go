package api

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
)

func trends(demo DemoCatalog, live LiveFeed) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		if r.Method != "GET" {
			w.Header().Set("Allow", "GET")
			problem(w, 405, "method", "GET required")
			return
		}
		q, err := url.ParseQuery(r.URL.RawQuery)
		if err != nil || len(q) != 2 || len(q["source"]) != 1 || len(q["ids"]) != 1 {
			problem(w, 400, "invalid_query", "Specify source and ids")
			return
		}
		items := demo.Instruments()
		feed := "synthetic"
		switch q.Get("source") {
		case "demo":
		case "live":
			if live == nil {
				problem(w, 403, "source_disabled", "Live is disabled")
				return
			}
			items = live.Instruments()
			feed = "iex"
		default:
			problem(w, 400, "invalid_source", "Unknown source")
			return
		}
		allowed := map[string]bool{}
		for _, item := range items {
			allowed[item.ID] = true
		}
		rows := []map[string]any{}
		for _, id := range strings.Split(q.Get("ids"), ",") {
			if !allowed[id] {
				problem(w, 400, "invalid_query", "Invalid instrument set")
				return
			}
			delete(allowed, id)
			points := []map[string]string{}
			row := map[string]any{"instrumentId": id, "sessionDate": nil, "asOf": nil}
			if q.Get("source") == "demo" {
				closes := demo.Closes(id)
				for i, c := range closes {
					points = append(points, map[string]string{"time": fmt.Sprintf("2026-12-16T20:%02d:00Z", 60-len(closes)+i), "close": fmt.Sprintf("%.2f", float64(c)/100)})
				}
				if len(points) > 0 {
					row["sessionDate"] = "2026-12-16"
					row["asOf"] = "2026-12-16T21:00:00Z"
				}
			}
			row["points"] = points
			rows = append(rows, row)
		}
		json.NewEncoder(w).Encode(map[string]any{"context": catalogContext(q.Get("source"), feed), "trends": rows})
	}
}
