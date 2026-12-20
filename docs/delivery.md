# Verification and handoff

The invitation arrived on 16 December 2026 at approximately 17:28 in Da Nang. Five elapsed days gives an estimated deadline of 21 December at 17:28 ICT. Target a complete handoff on 20 December. Confirm the exact cutoff if the employer clarifies it.

## Delivery sequence

Use the [M0–M7 plan](implementation-plan.md) for dates, dependencies and acceptance coverage. Check signing and native builds in M1. Keep M2 private live evidence separate from reproducible Demo checks. Prepare the fallback before external review.

## Quality gates

- Unit tests cover ordering, corrections, precision, deduplication and favorites. Contract tests cover HTTP and WebSocket payloads. Integration tests exercise disconnects, invalid messages, provider throttling and bounded queues.
- Run Go race detection and check for leaked connections. Verify rapid range changes, background recovery and persistence on device. Include an end-to-end path from list to detail to saved stock after restart.
- Profile a release build. Record device, OS, workload, duration, frame times, memory, server CPU and p95 latency. Exercise normal traffic, bursts, slow readers and reconnects. Check unrelated rows for rerenders. No language comparison or unmeasured performance claims.
- Use server-only credentials, TLS in production, bounded requests and queues, input validation, allowlisted symbols, timeouts, rate limits and redacted logs. Validate browser origins where applicable. Never treat Origin as authentication. Review [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html).

## Reproducible benchmark protocol

Proposed M6 workload. Freeze a synthetic seed, build revision, fixture checksum, network profile and clock. Use eight instruments, warm up for 30 seconds and repeat each 120-second run three times on the same device and host. Compare steady input at one event per symbol per second with ten-second bursts at 20 per symbol per second. Repeat with a slow subscriber and a dropped connection at 60 seconds. Record the replay command, queue limits and reconnect schedule. These are test inputs, not provider traffic estimates.

Measure frame time percentiles, missed frames, unrelated row commits, CPU, peak and retained memory, queue depth, conflated updates, failures and recovery duration. Measure device receive-to-render and server processing separately with monotonic clocks. Report end-to-end latency only with synchronized clocks and a stated error bound. Compare against the same workload and build configuration. Treat rollback, unbounded queues, leaked subscriptions and stale data labeled current as failures. Keep performance targets provisional until baseline measurements exist.

## Final performance and device pass

Owner decision on 20 December 2026 ([DEC-035](decision-register.md)): run profiling, benchmarks and device sweeps once, after the last implementation milestone, on the final build. Intermediate milestones run only the automated suites and targeted device checks for the behavior they change. Each item names what to record. Targets stay provisional until the first baseline exists.

**Setup**

- [ ] Build release configurations for iOS and Android from one recorded revision. Restart marketd from the same revision.
- [ ] Devices: iPhone 18 Pro simulator on iOS 27.3, Pixel 9 Pro emulator on API 36, and the physical iPhone 16e. Record OS, model, build type and power state.
- [x] Build the configurable Demo burst replay the benchmark needs: frozen seed, eight instruments, steady 1 event per symbol per second, ten-second bursts at 20 per symbol per second, optional slow subscriber and a dropped connection at 60 seconds. Test it before measuring with it.

**Client performance** (release builds; record p50, p95 and p99 frame time, missed frames, CPU and memory)

- [x] Markets list: scroll all 24 rows, toggle the Watchlist filter, search and clear (row motion, glass switch, press scale). Evidence: Scrolling frames, healthy device; hand-driven frames.
- [x] S2 unrelated commits: with the React profiler, count row commits per incoming frame; only rows whose price changed may commit. Evidence: S2 rows and acceptance evidence; aggregate only.
- [x] Stock Detail chart: cursor drag, range morph across 1D, 1W and 1Y, Line/Candles cross-fade, reveal, live tail each minute. Evidence: Stock Detail chart frames; hand-driven frames. The live tail each minute rests on the Jest session-axis tests.
- [x] Memory: peak and retained after opening and closing detail 20 times and after ten minutes of streaming; check for leaked sockets and listeners. Evidence: Memory rows; leaked sockets checked as server connection counts in R1 twice in a row.
- [x] Cold start to first price on each device. Evidence: iPhone; Android shows prices on launch in the Android release row without a timed figure.
- [ ] Device receive-to-render latency with a monotonic clock. End-to-end latency only with synchronized clocks and a stated error bound.

