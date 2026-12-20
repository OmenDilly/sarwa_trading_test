package market

import "time"

type Session struct{ Open, Close, Next time.Time }

func (s Session) OpenAt(t time.Time) bool { return !t.Before(s.Open) && t.Before(s.Close) }

type Update struct {
	Session  Session
	Full     bool
	Values   map[string]Latest
	Received map[string]time.Time
}
