package main

import (
	"context"
	"net"
	"testing"
	"time"
)

// R1. Local-only configuration and bounded shutdown.
func TestPrivateServer(t *testing.T) {
	for _, addr := range []string{"0.0.0.0:8080", ":8080", "example.com:8080", "127.0.0.1:65536", "bad"} {
		if validAddress(addr) {
			t.Fatalf("unsafe address %s", addr)
		}
	}
	if !validAddress("127.0.0.1:8080") {
		t.Fatal("rejected loopback")
	}
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- serve(ctx, l) }()
	cancel()
	select {
	case err := <-done:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("shutdown timeout")
	}
	if c, err := net.DialTimeout("tcp", l.Addr().String(), time.Second); err == nil {
		c.Close()
		t.Fatal("listener leaked")
	}
}
