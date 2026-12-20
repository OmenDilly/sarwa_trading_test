package main

import (
	"context"
	"net"
	"sarwa.local/market/internal/demo"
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
	go func() { done <- serve(ctx, l, demo.Catalog{}) }()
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

// Hosted Demo (DEC-036): public binding only without provider credentials.
func TestListenConfig(t *testing.T) {
	env := func(m map[string]string) func(string) (string, bool) {
		return func(k string) (string, bool) { v, ok := m[k]; return v, ok }
	}
	cases := []struct {
		name    string
		vars    map[string]string
		addr    string
		private bool
		ok      bool
	}{
		{"default loopback", nil, "127.0.0.1:8787", false, true},
		{"loopback override", map[string]string{"MARKET_ADDR": "127.0.0.1:9000"}, "127.0.0.1:9000", false, true},
		{"public refused without opt-in", map[string]string{"MARKET_ADDR": "0.0.0.0:8080"}, "", false, false},
		{"public demo on PORT", map[string]string{"MARKET_PUBLIC_DEMO": "1", "PORT": "8080"}, "0.0.0.0:8080", false, true},
		{"public demo on MARKET_ADDR", map[string]string{"MARKET_PUBLIC_DEMO": "1", "MARKET_ADDR": "0.0.0.0:9090"}, "0.0.0.0:9090", false, true},
		{"public demo default port", map[string]string{"MARKET_PUBLIC_DEMO": "1"}, "0.0.0.0:8787", false, true},
		{"public demo bad port", map[string]string{"MARKET_PUBLIC_DEMO": "1", "PORT": "0"}, "", false, false},
		{"public demo hostname refused", map[string]string{"MARKET_PUBLIC_DEMO": "1", "MARKET_ADDR": "example.com:80"}, "", false, false},
		{"public demo never with live", map[string]string{"MARKET_PUBLIC_DEMO": "1", "MARKET_PRIVATE_IEX": "1"}, "", false, false},
		{"private loopback", map[string]string{"MARKET_PRIVATE_IEX": "1"}, "127.0.0.1:8787", true, true},
	}
	for _, c := range cases {
		addr, private, err := listenConfig(env(c.vars))
		if (err == nil) != c.ok || (c.ok && (addr != c.addr || private != c.private)) {
			t.Errorf("%s: got %q %v %v", c.name, addr, private, err)
		}
	}
}

// Benchmark workloads run only on the local Demo, never the hosted one.
func TestWorkloadConfig(t *testing.T) {
	env := func(m map[string]string) func(string) (string, bool) {
		return func(k string) (string, bool) { v, ok := m[k]; return v, ok }
	}
	cases := []struct {
		name string
		vars map[string]string
		want any
		ok   bool
	}{
		{"default demo", nil, demo.Catalog{}, true},
		{"steady", map[string]string{"MARKET_DEMO_WORKLOAD": "steady"}, demo.Workload{}, true},
		{"burst with drop", map[string]string{"MARKET_DEMO_WORKLOAD": "burst", "MARKET_DEMO_DROP_AFTER": "60s"}, demo.Workload{Burst: true, Drop: time.Minute}, true},
		{"drop alone", map[string]string{"MARKET_DEMO_DROP_AFTER": "60s"}, demo.Workload{Drop: time.Minute}, true},
		{"unknown workload", map[string]string{"MARKET_DEMO_WORKLOAD": "storm"}, nil, false},
		{"bad drop", map[string]string{"MARKET_DEMO_DROP_AFTER": "soon"}, nil, false},
		{"never hosted", map[string]string{"MARKET_PUBLIC_DEMO": "1", "MARKET_DEMO_WORKLOAD": "burst"}, nil, false},
	}
	for _, c := range cases {
		got, err := workloadConfig(env(c.vars))
		if (err == nil) != c.ok || (c.ok && got != c.want) {
			t.Errorf("%s: got %#v %v", c.name, got, err)
		}
	}
}
