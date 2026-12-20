// Package bench drives the local Demo server for the benchmark protocol:
// stream subscribers that measure delivery, and a proxy that injects history
// faults for device checks. It never talks to a provider.
package bench

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

// Config describes one subscriber.
type Config struct {
	Origin    string        // http(s) origin of marketd
	Duration  time.Duration // how long to stay subscribed, reconnecting after drops
	ReadDelay time.Duration // pause after each frame to model a slow client
}

// Report holds what one subscriber saw.
type Report struct {
	Frames, Quotes, Snapshots, Drops, Errors int
	Gaps                                     []time.Duration // between frames on one connection
	Recoveries                               []time.Duration // from a drop to the next snapshot
}

// Gap returns the q quantile of the frame gaps, or 0 without gaps.
func (r Report) Gap(q float64) time.Duration { return quantile(r.Gaps, q) }

func quantile(v []time.Duration, q float64) time.Duration {
	if len(v) == 0 {
		return 0
	}
	s := slices.Clone(v)
	slices.Sort(s)
	return s[min(len(s)-1, int(q*float64(len(s))))]
}

func instruments(ctx context.Context, origin string) ([]string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, origin+"/v1/instruments?source=demo", nil)
	if err != nil {
		return nil, err
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("catalog answered %d", res.StatusCode)
	}
	var body struct{ Instruments []struct{ ID string } }
	if err := json.NewDecoder(res.Body).Decode(&body); err != nil {
		return nil, err
	}
	ids := make([]string, 0, len(body.Instruments))
	for _, i := range body.Instruments {
		ids = append(ids, i.ID)
	}
	return ids, nil
}

// Subscribe streams the whole Demo catalog for cfg.Duration. After a drop it
// reconnects at once and records how long the next snapshot took.
func Subscribe(ctx context.Context, cfg Config) (Report, error) {
	var r Report
	ctx, cancel := context.WithTimeout(ctx, cfg.Duration)
	defer cancel()
	ids, err := instruments(ctx, cfg.Origin)
	if err != nil {
		return r, err
	}
	ws := "ws" + strings.TrimPrefix(cfg.Origin, "http") + "/v1/stream"
	var droppedAt time.Time
	for n := 0; ctx.Err() == nil; n++ {
		c, _, err := websocket.Dial(ctx, ws, nil)
		if err != nil {
			if ctx.Err() == nil {
				r.Errors++
				time.Sleep(50 * time.Millisecond)
			}
			continue
		}
		c.SetReadLimit(1 << 20)
		sub := map[string]any{"type": "subscribe", "source": "demo", "instrumentIds": ids, "subscriptionId": fmt.Sprintf("bench-%d", n)}
		if err := wsjson.Write(ctx, c, sub); err != nil {
			c.CloseNow()
			continue
		}
		var last time.Time
		for {
			var msg struct {
				Type   string
				Quotes []json.RawMessage
			}
			err := wsjson.Read(ctx, c, &msg)
			if err != nil {
				if ctx.Err() == nil {
					r.Drops++
					droppedAt = time.Now()
				}
				break
			}
			now := time.Now()
			switch msg.Type {
			case "error":
				r.Errors++
			case "snapshot":
				r.Snapshots++
				if !droppedAt.IsZero() {
					r.Recoveries = append(r.Recoveries, now.Sub(droppedAt))
					droppedAt = time.Time{}
				}
			}
			r.Frames++
			r.Quotes += len(msg.Quotes)
			if !last.IsZero() {
				r.Gaps = append(r.Gaps, now.Sub(last))
			}
			last = now
			if cfg.ReadDelay > 0 {
				select {
				case <-time.After(cfg.ReadDelay):
				case <-ctx.Done():
				}
			}
		}
		c.CloseNow()
	}
	if errors.Is(ctx.Err(), context.DeadlineExceeded) {
		return r, nil
	}
	return r, ctx.Err()
}
