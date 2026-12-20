package api

import (
	"context"
	"crypto/rand"
	"sarwa.local/market/internal/market"
	"time"
)

type LiveFeed interface {
	Instruments() []market.Instrument
	Run(context.Context, func(market.Update) error) error
}

func serveLive(parent context.Context, feed LiveFeed, sub subscription, requests <-chan subscription, write func(any) error, reject func()) {
	ctx, cancel := context.WithCancel(parent)
	defer cancel()
	pair := feed.Instruments()
	epoch := rand.Text()
	updates := make(chan map[string]any)
	rejected := 0
	go func() {
		defer close(updates)
		_ = feed.Run(ctx, func(u market.Update) error {
			msg := liveFrame(sub.SubscriptionID, epoch, pair, u, time.Now().UTC())
			select {
			case updates <- msg:
				return nil
			case <-ctx.Done():
				return ctx.Err()
			}
		})
	}()
	for {
		select {
		case <-ctx.Done():
			return
		case r, ok := <-requests:
			if !ok {
				return
			}
			if r.SubscriptionID == sub.SubscriptionID && r.valid(pair, "live") {
				continue
			}
			if rejected++; rejected > MaxRejected {
				reject()
				return
			}
			if write(map[string]any{"type": "error", "subscriptionId": r.SubscriptionID, "problem": map[string]any{"code": "invalid_subscription", "message": "Reconnect to replace the private pair", "retryable": false}}) != nil {
				return
			}
		case msg, ok := <-updates:
			if !ok || write(msg) != nil {
				return
			}
		}
	}
}

func liveFrame(id, epoch string, pair []market.Instrument, u market.Update, now time.Time) map[string]any {
	msg := frame(id, epoch, pair, u.Values, u.Full)
	for _, q := range msg["quotes"].([]map[string]any) {
		key := q["instrumentId"].(string)
		q["receivedAt"] = u.Received[key]
		if u.Values[key].Price == "" {
			q["freshness"] = "unavailable"
			q["price"] = nil
			q["tradedAt"] = nil
			q["receivedAt"] = nil
		}
	}
	s := u.Session
	state := "closed"
	if s.OpenAt(now) {
		state = "open"
	}
	schedule := map[string]any{"state": state, "timeZone": "America/New_York", "sessionDate": s.Open.Format(time.DateOnly), "opensAt": s.Open, "closesAt": s.Close, "nextOpenAt": s.Next}
	msg["context"] = map[string]any{"source": "live", "feed": "iex", "generatedAt": now, "feedState": "ready", "market": schedule}
	return msg
}
