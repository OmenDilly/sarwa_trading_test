package alpaca

import (
	"encoding/json"
	"sarwa.local/market/internal/market"
	"testing"
	"time"
)

func TestS2R2R3R6(t *testing.T) {
	var e event
	if err := json.Unmarshal([]byte(`{"T":"t","S":"TEST","i":1,"t":"2026-12-17T14:30:00.000000001Z","p":104.80,"z":"C","c":["@"]}`), &e); err != nil {
		t.Fatal(err)
	}
	s := market.Session{Open: e.At, Close: e.At.Add(time.Minute)}
	var last market.Latest
	if !s.OpenAt(e.At) || s.OpenAt(s.Close) {
		t.Fatal("session boundary")
	}
	for _, flags := range [][]string{nil, {"@", "I"}, {"T"}, {"Z"}} {
		e.Flags = flags
		if _, ok := suitable(s, e); ok {
			t.Fatal(flags)
		}
	}
	e.Flags = []string{"@"}
	trade, ok := suitable(s, e)
	if !ok || trade.Price != "104.80" {
		t.Fatal(trade)
	}
	last, _ = last.Apply(trade)
	e.At = s.Close
	if _, ok = suitable(s, e); ok {
		t.Fatal("post close")
	}
	if last.Price != "104.80" || last.At != s.Open {
		t.Fatal(last)
	}
}

func TestS2R2BufferedTrades(t *testing.T) {
	at := time.Date(2026, 12, 17, 14, 30, 0, 1, time.UTC)
	s := market.Session{Open: at, Close: at.Add(time.Hour)}
	var e event
	if err := json.Unmarshal([]byte(`{"T":"t","S":"TEST","s":100,"i":2,"t":"2026-12-17T14:30:00.000000002Z","p":105.10,"z":"C","c":["@"]}`), &e); err != nil {
		t.Fatal(err)
	}
	buf := make(chan printEvent, 2)
	if !enqueue(buf, []event{e, e}, at.Add(5)) {
		t.Fatal("buffer rejected normal trades")
	}
	if enqueue(buf, []event{e}, at.Add(6)) {
		t.Fatal("overflow should invalidate generation")
	}
	if enqueue(make(chan printEvent, 1), []event{{Kind: "c"}}, at) {
		t.Fatal("correction requires reconciliation")
	}
	snapshot := market.Update{Session: s, Full: true, Values: map[string]market.Latest{
		"us-test":  {Trade: market.Trade{ID: "1", At: at, Price: "104.80"}, Version: 7},
		"us-other": {Version: 1}}, Received: map[string]time.Time{}}
	if err := reconcile(&snapshot, buf); err != nil {
		t.Fatal(err)
	}
	got := snapshot.Values["us-test"]
	if got.Price != "105.10" || got.Version != 8 || snapshot.Received["us-test"] != at.Add(5) || snapshot.Values["us-other"].Version != 1 {
		t.Fatal("incorrect snapshot")
	}
}

func TestS1S2BasketAcknowledgement(t *testing.T) {
	expected := []string{"AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "TSLA", "META", "NFLX"}
	var symbols []string
	for _, item := range (Feed{}).Instruments() {
		symbols = append(symbols, item.Symbol)
	}
	if !sameSymbols(symbols, expected) {
		t.Fatal("unexpected basket")
	}
	symbols[7] = symbols[0]
	if sameSymbols(symbols, expected) {
		t.Fatal("accepted incomplete subscription")
	}
}
