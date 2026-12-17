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

## Reviewer access

TestFlight is the primary iOS route under [DEC-024](decision-register.md). The owner reports account access. Signing, external beta approval and the invitation link remain unverified. No public App Store release is planned. See [Apple TestFlight](https://developer.apple.com/testflight/).

Provide a short walkthrough and reproducible local instructions regardless of beta approval. Android APK and Appetize are optional fallbacks. Check remote connectivity, chart rendering and session limits before sharing. Never embed provider keys. Keep shared demos on permitted fixtures unless redistribution rights are confirmed.

Before submission verify links from a fresh environment, run setup from the README, label all demo data, document known limitations, and confirm that no private files or secrets are tracked.
