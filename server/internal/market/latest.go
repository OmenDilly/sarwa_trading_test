package market

import "time"

type Trade struct {
	ID    string
	At    time.Time
	Price string
}

// Latest belongs to one instrument, feed and epoch.
type Latest struct {
	Trade
	Version int
}

// Apply handles eligible ordinary trades only. True requests reconciliation.
func (last Latest) Apply(next Trade) (Latest, bool) {
	if next.At.Before(last.At) {
		return last, false
	}
	if next.At.Equal(last.At) {
		return last, next.ID != last.ID || next.Price != last.Price
	}
	return Latest{next, last.Version + 1}, false
}
