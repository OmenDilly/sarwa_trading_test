# Vertical delivery plan · 17 December 2026

M2 local handoff is complete with open-session IEX evidence pending under the closed-market provision. See the [local setup](../README.md) and [verification log](ai-workflow.md). Follow the [decision register](decision-register.md), [product](product.md), [architecture](architecture.md) and [module map](repository-structure.md). Each milestone ends with a demonstrable outcome. M0 defines contract behavior. M1 can proceed while unneeded wire details remain open.

**Every slice.** Identify an acceptance ID. Specify the relevant contract and synthetic expectations before consumers. Write a failing test, confirm the intended failure, implement minimally, refactor and rerun. Include rejection cases at trust boundaries. Apply the [security and quality gates](delivery.md) continuously. Update run instructions, affected contracts, decision status and [AI evidence](ai-workflow.md) in the same patch. Record commands, build versions, results and remaining risks. No secrets, captured market payloads or real-provider calls in CI. Never count proposed tests as passing evidence.

## M0 · Architecture baseline and contracts

- **Objective** — Agree on boundaries and specify the first exchange before coding.
- **Dependencies** — Approved [design](design.md), DEC-001–DEC-024 and documented [provider observations](alpaca-check.md).
- **IDs** — All 13 in the matrix below.
- **Tests first** — Describe HTTP and stream examples, invalid source and IDs, precision, late snapshot, corrected close, empty history and restart in the [v1 draft](market-contract.md).
- **Boundary** — Review ownership, compatibility, access, versioning and open questions. Keep synthetic scenarios in prose until authorized.
- **Verification** — Trace every ID, validate links and review the ATLS and KITE replay through both consumers.
- **Done** — Each ID has an owner and planned check. M1 requires no unresolved wire or vendor decision. Review exact fields before each dependent slice.
- **Excludes** — Scaffolding, installations, execution and premature schema approval.

## M1 · Runnable mobile and backend foundation

- **Objective** — Launch both native clients from one Expo project against one locally running Go process.
- **Dependencies** — M0 baseline and implementation authorization. Verify [candidate compatibility](state-management.md) as dependencies enter the build.
- **IDs** — S1, D1, R1 and R6 prerequisites only.
- **Tests first** — Initial route mounts once, duplicate mount cleans listeners, missing data stays unavailable, invalid configuration fails safely and reviewer Live requests fail closed. Include negative dependency graph cases.
- **Boundary** — Root layout, bootstrap, Markets shell, minimal synthetic catalog contract, server startup, validation, cancellation, test runners and CI. Bind development service privately. Check configuration and bundles for secrets.
- **Verification** — Clean install from lockfiles, Expo doctor and dependency checks, strict types, import rules, Go tests and both native launches. Build native iOS immediately. Check bundle ID, team and provisioning locally, attempt a signed device build with available authorized credentials. Record simulator and signing results separately. Smoke-test native tabs, gesture drawing and local storage as isolated probes.
- **Done** — Both platforms launch, service responds to a synthetic read and shuts down cleanly. Reproducible commands and signing outcome documented. Track blocked signing for M7. Defer optional dependency probes if they threaten M2.
- **Excludes** — Provider calls, production deployment, paid builds, uploads and full screens.

## M2 · First real end-to-end quote

- **Objective** — Observe one eligible IEX event travel through Go to one of two displayed prices.
- **Dependencies** — M1, reviewed quote and subscription contract, authorized private access and an eligible market window.
- **IDs** — S1, S2, R1, R2, R3, R6.
- **Tests first** — Replay the [delayed ATLS snapshot](market-contract.md) in Go before revision assignment and in mobile after assignment. Check a downward move, duplicates, stale epochs, missing trades, forbidden sources and reconnect.
- **Boundary** — Two instruments, one upstream and one mobile stream, session eligibility, precision, bounded reconciliation, one quote store and independent synthetic replay. Keep credentials in Go. Suppress uncertain comparisons.
- **Verification** — Run shared synthetic contract cases. Separately observe a permitted real trade and record only aggregate evidence, affected row commits and timing. Interrupt the connection and restore one set.
- **Done** — KITE stays stable, late responses lose and a real change is observed on device. If closed, proceed with replay and leave live proof open.
- **Excludes** — Claiming a synthetic pass as live proof, public feed access and full history.

## M3 · Stock List

- **Objective** — Deliver the approved Markets list with isolated price updates.
- **Dependencies** — M2 tested replay and data path. Live observation may still be pending.
- **IDs** — S1, S2, R1, R2, R3, R6.
- **Tests first** — Long names, absent marks and trends, invalid catalog IDs, stale after loss, normal close, no eligible price, source switch during load and late prior-source frames.
- **Boundary** — Expand to the bounded catalog. Compose compact rows, local marks or monograms, sparklines, day change, session strip, source selector and both filter routes. Enforce allowed sources server-side.
- **Verification** — Compare both platforms to v7. Replay bursts, count unchanged row commits, check large text, dark defaults, closed versus stale and zero fabrication. Try a direct disabled Live request.
- **Done** — Names, symbols and prices remain legible. Only affected quote views update. Empty and unavailable states are explicit. Record visual gaps.
- **Excludes** — Search, additional instruments beyond the agreed basket and unlicensed artwork.

## M4 · Stock Detail and interactive chart

