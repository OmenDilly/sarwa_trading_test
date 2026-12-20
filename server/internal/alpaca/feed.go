package alpaca

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"slices"
	"strings"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
	"sarwa.local/market/internal/market"
)

type Feed struct{ Key, Secret string }

func (Feed) Instruments() []market.Instrument {
	return []market.Instrument{{ID: "us-aapl", Symbol: "AAPL", Name: "Apple Inc.", Currency: "USD"}, {ID: "us-msft", Symbol: "MSFT", Name: "Microsoft Corporation", Currency: "USD"}, {ID: "us-nvda", Symbol: "NVDA", Name: "NVIDIA Corporation", Currency: "USD"}, {ID: "us-amzn", Symbol: "AMZN", Name: "Amazon.com, Inc.", Currency: "USD"}, {ID: "us-googl", Symbol: "GOOGL", Name: "Alphabet Inc. Class A", Currency: "USD"}, {ID: "us-tsla", Symbol: "TSLA", Name: "Tesla, Inc.", Currency: "USD"}, {ID: "us-meta", Symbol: "META", Name: "Meta Platforms, Inc.", Currency: "USD"}, {ID: "us-nflx", Symbol: "NFLX", Name: "Netflix, Inc.", Currency: "USD"}}
}

var unavailable = errors.New("IEX reconciliation required")

type event struct {
	Kind   string      `json:"T"`
	Symbol string      `json:"S"`
	Size   json.Number `json:"s"`
	ID     json.Number `json:"i"`
	At     time.Time   `json:"t"`
	Price  json.Number `json:"p"`
	Tape   string      `json:"z"`
	Flags  []string    `json:"c"`
	Msg    string
	Trades []string
}

func suitable(s market.Session, e event) (market.Trade, bool) {
	p, err := e.Price.Float64()
	if err != nil || p <= 0 || e.ID == "" || e.Tape != "C" || !s.OpenAt(e.At) || len(e.Flags) == 0 {
		return market.Trade{}, false
	}
	for _, flag := range e.Flags {
		if flag != "@" && flag != "F" {
			return market.Trade{}, false
		}
	}
	return market.Trade{ID: e.ID.String(), At: e.At, Price: e.Price.String()}, true
}

func (f Feed) get(ctx context.Context, path string, q url.Values, out any) error {
	req, err := http.NewRequestWithContext(ctx, "GET", path+"?"+q.Encode(), nil)
	if err != nil {
		return unavailable
	}
	req.Header.Set("APCA-API-KEY-ID", f.Key)
	req.Header.Set("APCA-API-SECRET-KEY", f.Secret)
	client := http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return unavailable }}
	res, err := client.Do(req)
	if err != nil {
		return unavailable
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		return unavailable
	}
	return json.NewDecoder(io.LimitReader(res.Body, 2<<20)).Decode(out)
}

func (f Feed) calendar(ctx context.Context, now time.Time) (market.Session, error) {
	var s market.Session
	loc, err := time.LoadLocation("America/New_York")
	if err != nil {
		return s, err
	}
	day := now.In(loc)
	var days []struct{ Date, Open, Close string }
	if err = f.get(ctx, "https://paper-api.alpaca.markets/v2/calendar", url.Values{"start": {day.AddDate(0, 0, -10).Format(time.DateOnly)}, "end": {day.AddDate(0, 0, 10).Format(time.DateOnly)}}, &days); err != nil {
		return s, err
	}
	for _, d := range days {
		open, err := time.ParseInLocation("2006-01-02 15:04", d.Date+" "+d.Open, loc)
		if err != nil {
			return s, err
		}
		if open.After(now) {
			s.Next = open.UTC()
			break
		}
		closeAt, err := time.ParseInLocation("2006-01-02 15:04", d.Date+" "+d.Close, loc)
		if err != nil {
			return s, err
		}
		s.Open = open.UTC()
		s.Close = closeAt.UTC()
	}
	if s.Open.IsZero() || s.Next.IsZero() {
		return s, unavailable
	}
	return s, nil
}

func (f Feed) seed(ctx context.Context, s market.Session, symbol string) (market.Latest, error) {
	var result struct{ Trades []event }
	var last market.Latest
	end := s.Close
	if now := time.Now(); now.Before(end) {
		end = now
	}
	q := url.Values{"feed": {"iex"}, "sort": {"desc"}, "limit": {"1000"}, "start": {s.Open.Format(time.RFC3339)}, "end": {end.UTC().Format(time.RFC3339Nano)}}
	if err := f.get(ctx, "https://data.alpaca.markets/v2/stocks/"+symbol+"/trades", q, &result); err != nil {
		return last, err
	}
	for _, e := range result.Trades {
		if trade, ok := suitable(s, e); ok {
			next, conflict := last.Apply(trade)
			if conflict {
				return last, unavailable
			}
			last = next
		}
	}
	if last.Version == 0 {
		last.Version = 1
	}
	return last, nil
}

