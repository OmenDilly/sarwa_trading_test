// Command marketbench runs the local benchmark protocol against marketd.
//
//	marketbench run -origin http://127.0.0.1:8787 -duration 120s -subscribers 2 -slow 1
//	marketbench proxy -listen 127.0.0.1:8788 -target http://127.0.0.1:8787 -fail-history 1 -delay 1D=3s
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"net/http"
	"net/netip"
	"os"
	"os/signal"
	"strings"
	"sync"
	"time"

	"sarwa.local/market/internal/bench"
)

func main() {
	if len(os.Args) < 2 {
		log.Fatal("usage: marketbench run|proxy [flags]")
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	switch os.Args[1] {
	case "run":
		run(ctx, os.Args[2:])
	case "proxy":
		proxy(os.Args[2:])
	default:
		log.Fatal("usage: marketbench run|proxy [flags]")
	}
}

func run(ctx context.Context, args []string) {
	fs := flag.NewFlagSet("run", flag.ExitOnError)
	origin := fs.String("origin", "http://127.0.0.1:8787", "marketd origin")
	duration := fs.Duration("duration", 120*time.Second, "run length")
	subscribers := fs.Int("subscribers", 1, "normal subscribers")
	slow := fs.Int("slow", 0, "slow subscribers")
	delay := fs.Duration("slow-delay", 200*time.Millisecond, "pause after each frame for slow subscribers")
	fs.Parse(args)
	var wg sync.WaitGroup
	reports := make([]bench.Report, *subscribers+*slow)
	for i := range reports {
		cfg := bench.Config{Origin: *origin, Duration: *duration}
		if i >= *subscribers {
			cfg.ReadDelay = *delay
		}
		wg.Go(func() {
			r, err := bench.Subscribe(ctx, cfg)
			if err != nil {
				log.Printf("subscriber %d: %v", i, err)
			}
			reports[i] = r
		})
	}
	wg.Wait()
	for i, r := range reports {
		kind := "normal"
		if i >= *subscribers {
			kind = "slow"
		}
		fmt.Printf("%s frames=%d quotes=%d snapshots=%d drops=%d errors=%d gap_p50=%v gap_p95=%v gap_p99=%v gap_max=%v recoveries=%v\n",
			kind, r.Frames, r.Quotes, r.Snapshots, r.Drops, r.Errors, r.Gap(0.5), r.Gap(0.95), r.Gap(0.99), r.Gap(1), r.Recoveries)
	}
}

func proxy(args []string) {
	fs := flag.NewFlagSet("proxy", flag.ExitOnError)
	listen := fs.String("listen", "127.0.0.1:8788", "loopback address")
	target := fs.String("target", "http://127.0.0.1:8787", "marketd origin")
	fail := fs.Int("fail-history", 0, "fail the first n history requests")
	delays := fs.String("delay", "", "comma-separated range=duration, e.g. 1D=3s")
	fs.Parse(args)
	if a, err := netip.ParseAddrPort(*listen); err != nil || !a.Addr().IsLoopback() {
		log.Fatal("-listen must be a loopback address")
	}
	f := bench.Faults{FailHistory: *fail, Delay: map[string]time.Duration{}}
	for _, item := range strings.Split(*delays, ",") {
		if item == "" {
			continue
		}
		k, v, ok := strings.Cut(item, "=")
		d, err := time.ParseDuration(v)
		if !ok || err != nil {
			log.Fatalf("bad -delay item %q", item)
		}
		f.Delay[k] = d
	}
	h, err := bench.NewProxy(*target, f)
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("fault proxy on %s -> %s", *listen, *target)
	log.Fatal(http.ListenAndServe(*listen, h))
}
