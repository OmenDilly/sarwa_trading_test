package main

import (
	"context"
	"errors"
	"log"
	"net"
	"net/http"
	"net/netip"
	"os"
	"os/signal"
	"syscall"
	"time"

	"sarwa.local/market/internal/alpaca"
	"sarwa.local/market/internal/api"
	"sarwa.local/market/internal/demo"
)

func validAddress(addr string) bool {
	a, err := netip.ParseAddrPort(addr)
	return err == nil && a.Addr().IsLoopback() && a.Port() != 0
}

func main() {
	addr, ok := os.LookupEnv("MARKET_ADDR")
	if !ok {
		addr = "127.0.0.1:8787"
	}
	if !validAddress(addr) {
		log.Fatal("MARKET_ADDR requires a loopback IP and nonzero port")
	}
	l, err := net.Listen("tcp", addr)
	if err != nil {
		log.Fatal("cannot start local listener")
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	log.Printf("Demo catalog listening on %s", l.Addr())
	if err := serve(ctx, l); err != nil {
		log.Fatal("server stopped unexpectedly")
	}
}

func serve(ctx context.Context, l net.Listener) error {
	handler := api.New(demo.Catalog{})
	if os.Getenv("MARKET_PRIVATE_IEX") == "1" {
		f := alpaca.Feed{Key: os.Getenv("APCA_API_KEY_ID"), Secret: os.Getenv("APCA_API_SECRET_KEY")}
		if f.Key == "" || f.Secret == "" {
			return errors.New("missing private credentials")
		}
		handler = api.NewPrivate(demo.Catalog{}, f)
	}
	s := &http.Server{BaseContext: func(net.Listener) context.Context { return ctx }, Handler: handler, ReadHeaderTimeout: 3 * time.Second, WriteTimeout: 5 * time.Second, IdleTimeout: 30 * time.Second, MaxHeaderBytes: 8192}
	done := make(chan error, 1)
	go func() { done <- s.Serve(l) }()
	select {
	case err := <-done:
		return err
	case <-ctx.Done():
		deadline, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		defer cancel()
		if err := s.Shutdown(deadline); err != nil {
			s.Close()
			return err
		}
		if err := <-done; !errors.Is(err, http.ErrServerClosed) {
			return err
		}
		return nil
	}
}