- **Objective** — Inspect one stock without losing list context or live price updates.
- **Dependencies** — M3 and reviewed history, correction and session rules.
- **IDs** — D1, D2, S2, R3, R4, R5, R6.
- **Tests first** — Invalid ID, rapid symbol and range changes, empty versus failed history, missing intervals, corrections, DST, early close, split, cancelled drag and Back.
- **Boundary** — Validate IDs and ranges. Bound upstream paging and cache. Reuse one quote and one series per selection. Implement 1D, 1W, 1Y, Line, Candles, compact inspection, line-only shading and native controls.
- **Verification** — Compare with the [approved gallery](design/markets.pdf). Drag across gaps, retry history while ticks arrive, switch modes without refetch and verify accessible inspection, safe areas, Back and scroll restoration.
- **Done** — Active range and series always agree. Failed history leaves the price usable. Record device and correction evidence.
- **Excludes** — Additional periods, indicators and generated candles.

## M5 · Persistent Watchlist

- **Objective** — Keep favorites synchronized across both pages and restarts.
- **Dependencies** — M3 and M4 surfaces and a verified storage adapter.
- **IDs** — W1, W2, W3, D1, S2.
- **Tests first** — Star tap without navigation, repeated add, remove last, restart, malformed storage, failed write and synthetic ID isolation.
- **Boundary** — One shared action, validated local IDs only, hydration before writes, bottom filters and empty state. No stored quotes or private metadata.
- **Verification** — Star from list, inspect detail, terminate and reopen, remove from detail and return to empty Watchlist. Check All Stocks and subscription counts on both platforms.
- **Done** — One membership change appears everywhere and survives restart. Document failure behavior.
- **Excludes** — Accounts, backend favorites and cloud sync.

## M6 · Reliability and performance verification

- **Objective** — Reproduce correctness and resource behavior in release-like conditions.
- **Dependencies** — M2–M5, deterministic replay and recorded device builds.
- **IDs** — All 13.
- **Tests first** — Schedule connection and timer races, invalid frames, throttling, slow readers, queue overflow, upstream corrections, server restart and foreground during resync.
- **Boundary** — Harden limits, cleanup, deadlines, TLS configuration and log redaction. Profile actual bottlenecks. Repeat the [benchmark protocol](delivery.md).
- **Verification** — Run full suites, Go race detection and repeated device walkthroughs. Check accessibility, native controls, narrow screens, leaks, latency, frame times and unrelated renders.
- **Done** — Record per-ID evidence, benchmark inputs and results, security review and any residual gaps. Fix release-blocking failures and rerun. Keep missing live evidence explicit.
- **Excludes** — Language comparisons, speculative infrastructure and unsupported performance claims.
- **Deferred** — Under [DEC-035](decision-register.md) the measurements, benchmark, device and accessibility sweeps run once in the [final pass](delivery.md#final-performance-and-device-pass) after M7 implementation.

## M7 · Distribution and release documentation

- **Objective** — Provide a reproducible, authorized reviewer path before 21 December.
- **Dependencies** — M6 report, M1 signing evidence and explicit approval before external actions.
- **IDs** — All 13 in the final walkthrough and test report.
- **Tests first** — Clean checkout setup, missing secrets, reviewer Live denial, link access and cold start outside market hours.
- **Boundary** — Host the synthetic Demo server for reviewer builds ([DEC-036](delivery.md#hosted-demo-server)). Prepare TestFlight as primary iOS delivery, verified local synthetic setup, demo walkthrough, limitations, AI setup and sanitized repository instructions. Check signing and review status separately.
- **Verification** — Repeat README instructions from scratch. Inspect tracked files, logs, artifacts and outbound URLs. Verify the actual beta link only after authorized upload and approval.
- **Done** — Independent reviewer can run Demo and reproduce acceptance evidence. Record access status honestly. Obtain authorization before publication or employer submission.
- **Excludes** — Unapproved sharing or spending, App Store release and reliance on beta approval as the only path.

## Acceptance trace

| ID | Implementation | Verification |
|---|---|---|
| S1 | M2–M3 catalog and row | M3 compare name, symbol and current price on device |
| S2 | M2–M3 per-ID updates | M2 replay two prices, final pass measures unrelated commits |
| D1 | M4 route by ID | M4 compare symbol, price and series to list |
| D2 | M4 range selection | M4 switch all three periods rapidly |
| W1 | M5 add | M5 add twice from both screens and check one entry |
| W2 | M5 remove | M5 remove last entry and check full list |
| W3 | M5 persistence | M5 force restart and verify saved IDs |
| R1 | M2 controller | M6 interrupt twice and verify stale then one restored set |
| R2 | M2 revision merge | M2 replay delayed HTTP after a new frame |
| R3 | M2 session and M3 strip | M3 close normally and preserve price and timestamp |
| R4 | M4 history isolation | M4 fail history, continue ticks and retry |
| R5 | M4 generation guards | M4 return older symbol and period responses last |
| R6 | M2 eligibility and M3 placeholder | M3 return no trades and verify unavailable |

## Target dates · Da Nang, ICT

- **17 December** — M0. Prepare M1 without spending or external actions.
- **18 December** — Target M1 and M2, start M3. Prioritize the Friday US session for private proof before the weekend. Run replay while awaiting access.
- **19 December** — Finish M3 and M4, exercise M5. Flag schedule risk immediately if core paths slip.
- **20 December** — Complete M5–M7 and local handoff. Start release checks as soon as each slice is ready.
- **21 December** — Reserve for fixes and authorized submission. See [estimated cutoff](delivery.md). Defer optional logo research and unneeded tooling first. Seek owner review before dropping approved behavior.
