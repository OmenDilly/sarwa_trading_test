package alpaca

import (
	"context"
	"os"
	"sarwa.local/market/internal/market"
	"testing"
	"time"
)

func TestPrivateIEX(t *testing.T) {
	if os.Getenv("CHECK_PRIVATE_IEX") != "1" {
		t.Skip("explicit local check only")
	}
	f := Feed{Key: os.Getenv("APCA_API_KEY_ID"), Secret: os.Getenv("APCA_API_SECRET_KEY")}
	ctx, cancel := context.WithTimeout(t.Context(), 18*time.Second)
	defer cancel()
	count := 0
	err := f.Run(ctx, func(u market.Update) error {
		for _, v := range u.Values {
			if v.Price != "" {
				count++
			}
		}
		t.Logf("open=%t eligible=%d", u.Session.OpenAt(time.Now()), count)
		return unavailable
	})
	if count != 8 {
		t.Fatalf("expected eight eligible prices (%v)", err)
	}
}
