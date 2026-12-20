package market

import (
	"encoding/json"
	"os"
	"testing"
	"time"
)

func TestS2R2Replay(t *testing.T) {
	data, err := os.ReadFile("../../../contracts/v1/replay.demo.json")
	if err != nil {
		t.Fatal(err)
	}
	var rows []struct {
		InstrumentID, TradeID, Price string
		TradedAt                     time.Time
		Version, Expected            int
	}
	if err = json.Unmarshal(data, &rows); err != nil {
		t.Fatal(err)
	}
	book := map[string]Latest{}
	for _, r := range rows {
		state, exists := book[r.InstrumentID]
		if !exists {
			state.Version = r.Version - 1
		}
		next, recovering := state.Apply(Trade{r.TradeID, r.TradedAt, r.Price})
		if recovering || next.Version != r.Expected || (r.Version != r.Expected && next != state) {
			t.Fatalf("%+v => %+v", r, next)
		}
		book[r.InstrumentID] = next
	}
	if book["demo-atls"].Price != "104.60" || book["demo-kite"].Price != "218.92" {
		t.Fatal(book)
	}
	last := book["demo-atls"]
	if got, resync := last.Apply(Trade{"other", last.At, "100.00"}); !resync || got != last {
		t.Fatal("ambiguous trade must resync")
	}
}