func (f Feed) subscribe(ctx context.Context, symbols []string) (*websocket.Conn, error) {
	c, _, err := websocket.Dial(ctx, "wss://stream.data.alpaca.markets/v2/iex", nil)
	if err != nil {
		return nil, unavailable
	}
	c.SetReadLimit(1 << 20)
	for _, stage := range []string{"connected", "authenticated", "subscription"} {
		var batch []event
		if wsjson.Read(ctx, c, &batch) != nil || len(batch) != 1 {
			c.CloseNow()
			return nil, unavailable
		}
		e := batch[0]
		if stage == "subscription" {
			if e.Kind == "subscription" && sameSymbols(e.Trades, symbols) {
				return c, nil
			}
			break
		}
		if e.Kind != "success" || e.Msg != stage {
			break
		}
		var request any = map[string]string{"action": "auth", "key": f.Key, "secret": f.Secret}
		if stage == "authenticated" {
			request = map[string]any{"action": "subscribe", "trades": symbols}
		}
		if wsjson.Write(ctx, c, request) != nil {
			break
		}
	}
	c.CloseNow()
	return nil, unavailable
}

type printEvent struct {
	event
	received time.Time
}

func read(ctx context.Context, c *websocket.Conn, events chan<- printEvent, cancel context.CancelFunc) {
	defer cancel()
	for {
		var batch []event
		if wsjson.Read(ctx, c, &batch) != nil {
			return
		}
		if !enqueue(events, batch, time.Now().UTC()) {
			return
		}
	}
}

func enqueue(events chan<- printEvent, batch []event, now time.Time) bool {
	for _, e := range batch {
		if e.Kind != "t" {
			return false
		}
		select {
		case events <- printEvent{e, now}:
		default:
			return false
		}
	}
	return true
}

// Reconcile the bounded prefix received while REST reads were in flight.
// Prints arriving after this cut are emitted as subsequent revisions.
func reconcile(snapshot *market.Update, events <-chan printEvent) error {
	for n := len(events); n > 0; n-- {
		if _, err := merge(snapshot, <-events); err != nil {
			return err
		}
	}
	return nil
}

func merge(snapshot *market.Update, e printEvent) (string, error) {
	trade, ok := suitable(snapshot.Session, e.event)
	if !ok {
		return "", nil
	}
	id := "us-" + strings.ToLower(e.Symbol)
	last, known := snapshot.Values[id]
	if !known {
		return "", unavailable
	}
	next, conflict := last.Apply(trade)
	if conflict {
		return "", unavailable
	}
	if last == next {
		return "", nil
	}
	snapshot.Values[id] = next
	snapshot.Received[id] = e.received
	return id, nil
}

func (f Feed) Run(parent context.Context, publish func(market.Update) error) error {
	ctx, cancel := context.WithCancel(parent)
	defer cancel()
	start, stop := context.WithTimeout(ctx, 12*time.Second)
	defer stop()
	s, err := f.calendar(start, time.Now())
	if err != nil {
		return errors.New("calendar failed")
	}
	pair := f.Instruments()
	symbols := make([]string, len(pair))
	for i, item := range pair {
		symbols[i] = item.Symbol
	}
	c, err := f.subscribe(start, symbols)
	if err != nil {
		return errors.New("subscription failed")
	}
	defer c.CloseNow()
	events := make(chan printEvent, 256)
	go read(ctx, c, events, cancel)
	book := map[string]market.Latest{}
	received := map[string]time.Time{}
	for _, i := range pair {
		last, err := f.seed(start, s, i.Symbol)
		if err != nil {
			return errors.New("backfill failed")
		}
		book[i.ID] = last
		received[i.ID] = time.Now().UTC()
	}
	snapshot := market.Update{Session: s, Full: true, Values: book, Received: received}
	if err := reconcile(&snapshot, events); err != nil {
		return err
	}
	full := func() error {
		if ctx.Err() != nil {
			return unavailable
		}
		return publish(snapshot)
	}
	if err := full(); err != nil {
		return err
	}
	closeTimer := time.NewTimer(time.Until(s.Close))
	defer closeTimer.Stop()
	if !time.Now().Before(s.Close) {
		closeTimer.Stop()
	}
	next := time.NewTimer(time.Until(s.Next))
	defer next.Stop()
	ping := time.NewTicker(30 * time.Second)
	defer ping.Stop()
	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-next.C:
			return unavailable
		case <-closeTimer.C:
			if err := full(); err != nil {
				return err
			}
		case <-ping.C:
			deadline, done := context.WithTimeout(ctx, 5*time.Second)
			err := c.Ping(deadline)
			done()
			if err != nil {
				return unavailable
			}
		case e := <-events:
			if ctx.Err() != nil {
				return ctx.Err()
			}
			id, err := merge(&snapshot, e)
			if err != nil {
				return err
			}
			if id != "" {
				delta := market.Update{Session: s, Values: map[string]market.Latest{id: book[id]}, Received: received}
				if err := publish(delta); err != nil {
					return err
				}
			}
		}
	}
}

func sameSymbols(got, want []string) bool {
	if len(got) != len(want) {
		return false
	}
	for _, symbol := range want {
		if !slices.Contains(got, symbol) {
			return false
		}
	}
	return true
}
