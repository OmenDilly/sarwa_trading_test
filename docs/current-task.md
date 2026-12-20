# Current task · 20 December 2026 · Da Nang

**[M7 Distribution and release documentation](implementation-plan.md#m7--distribution-and-release-documentation) in progress since 20 December, owner-authorized locally.** The owner chose a hosted synthetic Demo server for reviewer builds ([DEC-036](decision-register.md)). [Evidence](ai-workflow.md#m7-hosted-demo-server).

- Done locally: `MARKET_PUBLIC_DEMO=1` public mode (Demo only, refuses credentials), `EXPO_PUBLIC_MARKET_ORIGIN` in the client (https outside loopback), `server/Dockerfile`, README and [hosting notes](delivery.md#hosted-demo-server). The image is untested because Docker is not installed.
- Hosted Demo deployed on 20 December at `https://5yex.l.time4vps.cloud` (owner's VPS, Caddy TLS, systemd, 15 MB). Catalog, history, Live 403 and `wss` verified from outside.
- EAS: the owner linked the project; `eas.json` added with the hosted origin in `preview` and `production` ([notes](delivery.md#eas-build-and-testflight)). Bundle identifier is still the `com.example` placeholder. The owner runs the build, signing and submit.
- Final pass started on the iPhone 16e against the hosted server ([first device results](delivery.md#first-device-results--20-december--iphone-16e)): chart axis labels moved into Skia, the open-session pulse removed, the hosted History memory spike fixed and redeployed. Remaining final-pass items are listed there.
- Done on 20 December: README checks from a clean clone, cold start outside market hours, Android release on the emulator against the hosted server, and a [reviewer walkthrough with known limitations](../README.md#reviewer-walkthrough).
- Done on 20 December: Demo burst workload, `marketbench` client and fault proxy (TDD), the four-workload server benchmark, burst frames and R4/R5 on the Android emulator ([results](delivery.md#benchmark-results--20-december)). Bursts doubled janky frames on the emulator; a 250 ms client conflation window (DEC-037) removes about half of that penalty there and cut hand-driven iPhone hitches under bursts from 111 to 13 per minute.
- Hand-driven iPhone frame pass done: 3 one-frame hitches in 90 s, p99 inside budget.
- Large text and narrow screens checked on iOS simulators and the Android emulator; four layout faults fixed. Per-ID [acceptance evidence](delivery.md#acceptance-evidence--20-december) recorded.
- Haptics added (DEC-038), the loading text over the chart removed (DEC-039), Android size cut with R8 and phone ABIs (DEC-040). Watchlist failure alerts checked on the simulator.
- Open: haptics and the shrunk APK on a physical Android phone; Live with real symbols needs the owner's private server and an open market.
- Open: R4/R5 on the iPhone. VoiceOver is deferred by the owner. TestFlight build, signing and submit stay with the owner.

M6 first pass committed on `m1-m4` (2b8787a): stream caps and rejection budget, client reconnect tests, Android Line/Candles fix, Skia `PathBuilder`. [Evidence](ai-workflow.md#m6-reliability-and-performance-verification).

## Deferred to the final pass

Owner decided on 20 December ([DEC-035](decision-register.md)) to profile and test performance once, after the last milestone. The full list is the [final pass checklist](delivery.md#final-performance-and-device-pass): benchmark and burst replay, release-build frame times and memory, unrelated row commits, device reliability, accessibility, narrow screens and the physical device. M4 "measure frame rate" items below belong there too.

## M4 carry-over

**[M4 Stock Detail](implementation-plan.md) revised after owner review** — Owner authorized work up to M5 on 18 December and requested manual device review only. No automated device testing. [Evidence and gaps](ai-workflow.md#m4-stock-detail) · [Manual review](../README.md#manual-m4-review).

- App icon and splash: the owner's four-dot Icon Composer icon (`apps/mobile/assets/sarwa.icon`) in `ios.icon`, a matching Android adaptive icon and a four-dot splash on black via `expo-splash-screen`. Rebuild the dev build (prebuild), then check the home-screen icon and the launch.
- [Native toolbars and list performance](ai-workflow.md#m4-native-toolbars-and-list-performance): iOS native large title, bottom toolbars with system search, chart controls in the detail toolbar; fixes for shifting stars, search lag and the chart stretch. Verify on the simulator.
- [Bottom dock and keyboard](ai-workflow.md#m4-bottom-dock-and-keyboard): Watchlist toggle bottom left, search bottom right with the field above the keyboard. New native modules: rebuild the dev build, then verify on the simulator.
- [Demo catalog, search and icons](ai-workflow.md#m4-demo-catalog-search-and-icons): 24 Demo stocks, search on Markets, SF Symbols on the bottom switch and new Line/Candles icons. Restart the Go server to load the new catalog, then verify on the simulator.
- [Readout and gradient trial](ai-workflow.md#m4-readout-and-gradient-trial): the gradient is hidden for evaluation and the cursor readout sits in a fixed strip above the chart. Owner decides whether to keep the gradient off.
- [Live chart time and back swipe review](ai-workflow.md#m4-live-chart-time-and-back-swipe-review) fixed the Demo reconnect freeze, put 1D on a fixed session axis with five-minute candles and limited back to the edge swipe. Verify on the simulator: the line should advance each minute and a press on the chart's left side should not go back.
- [Chart cursor performance review](ai-workflow.md#m4-chart-cursor-performance-review) removed the double history writes, froze Markets under detail and made the cursor follow the finger without a glide. Measure frame rate while dragging the cursor.
- [Architecture and list motion review](ai-workflow.md#m4-architecture-and-list-motion-review) moved state to Zustand and history to TanStack Query, split the mobile code into FSD component folders, merged All Stocks and Watchlist into one animated list with a bottom switch, replaced row dimming with a press scale and made the sparkline show today's session. Verify the row motion, glass switch and press feel on a device. Decide whether to remove or repurpose the unused `/v1/trends` endpoint.
- [Period review](ai-workflow.md#m4-period-review) added range-based change, dense Demo history, continuous Demo trading, a live chart tail, back-swipe blocking, a canvas root background, full-row targets and a delayed gradient. Rebuild the native client once for expo-system-ui.
- [Status and performance review](ai-workflow.md#m4-status-and-performance-review) fixed the row layout, moved the status to the detail header, reduced chart work and animated color. Measure frame rate on the device.
- Proposal, not approved: a Bybit-style chart with pan, pinch zoom and paged history. 1D now uses five-minute candles; hourly 1W and weekly 1Y candles remain an open option.
- [Skia chart](ai-workflow.md#m4-skia-chart) replaced SVG. Manually verify the reveal, range morph, Line/Candles cross-fade, cursor glide, picker sizing, weekly spacing and frame rate.
- Owner reported scrolling headers, gesture conflicts, missing native controls and chart flicker. [Revision evidence](ai-workflow.md#m4-owner-review) covers local checks. Manual visual and performance review is pending.
- D1, D2, S2, R3, R4, R5 and R6 have local automated coverage. All local checks passed. Remote CI has not run. Verify appearance, gestures, accessible inspection, Back and scroll restoration manually before accepting M4.
- Demo history is sparse and ends before the opening replay. Live history has synthetic tests only. Real comparison baselines remain absent. Live sparklines read Live 1D history, which has synthetic tests only.
- Live basket expanded in code only. Private open-session price movement after the snapshot remains unverified from M2. Check the eight-symbol startup deadline and stream buffer when explicitly running [private verification](../README.md#private-m2-verification). Keep only aggregate evidence.
- M1–M4 work is committed on branch `m1-m4` (20 December). Wait for owner review. Carry iOS device signing to M7. No push, spending, upload or submission authorized.
