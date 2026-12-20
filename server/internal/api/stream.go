package api

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
	"sarwa.local/market/internal/market"
)

// Stream limits. The server is a local single-user service, so the caps are
// generous for reconnect overlap and tight enough to bound memory.
const (
	MaxStreams  = 16 // concurrent stream sockets across all clients
	MaxRejected = 4  // rejected subscriptions answered before closing
)

type subscription struct {
	Type, SubscriptionID, Source string
	InstrumentIDs                []string
}

func (s subscription) valid(pair []market.Instrument, source string) bool {
	ids := s.InstrumentIDs
	if s.Type != "subscribe" || s.SubscriptionID == "" || s.Source != source || len(ids) != len(pair) || len(ids) == 0 {
		return false
	}
	remaining := map[string]bool{}
	for _, item := range pair {
		remaining[item.ID] = true
	}
	for _, id := range ids {
		if !remaining[id] {
			return false
		}
		delete(remaining, id)
	}
	return true
}

// paced and dropping are optional Demo behaviours for local benchmarks.
type paced interface{ At(frame int) time.Duration }
type dropping interface{ DropAfter() time.Duration }

func stream(demo DemoCatalog, live LiveFeed) http.HandlerFunc {
	// delay is the wait before frame next, counted from the snapshot.
	delay := func(next int) time.Duration { return time.Second }
	if p, ok := demo.(paced); ok {
		delay = func(next int) time.Duration { return p.At(next) - p.At(next-1) }
	}
	var dropAfter time.Duration
	if d, ok := demo.(dropping); ok {
		dropAfter = d.DropAfter()
	}
	gate := make(chan struct{}, 1)
	slots := make(chan struct{}, MaxStreams)
	return func(w http.ResponseWriter, r *http.Request) {
		select {
		case slots <- struct{}{}:
			defer func() { <-slots }()
		default:
			w.Header().Set("Retry-After", "1")
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusServiceUnavailable)
			json.NewEncoder(w).Encode(map[string]any{"code": "stream_capacity", "message": "Too many streams", "retryable": true, "retryAfterSeconds": 1})
			return
		}
		c, err := websocket.Accept(w, r, nil)
		if err != nil {
			return
		}
		defer c.CloseNow()
		c.SetReadLimit(4096)
		ctx, cancel := context.WithCancel(r.Context())
		defer cancel()
		requests := make(chan subscription)
		go func() {
			defer close(requests)
			defer cancel()
			for {
				var s subscription
				if wsjson.Read(ctx, c, &s) != nil {
					return
				}
				select {
				case requests <- s:
				case <-ctx.Done():
					return
				}
			}
		}()
		write := func(v any) error {
			deadline, stop := context.WithTimeout(ctx, 3*time.Second)
			defer stop()
			return wsjson.Write(deadline, c, v)
		}
		reject := func() { c.Close(websocket.StatusPolicyViolation, "too many invalid subscriptions") }
		pair := demo.Instruments()
		frames := demo.Replay()
		values := map[string]market.Latest{}
		epoch := rand.Text()
		active := ""
		rejected := 0
		step := 0
		timer := time.NewTimer(8 * time.Second)
		defer timer.Stop()
		var drop <-chan time.Time
		for {
			select {
			case <-ctx.Done():
				return
			case s, ok := <-requests:
				if !ok {
					return
				}
				if live != nil && active == "" && s.valid(live.Instruments(), "live") {
					select {
					case gate <- struct{}{}:
						defer func() { <-gate }()
					default:
						return
					}
					serveLive(ctx, live, s, requests, write, reject)
					return
				}
				if !s.valid(pair, "demo") {
					if rejected++; rejected > MaxRejected {
						reject()
						return
					}
					if write(map[string]any{"type": "error", "subscriptionId": s.SubscriptionID, "problem": map[string]any{"code": "invalid_subscription", "message": "Unsupported source or instrument set", "retryable": false}}) != nil {
						return
					}
					continue
				}
				if active == s.SubscriptionID {
					continue
				}
				active = s.SubscriptionID
				if dropAfter > 0 && drop == nil {
					drop = time.After(dropAfter)
				}
				epoch = rand.Text()
				step = 0
				clear(values)
			case <-timer.C:
				if active == "" {
					return
				}
			case <-drop:
				c.Close(websocket.StatusServiceRestart, "scheduled drop")
				return
			}
			// After the scripted frames the synthetic market keeps trading.
			current := map[string]market.Latest{}
			if step < len(frames) {
				current = frames[step]
			} else if current = demo.Tick(values, step-len(frames)+1); current == nil {
				continue
			}
			for id, v := range current {
				values[id] = v
			}
			if step >= len(frames) && len(current) == 0 {
				step++
				timer.Reset(delay(step))
				continue
			}
			msg := frame(active, epoch, pair, current, step == 0)
			for _, q := range msg["quotes"].([]map[string]any) {
				base := demo.Previous(q["instrumentId"].(string))
				if base <= 0 {
					continue
				}
				price, _ := strconv.ParseFloat(q["price"].(string), 64)
				previous := float64(base) / 100
				q["previousClose"] = fmt.Sprintf("%.2f", previous)
				q["previousSessionDate"] = "2026-12-16"
				q["changeAmount"] = fmt.Sprintf("%.2f", price-previous)
				q["changePercent"] = fmt.Sprintf("%.2f", 100*(price-previous)/previous)
			}
			if write(msg) != nil {
				return
			}
			step++
			timer.Reset(delay(step))
		}
	}
}

func frame(id, epoch string, pair []market.Instrument, values map[string]market.Latest, first bool) map[string]any {
	kind := "quotes"
	if first {
		kind = "snapshot"
	}
	var quotes []map[string]any
	var at time.Time
	for _, instrument := range pair {
		v, ok := values[instrument.ID]
		if !ok {
			continue
		}
		if v.At.After(at) {
			at = v.At
		}
		quotes = append(quotes, map[string]any{
			"instrumentId": instrument.ID, "price": v.Price, "tradedAt": v.At, "receivedAt": v.At,
			"previousClose": nil, "previousSessionDate": nil, "changeAmount": nil, "changePercent": nil,
			"freshness": "current", "revision": map[string]any{"epoch": epoch, "version": v.Version},
		})
	}
	schedule := map[string]any{"state": "open", "timeZone": "America/New_York", "sessionDate": "2026-12-17", "opensAt": "2026-12-17T14:30:00Z", "closesAt": "2026-12-17T21:00:00Z", "nextOpenAt": nil}
	meta := map[string]any{"source": "demo", "feed": "synthetic", "generatedAt": at, "feedState": "ready", "market": schedule}
	return map[string]any{"type": kind, "subscriptionId": id, "context": meta, "quotes": quotes}
}
