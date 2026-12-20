package alpaca

import (
	"context"
	"encoding/json"
	"net/url"
	"sarwa.local/market/internal/market"
	"time"
)

type historyRead func(context.Context, string, url.Values, any) error

func (f Feed) History(ctx context.Context, id, period string) (market.Series, error) {
	for _, stock := range f.Instruments() {
		if stock.ID == id {
			deadline, cancel := context.WithTimeout(ctx, 4*time.Second)
			defer cancel()
			return loadHistory(deadline, f.get, id, stock.Symbol, period, time.Now())
		}
	}
	return market.Series{}, unavailable
}

func loadHistory(ctx context.Context, get historyRead, id, symbol, period string, now time.Time) (market.Series, error) {
	loc, err := time.LoadLocation("America/New_York")
	if err != nil {
		return market.Series{}, err
	}
	today := now.In(loc)
	start := today.AddDate(0, 0, -20)
	if period == "1Y" {
		start = today.AddDate(-1, 0, 0)
	}
	var calendar []struct{ Date, Open, Close string }
	query := url.Values{"start": {start.Format(time.DateOnly)}, "end": {today.Format(time.DateOnly)}}
	if err = get(ctx, "https://paper-api.alpaca.markets/v2/calendar", query, &calendar); err != nil {
		return market.Series{}, err
	}
	var days []market.Session
	_, step := market.Resolution(period)
	if step == 0 {
		return market.Series{}, unavailable
	}
	for _, row := range calendar {
		open, e1 := time.ParseInLocation("2006-01-02 15:04", row.Date+" "+row.Open, loc)
		closeAt, e2 := time.ParseInLocation("2006-01-02 15:04", row.Date+" "+row.Close, loc)
		if e1 != nil || e2 != nil || !open.Before(closeAt) || !open.Truncate(step).Equal(open) || !closeAt.Truncate(step).Equal(closeAt) {
			return market.Series{}, unavailable
		}
		if !open.After(now) {
			days = append(days, market.Session{Open: open.UTC(), Close: closeAt.UTC()})
		}
	}
	if len(days) == 0 || period == "1W" && len(days) < 5 {
		return market.Series{}, unavailable
	}
	if period == "1D" {
		days = days[len(days)-1:]
	}
	if period == "1W" {
		days = days[len(days)-5:]
	}
	until := days[len(days)-1].Close
	if now.Before(until) {
		until = now.UTC().Truncate(step)
	}
	var input []market.Sample
	if until.After(days[0].Open) {
		q := url.Values{"symbols": {symbol}, "feed": {"iex"}, "adjustment": {"split"}, "limit": {"10000"}, "sort": {"asc"},
			"timeframe": {map[string]string{"1D": "1Min", "1W": "15Min", "1Y": "30Min"}[period]},
			"start":     {days[0].Open.Format(time.RFC3339)}, "end": {until.Add(-time.Second).Format(time.RFC3339)}}
		input, err = pages(ctx, get, symbol, q)
		if err != nil {
			return market.Series{}, err
		}
	}
	return market.Aggregate(id, period, days, until, input)
}

type providerBar struct {
	Time  time.Time   `json:"t"`
	Open  json.Number `json:"o"`
	High  json.Number `json:"h"`
	Low   json.Number `json:"l"`
	Close json.Number `json:"c"`
}

func pages(ctx context.Context, get historyRead, symbol string, q url.Values) ([]market.Sample, error) {
	var input []market.Sample
	seen := map[string]bool{}
	for range 4 {
		var page struct {
			Bars map[string][]providerBar `json:"bars"`
			Next string                   `json:"next_page_token"`
		}
		if err := get(ctx, "https://data.alpaca.markets/v2/stocks/bars", q, &page); err != nil {
			return nil, err
		}
		if page.Bars == nil || len(page.Bars[symbol]) > 10000 {
			return nil, unavailable
		}
		for key := range page.Bars {
			if key != symbol {
				return nil, unavailable
			}
		}
		for _, b := range page.Bars[symbol] {
			if b.Time.IsZero() {
				return nil, unavailable
			}
			input = append(input, market.Sample{At: b.Time, Open: b.Open.String(), High: b.High.String(), Low: b.Low.String(), Close: b.Close.String()})
		}
		if page.Next == "" {
			return input, nil
		}
		if seen[page.Next] || len(page.Next) > 4096 {
			return nil, unavailable
		}
		seen[page.Next] = true
		q.Set("page_token", page.Next)
	}
	return nil, unavailable
}
