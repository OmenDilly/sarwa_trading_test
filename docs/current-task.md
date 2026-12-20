# Current task · 20 December 2026 · Da Nang

**[M5 Persistent Watchlist](implementation-plan.md#m5--persistent-watchlist) implemented and verified on simulators, awaiting owner review.** Favorites persist through MMKV v4 behind a validated v1 record. [Evidence and gaps](ai-workflow.md#m5-persistent-watchlist) · [Manual review](../README.md#manual-m5-review) · [DEC-034](decision-register.md) under evaluation.

- W1, W2 and W3 have local automated coverage, including malformed storage, failed writes and Demo/Live ID coexistence. All local mobile checks passed. No remote CI.
- Owner asked on 20 December for agent device testing of M5. The star, restart and remove walkthrough passed on the iOS 27.3 simulator and the API 36 emulator with rebuilt debug builds.
- M5 is committed on branch `m1-m4`. M6 has not started.

## Carried into M6

Found during the M5 device run on 20 December. The first two are not M5 defects.

- Android logged "Can't perform a React state update on a component that hasn't mounted yet" once in five cold starts, without a stack. Reproduce it with repeated cold starts and a connected debugger, then find the component.
- React Native Skia warns that `SkPath.moveTo()` and `SkPath.lineTo()` are deprecated in favor of `Skia.PathBuilder`. Migrate the chart and sparkline path builders before a Skia upgrade removes them.
- Still unchecked for M5: release builds, a physical device, the failure alerts on a device and the server subscription count while starring.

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
