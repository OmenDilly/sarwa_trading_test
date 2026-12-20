package main

import (
	"context"
	"encoding/json"
	"net"
	"os"
	"sarwa.local/market/internal/demo"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

// R1, S2. The production server must keep a Demo stream open past its
// HTTP WriteTimeout: hijacked connections inherit the deadline otherwise.
func TestM6StreamOutlivesWriteTimeout(t *testing.T) {
	if testing.Short() {
		t.Skip("reads seven seconds of frames")
	}
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(t.Context())
	done := make(chan error, 1)
	go func() { done <- serve(ctx, l, demo.Catalog{}) }()
	defer func() { cancel(); <-done }()

	dial, stop := context.WithTimeout(t.Context(), 12*time.Second)
	defer stop()
	c, _, err := websocket.Dial(dial, "ws://"+l.Addr().String()+"/v1/stream", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.CloseNow()
	data, err := os.ReadFile("../../../contracts/v1/stream.demo.json")
	if err != nil {
		t.Fatal(err)
	}
	var frames []map[string]any
	if err = json.Unmarshal(data, &frames); err != nil {
		t.Fatal(err)
	}
	if err = wsjson.Write(dial, c, frames[0]); err != nil {
		t.Fatal(err)
	}
	started := time.Now()
	snapshots := 0
	for time.Since(started) < 7*time.Second {
		var msg map[string]any
		if err := wsjson.Read(dial, c, &msg); err != nil {
			t.Fatalf("stream closed after %s: %v", time.Since(started).Round(time.Millisecond), err)
		}
		if msg["type"] == "snapshot" {
			snapshots++
		}
	}
	if snapshots != 1 {
		t.Fatalf("replay restarted: %d snapshots", snapshots)
	}
}

// Server restart: shutdown ends open streams within the deadline, so a
// restarted server can bind again and clients reconnect for a new snapshot.
func TestM6ShutdownWithOpenStream(t *testing.T) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	addr := l.Addr().String()
	ctx, cancel := context.WithCancel(t.Context())
	done := make(chan error, 1)
	go func() { done <- serve(ctx, l, demo.Catalog{}) }()
	dial, stop := context.WithTimeout(t.Context(), 5*time.Second)
	defer stop()
	c, _, err := websocket.Dial(dial, "ws://"+addr+"/v1/stream", nil)
	if err != nil {
		t.Fatal(err)
	}
	defer c.CloseNow()
	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("open stream blocked shutdown")
	}
	if _, _, err := c.Read(dial); err == nil {
		t.Fatal("stream survived shutdown")
	}
	again, err := net.Listen("tcp", addr)
	if err != nil {
		t.Fatalf("restart cannot bind: %v", err)
	}
	again.Close()
}
