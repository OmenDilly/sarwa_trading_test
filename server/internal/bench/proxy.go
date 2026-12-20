package bench

import (
	"encoding/json"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strings"
	"sync/atomic"
	"time"
)

// Faults are injected on history requests only; the stream and catalog pass
// through unchanged.
type Faults struct {
	FailHistory int                      // answer the first n history requests with 503
	Delay       map[string]time.Duration // hold a range (1D, 1W, 1Y) back this long
}

// NewProxy forwards to target, including WebSocket upgrades, and applies faults.
func NewProxy(target string, f Faults) (http.Handler, error) {
	u, err := url.Parse(target)
	if err != nil {
		return nil, err
	}
	next := httputil.NewSingleHostReverseProxy(u)
	var seen atomic.Int64
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/v1/instruments/") && strings.HasSuffix(r.URL.Path, "/history") {
			if seen.Add(1) <= int64(f.FailHistory) {
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusServiceUnavailable)
				json.NewEncoder(w).Encode(map[string]any{"code": "history_unavailable", "message": "History unavailable", "retryable": true, "retryAfterSeconds": 1})
				return
			}
			if d := f.Delay[r.URL.Query().Get("range")]; d > 0 {
				select {
				case <-time.After(d):
				case <-r.Context().Done():
					return
				}
			}
		}
		next.ServeHTTP(w, r)
	}), nil
}
