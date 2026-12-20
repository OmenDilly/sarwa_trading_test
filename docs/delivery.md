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
- [ ] Build the configurable Demo burst replay the benchmark needs: frozen seed, eight instruments, steady 1 event per symbol per second, ten-second bursts at 20 per symbol per second, optional slow subscriber and a dropped connection at 60 seconds. Test it before measuring with it.

**Client performance** (release builds; record p50, p95 and p99 frame time, missed frames, CPU and memory)

- [ ] Markets list: scroll all 24 rows, toggle the Watchlist filter, search and clear (row motion, glass switch, press scale).
- [ ] S2 unrelated commits: with the React profiler, count row commits per incoming frame; only rows whose price changed may commit.
- [ ] Stock Detail chart: cursor drag, range morph across 1D, 1W and 1Y, Line/Candles cross-fade, reveal, live tail each minute.
- [ ] Memory: peak and retained after opening and closing detail 20 times and after ten minutes of streaming; check for leaked sockets and listeners.
- [ ] Cold start to first price on each device.
- [ ] Device receive-to-render latency with a monotonic clock. End-to-end latency only with synchronized clocks and a stated error bound.

**Server and benchmark** ([protocol](#reproducible-benchmark-protocol))

- [ ] 30-second warm-up, three 120-second runs per workload: steady, bursts, slow subscriber, drop at 60 seconds.
- [ ] Record server CPU, peak and retained memory, queue depth, conflated updates, failures, recovery duration and p95 processing latency.
- [ ] Check subscription and goroutine counts while starring and unstarring rows and while reconnecting.

**Reliability on devices**

- [ ] R1: interrupt the server twice; prices turn stale, then one restored set after reconnect. Restart marketd and confirm a new snapshot.
- [ ] Background during a reconnect, then foreground: one socket and a fresh snapshot.
- [ ] D2 rapid range switching; R4 history failure with retry while prices continue; R5 late responses.
- [ ] End to end: list, detail, star, force restart, saved stock present (W1–W3) on release builds, including MMKV ([DEC-034](decision-register.md)).
- [ ] M5 failure alerts on a device (failed write, unreadable value).
- [ ] Watch the Android "state update on a component that hasn't mounted yet" warning over repeated cold starts with a debugger attached.

**Accessibility and layout**

- [ ] VoiceOver and TalkBack through all three screens, including chart inspection and the stars.
- [ ] Largest Dynamic Type and font scale; narrow screen (iPhone SE size and a small Android profile).
- [ ] Native controls: iOS toolbars, search and Liquid Glass morph; Android dock and in-content chart controls.

**Report**

- [ ] Record inputs, revision, fixture checksum, commands and results in [AI workflow](ai-workflow.md), and per-ID evidence for all 13 acceptance checks. Fix release-blocking failures and rerun. Keep missing live evidence explicit.

## Reviewer access

TestFlight is the primary iOS route under [DEC-024](decision-register.md). The owner reports account access. Signing, external beta approval and the invitation link remain unverified. No public App Store release is planned. See [Apple TestFlight](https://developer.apple.com/testflight/).

Provide a short walkthrough and reproducible local instructions regardless of beta approval. Android APK and Appetize are optional fallbacks. Check remote connectivity, chart rendering and session limits before sharing. Never embed provider keys. Keep shared demos on permitted fixtures unless redistribution rights are confirmed.

Before submission verify links from a fresh environment, run setup from the README, label all demo data, document known limitations, and confirm that no private files or secrets are tracked.