**Server and benchmark** ([protocol](#reproducible-benchmark-protocol))

- [x] 30-second warm-up, three 120-second runs per workload: steady, bursts, slow subscriber, drop at 60 seconds.
- [x] Record server CPU, peak and retained memory, queue depth, conflated updates, failures, recovery duration and p95 processing latency. Evidence: Benchmark results; queue depth and conflated updates do not apply to a server without a queue; p95 processing latency not instrumented.
- [ ] Check subscription and goroutine counts while starring and unstarring rows and while reconnecting.

**Reliability on devices**

- [x] R1: interrupt the server twice; prices turn stale, then one restored set after reconnect. Restart marketd and confirm a new snapshot. Evidence: R1 rows.
- [x] Background during a reconnect, then foreground: one socket and a fresh snapshot. Evidence: Background during reconnect; socket count not inspected.
- [x] D2 rapid range switching; R4 history failure with retry while prices continue; R5 late responses. Evidence: D2 on the iPhone; R4 and R5 on the Android emulator, iPhone pending.
- [x] End to end: list, detail, star, force restart, saved stock present (W1–W3) on release builds, including MMKV ([DEC-034](decision-register.md)). Evidence: W1–W3 persistence (Release) and Android release.
- [x] M5 failure alerts on a device (failed write, unreadable value). Evidence: iPhone 18 Pro simulator, Debug build against the hosted server, 20 December. The storage write was made to throw from the debugger: starring KITE showed "Watchlist not saved" and the star stayed off. A record with another version and broken JSON was written, then the app restarted: "Watchlist reset" appeared once, and the next star saved a valid v1 record. A real storage failure was not produced.
- [ ] Watch the Android "state update on a component that hasn't mounted yet" warning over repeated cold starts with a debugger attached.

**Accessibility and layout**

- [ ] VoiceOver and TalkBack through all three screens, including chart inspection and the stars.
- [x] Largest Dynamic Type and font scale; narrow screen (iPhone SE size and a small Android profile). Evidence: Large text and narrow screens row.
- [ ] Native controls: iOS toolbars, search and Liquid Glass morph; Android dock and in-content chart controls.

**Report**

- [ ] Record inputs, revision, fixture checksum, commands and results in [AI workflow](ai-workflow.md), and per-ID evidence for all 13 acceptance checks. Fix release-blocking failures and rerun. Keep missing live evidence explicit.

### First device results · 20 December · iPhone 16e

Physical iPhone 16e, iOS 27.2.1, wired and charging, Wi-Fi, against the hosted Demo server (round trip about 240 ms from Da Nang). Release build signed for development from the uncommitted working tree on `m1-m4`; Debug build with Metro only for React commit counts. Normal load only; the burst replay does not exist yet. These rows are partial evidence; the checklist boxes above stay open until each item is complete on the final revision.

| Item | Result |
|---|---|
| Launch to first frame | XCTest launch metric, 5 runs: median 144 ms (139–151) |
| Cold start to first price | 2.30, 3.42 and 2.27 s; median about 2.3 s, dominated by the catalog and stream round trips |
| Instruments, scripted scenario (list scroll, star, Watchlist filter, detail 1W/1Y/1D, Candles/Line, cursor drag, back) | Before the fixes: `ReanimatedModuleProxy::performOperations` 10.7 % and `updateClippedSubviewsWithClipRect` 9.5 % of samples. After both fixes: 3.1 % and 4.1 % |
| Fix 1 · chart axis labels | Five animated `TextInput` price labels committed the React Native shadow tree on every chart frame. They are now Skia `Text` in the chart canvas; regression test in `history.test.tsx` |
| Fix 2 · open-session dot | The endless Reanimated pulse committed the tree every frame on Markets. The owner removed the pulse; the dot is steady (`live-dot.test.tsx`) |
| Main-thread hangs | Instruments reported one 2.4 s "severe hang" in most recordings, at a different place each time, and also in a 45 s recording with no input. In those windows no app thread ran at all (zero samples on every thread, then a catch-up burst), which points to the recording suspending the process. A 57 s screen recording without Instruments showed no still interval longer than 1.33 s while prices ticked each second. Treated as a profiler artifact, not an app hang |
| S2 unrelated commits (Debug) | 15 s on Markets: 15 frame commits, 208 `QuotePrice` and 208 `Sparkline` re-renders, 13.9 rows per frame. The hosted stream sent 1–20 changed quotes of 24 per frame (mean about 12 in a separate probe). No commit reached 16 ms; React rendered 1.9 % of the time. Per-commit row identities were not stored, so the match is aggregate |
| R1 stale and recovery | marketd stopped for about 50 s: header "Stale · Reconnecting…", each price "· Stale" with its trade time |
| Background during reconnect | App sent to the home screen while stale, marketd restarted, app foregrounded: "Market open" and fresh prices about 1.5 s after foreground. Socket count was not inspected |
| W1–W3 persistence (Release) | ATLS starred, Release installed over Debug, app terminated and relaunched: ATLS still starred |
| Leaks | Only unattributed system groups (12–45 KB); Argent attaches without malloc stack logging |
| R1 twice in a row | marketd stopped 15–18 s, started, and stopped again 33 s later. Afterwards the server held one established stream connection; the other 24 upstream sockets were in TIME_WAIT (the row history requests refetched after reconnect). Prices on the device showed "Market open" again |
| D2 range switching | 1Y, 1D, 1Y, 1W, 1D, 1W tapped in a row; the final state showed 1W selected, "Past week" change and a Dec 11–17 axis. The XCUITest driver spaced taps 0.8–2 s apart, so sub-frame switching rests on the Jest D2 test |
| Accessibility tree | Rows expose ticker, name, trend, price and change, plus "Stale" and the trade time when stale; stars are checkboxes named "ATLS in Watchlist"; detail has "Save ATLS" and a chart value at the cursor. VoiceOver itself and Dynamic Type were not switched on |
| Memory, fresh launch | Release relaunched, Markets streaming for about 30 s: 149.7 MiB physical footprint, 15 threads, 427 Mach ports (Activity Monitor, one 10 s sample) |
| Memory, detail cycles | 20 open/close cycles across ten instruments: 207.1 MiB, 16 threads, 462 ports. 20 more cycles: 214.7 MiB, 463 ports. Growth fell from 57 MiB to 7.6 MiB per 20 cycles, so it levels off like chart and history caches rather than a per-screen leak. Each detail opened in about 0.2 s |
| Memory, streaming | Five minutes on Markets after the cycles, no input: 289 samples between 210.6 and 218.9 MiB, threads 16, ports 461–463. No upward trend |
| Scrolling frames | Animation Hitches, 25 s, eight Markets swipes on the 60 Hz display: 58–60 swaps per second while moving, five hitches of one frame each (16.7 ms), two flagged as expensive renders with 12–20 offscreen passes. The 39 "potential interaction delays" (33–43 ms) are the XCUITest driver's accessibility snapshots: 87% of main-thread samples in those windows are accessibility calls, against 15% during scrolling itself |
| Earlier session (before restart) | 348.9 MiB after about 25 minutes and many profiler attachments. Animation Hitches and Core Animation FPS then failed with "Data Providers emitted errors: Logging", and later recordings with a ktrace resource shortage; a device restart cleared it |
| Scrolling frames, investigation | The five hitches were render-server misses: the app's own commit took 1–6 ms, while the system render took 8–14 ms plus 6–7 ms of GPU, with 12–20 offscreen passes per moving frame (1–4 at rest). A/B runs on the Debug build, 14 s and four swipes each, changed one part at a time. Without sparklines, without the custom header, with text stars, and without the bottom scroll-edge blur, the median stayed at 14 passes. Without mark images the peak fell from 20 to 14 passes. None of these moved render time beyond the 4–7 ms run-to-run spread. After the phone was restarted with more free storage (it had dropped from 9 GB to 3 GB during profiling), the unchanged app rendered at 4.2 ms median with 4.2 ms GPU |
| Scrolling frames, healthy device | Release, same 25 s eight-swipe protocol, twice: no hitches while scrolling across about 1,600 moving frames. Render 5.7–6.1 ms median (p90 7.2–7.6 ms), GPU 4.0–4.1 ms. The only hitch fell at 0.8 s, before the first swipe, while the profiler attached. Earlier dropped frames came from the degraded device state, not from the list |
| Stock Detail chart frames | Release, ATLS: 25 s of range switches across 1D, 1W and 1Y, Line/Candles and two cursor drags, then 14 s of range switches only. Render 4.6–5.0 ms median (p95 7.1–10.2 ms), GPU 2.6–2.8 ms, app commit 1.1–2.3 ms median. Eight and five one-frame hitches. The largest (commits of 23–203 ms, renders of 34–37 ms) followed the test driver's accessibility snapshot for the next tap: 27–45 of the main-thread samples before them were XCTest accessibility work, and the main thread sat blocked for 270 ms of one 300 ms window. Two or three hitches per run had small parts (commit under 4 ms, render 5–13 ms) and remain unexplained. Driver taps cannot measure this screen cleanly |
| README from a clean clone | Fresh `git clone` of `m1-m4` at 4a084ef into a temporary folder on the Mac (Node 24.3, Go toolchain from `go.mod`): `npm ci` in 14 s, `./scripts/check` passed vet, race, typecheck, lint, boundaries, jest and expo in 58 s. `go run ./cmd/marketd` served the Demo catalog on 127.0.0.1:8787 as the README shows. The native iOS and Android builds from that clone were not repeated; the release builds above come from the working checkout |
| Hand-driven frames | Owner drove the Release build for 90 s (Markets scroll, Watchlist, search, detail ranges, Line/Candles, cursor) while Animation Hitches recorded with no driver taps: about 2,000 rendered frames, 3 hitches of one frame each (0.15%). App commit p50/p95/p99 3.2/5.5/9.6 ms, render 5.6/10.1/11.9 ms, GPU 2.6/4.4/5.3 ms, all inside the 16.7 ms budget at p99. Two hitches had 25–26 ms commits during a range switch (native segmented control layout and its glass portal); half the main-thread samples around them were accessibility work from the still-installed test runner. The third, at 6 s, had small parts (commit 1.9 ms, render 6.8 ms) |
| Large text and narrow screens | Release builds. iOS 27.3 simulators at the largest accessibility text size, iPhone SE (3rd generation) and iPhone 17 Pro: the Markets title was cut off and the session line ran under the source switch, the detail price broke over three lines and the navigation title ran under the back and star buttons. Fixed by capping the header title (1.2), its session line (1.3) and the detail navigation title (1.3), and keeping the price on one line; list rows still scale fully. Android emulator at font scale 2.0: the segmented controls clipped "Demo" to "De" and the dock icons were cut; segments now grow with the text up to 1.5 times and font-drawn icons keep their size. Android at 360 × 640 dp: everything fits, the range control wraps below Line/Candles. All rechecked after the fixes; regression tests in `font-scale.test.ts` and `header-scale.test.tsx` |
| Cold start outside market hours | Sunday 05:06 New York time, Release relaunched against the hosted Demo: Markets showed Waiting for prices… with loading rows, then 24 instruments, sparklines and Market open (the synthetic session) within 0.4 s of the first screen. The hosted catalog answered with 24 instruments |
| Android release | Pixel 9 Pro emulator, API 36, release APK (`assembleRelease`, debug signing) with the hosted origin: catalog, sparklines and ticks; KITE detail with 1D, 1W, 1Y and Candles; ATLS starred in the list and KITE in detail, Watchlist shows exactly both; both stars survive a force stop; removing both shows the empty state. Airplane mode marked every row Stale with its last price and time and the header Stale · Reconnecting…; turning it off restored Market open and fresh prices within 15 s. The emulator first failed with Demo catalog unavailable: its DNS resolved no host at all, fixed by restarting it with `-dns-server 1.1.1.1,8.8.8.8` |

Not covered: long lists (the Demo catalog scrolls about one screen), memory beyond five minutes, R4/R5 on the iPhone, VoiceOver, Dynamic Type and narrow screens. The benchmark ran later on the Mac and the emulator ([results](#benchmark-results--20-december)); the iPhone under bursts was not measured. The owner deferred VoiceOver on 20 December.

### Benchmark results · 20 December

Local marketd built from the uncommitted working tree on `m1-m4`, MacBook on mains power, loopback, `marketbench run` as the client. `MARKET_DEMO_WORKLOAD` trades all 24 Demo instruments, not the eight the protocol was written for: steady is one trade per instrument per second, burst adds 10 s at 20 per instrument per second in every 30 s (seconds 20–30, 50–60, 80–90, 110–120). Each workload: 30 s warm-up, then three 120 s runs. Server CPU and resident memory come from `ps` once a second; retained memory is 5 s after the run.

| Workload | Frames per run | Frame gap p50 | Gap p99 | Server CPU mean / max | Peak / retained RSS | Drops, recovery |
|---|---|---|---|---|---|---|
| Steady | 120 (2,834 quotes) | 1.002 s | 1.006–1.011 s | 0.02–0.04% / 0.7% | 15.8–16.0 / 11.2–16.3 MB | none |
| Burst | 831–844 (about 20,000 quotes) | 51.9–52.7 ms | 1.003–1.005 s | 0.42–0.49% / 2.3% | 17.0–17.3 / 17.0–17.8 MB | none |
| Burst + slow subscriber (200 ms per frame) | normal 841–852, slow 357–358 | normal 51.4–52.1 ms | 1.003–1.004 s | 0.45–0.54% / 2.5% | 17.2–17.7 / 16.3–17.6 MB | normal none; slow dropped twice per run, new snapshot in 1–3 ms |
| Burst + drop at 60 s | 835–850 | 51.8–52.6 ms | 1.003–1.004 s | 0.36–0.51% / 2.3% | 16.6–17.7 / 16.9–17.9 MB | one drop per run, new snapshot in 2.0–2.9 ms |

- The p99 gap is the one-second steady interval; burst frames arrive about every 52 ms instead of 50 ms because each timer starts after the write, so a run has about 4% fewer frames than the schedule.
- The server has no queue and does not conflate: each stream builds and writes its own frames. A slow reader is closed when a write exceeds its 3 s deadline, and the other stream keeps its pace. Queue depth and conflated updates are therefore not applicable.
- Failures: no errors in any run. Goroutine and subscription counts were not instrumented.

**Client under bursts.** Android release APK built for `http://127.0.0.1:8787` (cleartext enabled only in the ignored generated manifest), Pixel 9 Pro emulator, `adb reverse` to marketd through `marketbench proxy`. Sixteen Markets swipes over 40 s, `dumpsys gfxinfo`:

| Load | Frames | Janky | p50 / p90 / p95 / p99 | Slow UI thread | Missed vsync | PSS |
|---|---|---|---|---|---|---|
| Steady | 1,049 | 11.4% | 25 / 32 / 34 / 61 ms | 44 | 39 | 226 MB |
| Burst | 1,472 | 23.2% | 24 / 34 / 48 / 73 ms | 125 | 168 | 249 MB |

Bursts double the janky frames and triple slow UI-thread frames on the emulator. The emulator's absolute frame times are not representative of a phone; the ratio is the finding. The iPhone was not measured under bursts: a Release build accepts only https outside loopback, and the hosted server stays on the normal Demo pace.

**Quote conflation (DEC-037).** Same emulator and protocol, driven by `adb shell input swipe`, each build installed in turn against the same local marketd. These runs are slower than the table above because the Mac was busier, so compare only within this table:

| Build and load | Runs | Janky | p95 / p99 | Slow UI thread | Missed vsync |
|---|---|---|---|---|---|
| Before, steady | 1 | 13.4% | 46 / 81 ms | 40 | 45 |
| Before, burst | 4 | 18.1–25.1% | 48–81 / 81–200 ms | 70–97 | 69–105 |
| One merged write per display frame, burst | 2 | 30.0–30.8% | 93–97 / 150 ms | 115–133 | 99 |
| 250 ms conflation window, burst | 2 | 15.6–15.9% | 44–46 / 65 ms | 52–68 | 60–63 |
| 250 ms conflation window, steady | 1 | 14.0% | 48 / 77 ms | 46 | 39 |

Merging per display frame did not help: a burst frame already carries every instrument and arrives every 50 ms, slower than the display, and React already batches the writes of one message. Aligning writes to the frame callback made it worse. The 250 ms window removes about half of the burst penalty against the steady floor and leaves steady load unchanged, since a write after a quiet interval goes out at once.

**iPhone under bursts.** iPhone 16e, iOS 27.2.1, Release builds of the same commit with and without the window, pointed at a temporary burst-mode marketd on the owner's VPS (`https://…:8443`, removed afterwards). The owner drove each build for 60 s (Markets scroll, Watchlist, search, detail ranges, Line/Candles, cursor) while Animation Hitches recorded, right after a phone restart:

| Build | Hitches in 60 s | Hitch time | Commits | Commit p50 / p95 / p99 | Render p99 | GPU p99 |
|---|---|---|---|---|---|---|
| Without window | 111 | 1,850 ms | 1,886 | 1.7 / 6.6 / 22.2 ms | 11.2 ms | 8.5 ms |
| 250 ms window | 13 | 333 ms | 1,599 | 2.2 / 6.4 / 17.9 ms | 11.8 ms | 7.1 ms |

The window cut hitches by 88% and lost time by 82% under bursts. A hand-driven session is not exactly repeatable, so treat this as one pair of runs. The first attempt was lost when the Mac ran out of disk while saving a 7 GB trace, which also jammed the phone's trace session until a restart.

**R4 and R5 on Android.** Same APK and proxy. R5: with 1D held back 4 s, KITE opened on 1D and switched to 1W at once; after the late 1D response the screen still showed 1W, Past week. R4: with every history request failing, ATLS detail showed History unavailable with Retry while the price and header kept updating, and Markets rows showed no sparklines. When the proxy restarted without faults the stream reconnected and the chart loaded before the Retry tap, so this pass did not isolate the button itself; the automated R4 tests cover it.

### App size · 20 December

Measured from local Release builds. Store sizes are estimates: Google Play and the App Store compress and thin per device.

| Build | Before | After |
|---|---|---|
| Android universal APK | 149 MB, four ABIs, no R8 | 69.7 MB, arm64-v8a and armeabi-v7a, R8 and resource shrinking |
| Android code (dex, compressed) | 14.4 MB | 5.9 MB |
| Android arm64 download, estimated | about 35 MB | about 21 MB |
| iOS Release app, unthinned | 61 MB, 18.9 MB zipped | unchanged |

Native libraries are most of what remains on Android (arm64: Skia 11.3 MB, React Native 7 MB, Hermes 2.5 MB). Emulator x86 and x86_64 libraries are no longer built; the Apple Silicon emulator runs arm64. A native app with the same screens would be a few MB; React Native's runtime alone is about 11 MB on arm64. Replacing Skia charts with another renderer is the next large step and is not done. R8 keeps Skia and Nitro classes, which native code looks up by name; the shrunk build passed list, detail, candles, 1W, chart inspection and starring on the emulator.

### Acceptance evidence · 20 December

Automated tests name the acceptance ID in their title (`apps/mobile/__tests__`, Go `_test.go`); `./scripts/check` runs all of them. Device evidence is from the rows above.

| ID | Automated | On a device | Gap |
|---|---|---|---|
| S1 | `markets`, `filters`, `search`, `sparkline`, `config`; Go `catalog_test` | iPhone 16e and Android release: 24 rows with symbol, name, price | — |
| S2 | `markets`, `prices`, `stream`, `live`, `replay`, `history-tail`; Go `stream_test` | Rows tick on both platforms. React profile on the simulator (Debug, steady pace): 15 `QuotePrice` re-renders per write while about 12 of 24 instruments change per frame | Per-row identities per commit are not recorded, so "the other price stays unchanged" rests on the tests |
| D1 | `detail`, `history`, `sparkline`, `history-tail`, `geometry`, `live` | Detail price, chart and Markets row agree on both platforms | — |
| D2 | `detail`, `history`, `geometry`; Go `tape_test` | iPhone: six range taps end on the last selection | Sub-frame switching rests on the Jest test |
| W1 | `watchlist`, `filters`, `filter-motion` | Star in list and detail, both platforms | — |
| W2 | `watchlist`, `filters` | Android: removing both shows the empty state | — |
| W3 | `watchlist` | iPhone Release over Debug and Android force stop keep stars | — |
| R1 | `stream`, `markets`; Go `stream_test`, `main_test`, `bench_test` | iPhone: stale labels, two interruptions, one stream after reconnect; Android airplane mode | — |
| R2 | `prices`, `replay` | — | Tests only: a late response cannot be produced on demand on a device |
| R3 | `prices`, `stream` | Cold start outside market hours shows the synthetic session | A real market close was not observed on a device |
| R4 | `history`; Go `bench_test` (fault proxy) | Android: History unavailable with Retry while prices update | The Retry tap itself and the iPhone rest on the tests |
| R5 | `history`; Go `bench_test` | Android: delayed 1D did not replace 1W | iPhone rests on the tests |
| R6 | `markets`, `prices`; Go `catalog_test` | — | The Demo catalog always has prices; tests only |

## Hosted Demo server

Under [DEC-036](decision-register.md) reviewer builds read the synthetic Demo from a hosted marketd, deployed on 20 December (below).

- Image: `server/Dockerfile` builds a static binary on distroless `nonroot` with `MARKET_PUBLIC_DEMO=1` and `PORT=8080`. Never set provider credentials on the host; marketd exits if `MARKET_PRIVATE_IEX=1` is combined with public mode.
- Host requirements: TLS termination, WebSocket upgrades, idle connections of at least 30 seconds, one instance (Demo state is in memory and restarts the synthetic clock), a health check on `GET /v1/instruments?source=demo`. Host comparison below; the owner approves the choice.
- Client: build with `EXPO_PUBLIC_MARKET_ORIGIN=https://<host>`. Plain HTTP is accepted only on loopback, so ATS needs no exception.
- Abuse limits: 16 concurrent streams in total, four rejected subscriptions per socket, bounded frames and headers. There is no per-IP rate limit; one client can fill the stream cap. Acceptable for a short reviewer window; revisit if the host is shared longer.
- Host comparison, official pricing pages read on 20 December 2026. Proposal, not approved. Prices exclude the TestFlight path.

| Host | Smallest fit | Monthly cost for one always-on instance | Idle behavior | Integration work |
|---|---|---|---|---|
| Fly.io | shared-cpu-1x, 256 MB | $2.19, covered by the Free plan's $5 monthly usage once a card is added; $1 credit without a card. Shared IPv4 and the first 10 certificates free | Runs continuously unless auto-stop is configured | Dockerfile as is plus a `fly.toml`; WebSocket support not stated on the pricing page, check the docs before deploying |
| Render | Free, 0.1 CPU, 512 MB; paid from $7 (0.5 CPU, 512 MB) | $0 on Free, $7 for always on | Free spins down after 15 minutes without traffic and takes about one minute to wake; may restart at any time | Dockerfile as is; WebSockets listed |
| Cloudflare Containers | lite, 1/16 vCPU, 256 MiB | Workers Paid $5 plus about $1.40 memory beyond the 25 GiB-hour allowance; CPU billed only when active | Sleeps after a timeout, no charge while asleep | Needs a Worker and Durable Object in front to route HTTP and WebSocket to the container |

- Existing VPS, checked read-only on 20 December: Ubuntu 24.04, x86_64, 1 vCPU, 961 MB RAM with about 480 MB available and no swap, 5.1 GB free disk, load near zero. Other services already run there behind Caddy 2.11, which holds ports 80 and 443 with automatic TLS. marketd measured 11–13 MB resident locally; the binary is 9.8 MB.
- Recommendation: the existing VPS. It costs nothing extra, fits with a 96 MB cgroup cap, and Caddy already provides TLS and WebSocket proxying. `server/deploy/` holds the systemd unit (loopback `127.0.0.1:8787`, dedicated user, sandboxing), the Caddy site block for `5yex.l.time4vps.cloud` and `install-vps.sh`. Fly.io stays the fallback if the VPS is needed for something else or runs short of memory. Risk: no swap, so a memory spike in any service can trigger the OOM killer; the cap keeps marketd from being the cause.
- Deployed on 20 December with the owner's approval: `https://5yex.l.time4vps.cloud`. marketd runs under systemd at 15 MB (`MemoryCurrent`); about 435 MB remains available. The Caddyfile was backed up, validated and applied by restarting Caddy, since `admin off` disables reload; the other site answered 200 afterwards. External checks: catalog 200 in 1.4 s, Live 403, history 200 for 1D, 1W and 1Y, and a `wss` subscription returned a 24-quote snapshot after 1.1 s, then quote frames each second. The TestFlight build is not made yet.
- Memory incident, same day: during the first device run the hosted marketd stopped answering ("Demo catalog unavailable"). It sat at the 96 MB cap (`memory.events` max 25681). Each History request rebuilt a year of minute samples; 24 concurrent 1D requests peaked at 544 MB locally. Fix in `internal/demo/history.go`: build each instrument and period once, cache it, and fold only the days shown; `TestDemoHistoryMemory` bounds the first request to 16 MB and a repeat to 256 KB. The unit also sets `GOMEMLIMIT=64MiB`. After redeploy, nine waves of 24 concurrent history requests: no errors, 1.6–2.8 s per wave, `MemoryPeak` 18 MB, `memory.events` max 0.
- Verify after each deploy: Demo returns 200, Live returns 403, a stream delivers a snapshot over `wss`, and the TestFlight build shows prices.

## EAS build and TestFlight

The owner linked the Expo project with `eas init` on 20 December (slug `sarwa-trading`). `apps/mobile/eas.json` uses remote app versions with auto-increment; `preview` (internal) and `production` bake in `EXPO_PUBLIC_MARKET_ORIGIN=https://5yex.l.time4vps.cloud`. Native folders are ignored, so EAS runs prebuild from `app.json`. `expo-dev-client` (SDK 57, installed with `expo install`) replaces Expo Go for development; without it EAS warns that a production build comes from an Expo Go project. Rebuild local development builds once after pulling it. Before the first iOS build replace the placeholder bundle identifier `com.example.sarwamini`; it cannot change after registration. The owner runs `eas build -p ios --profile production` and `eas submit -p ios` and signs in to Apple.

For reviewers on Android, `eas build -p android --profile preview` produces an installable APK (`buildType: apk`) signed with the EAS-managed keystore; Expo hosts it behind an install link. Local release APKs are signed with the debug keystore and suit sideloading only.

## Reviewer access

TestFlight is the primary iOS route under [DEC-024](decision-register.md). The owner reports account access. Signing, external beta approval and the invitation link remain unverified. No public App Store release is planned. See [Apple TestFlight](https://developer.apple.com/testflight/).

Provide a short walkthrough and reproducible local instructions regardless of beta approval. Android APK and Appetize are optional fallbacks. Check remote connectivity, chart rendering and session limits before sharing. Never embed provider keys. Keep shared demos on permitted fixtures unless redistribution rights are confirmed.

### Appetize fallback (prepared 20 December)

Prepared because Apple was still reviewing the previous TestFlight build. Appetize runs an iOS Simulator build in the browser, and anyone with the build link can open it without signing in ([upload](https://docs.appetize.io/platform/app-management/uploading-apps/ios), [sharing](https://docs.appetize.io/platform/sharing-apps)). Device builds (`.ipa`) are not accepted.

- Build: Release, `-sdk iphonesimulator`, arm64 and x86_64, `EXPO_PUBLIC_MARKET_ORIGIN=https://5yex.l.time4vps.cloud`, deployment target iOS 16.4, at commit bb5108a or later.
- Package: `ditto -c -k --sequesterRsrc --keepParent MiniTrading.app mini-trading-appetize.zip` (about 37 MB; kept out of Git in `dist/`). Verified by unzipping, installing fresh on an iOS 27.3 simulator and loading Markets from the hosted server.
- Upload (owner; creates an account and publishes a link, so it needs the owner's approval): sign in at appetize.io, upload the zip as iOS, then share the build link `https://appetize.io/app/{buildId}`, not the organisation-only latest-build link. Suggested query: `?device=iphone16pro&osVersion=27`.
- Uploaded by the owner on 20 December: https://appetize.io/app/b_jc3vsk4pzwbyydmh2z7qowqepa. The owner found it laggy and visually off compared with a device, so it is labelled a fallback.
- Before sharing, open the link in a private window and check the list, one detail chart and a star. Free-plan session minutes were not checked.

Before submission verify links from a fresh environment, run setup from the README, label all demo data, document known limitations, and confirm that no private files or secrets are tracked.
