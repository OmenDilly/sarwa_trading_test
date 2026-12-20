# AI workflow

Codex assists with planning, design review, test drafting, implementation and verification. The owner decides scope, product direction and release. Keep prompts reproducible and remove sensitive content.

## Activity log

| Date | Task | Output and review status |
|---|---|---|
| 2026-12-17 | Consolidate the discussion into a repository and separate decisions from candidates | Initial documentation. Pending owner review. No implementation or runtime tests. |

For future entries record the actual prompt or a sanitized summary, affected paths, proposed alternatives, human decisions and commands with results.

## Mobile design experiments

The owner approved [mobile design v7](design.md) on 17 December 2026. The [sample prompt](design-review/stitch-prompt.txt) and entries below document earlier experiments. The approved record takes precedence. See the current implementation scope below.

## Technical planning

Read the [decision register](decision-register.md) before architecture changes. Follow [M0–M7](implementation-plan.md) and the [module map](repository-structure.md). Local M1 work is authorized. Keep M2 separate. The delayed snapshot scenario belongs to M2. Older entries below describe their original context.

## 2026-12-17 · Mobile design research

- Owner prompt summary — Read AGENTS.md and all project documentation, continue the design-only task above, and wait for visual approval before implementation.
- Codex reviewed the three first-party guides cited in [the review](design-review/README.md) and drew static boards in docs/design-review/ (paper.png, night.png and states.png). Use only invented quotes, compare identical content and keep the three MVP capabilities fixed.
- Paper and Night were withdrawn after owner feedback. No direction was approved.
- Checks — Rendered with rsvg-convert and inspected sips previews. Corrected overlap at the bottom of Night and aligned the historical marker with the plotted value. No app, device or runtime tests. Git status was unavailable because this directory has no Git metadata.

## 2026-12-17 · Return to reference selection

- Owner prompt summary — Choose a direction first, then use specialized design tools such as Google Stitch or Pencil. Do not invent standalone pictures.
- Updated docs/ai-workflow.md and docs/design-review/README.md. Removed the three superseded PNGs from the project. Added links to official iPhone galleries. No mockups or implementation in this step.
- Checks — Searched project documentation with rg and checked the plugin directory. No configured Stitch or Pencil integration was found. Browser access remains unverified. Checked local Markdown links with Python.

## 2026-12-17 · Stitch exploration prompt

- Owner prompt summary — Adapt the supplied EcoSync example for the stock viewer. Explore a possible combination of Stitch and Pencil.
- Prepared docs/design-review/stitch-prompt.txt and updated this workflow. The light palette is a trial. No design selected, no tool submission or implementation.
- Checked the three screen headings, sample prices and range labels locally with Python.

## 2026-12-17 · Tool comparison

- Owner prompt summary — Try the same light Markets concept through MCP and keep the design process open.
- Codex created three editable Pen frames with fictional company marks, signed changes, saved stars and an ATLS chart. Reviewed all three MCP previews and exported a PDF outside the repository. Static experiment only.
- Revised docs/ai-workflow.md to remove the prescribed tool sequence. Local Markdown links checked with Python.

## 2026-12-17 · Mobile layout experiment

- Owner prompt summary — Move list navigation to the bottom, clarify Demo and Live selection, remove column headings, compact the rows, add sparklines before prices and compare line and candlestick views.
- Created a separate markets-v2.pen and Markets-v2.pdf outside the project. Tried single-line company names with ellipsis and a full detail name. All quotes and candle ranges are illustrative.
- Inspected four static screens and confirmed four PDF pages with pdfinfo. No tool, design or scope decision. No runtime changes.

## 2026-12-17 · Dark palette and chart controls

- Owner prompt summary — Keep the Markets layout, try dark mode by default, link editable colors, enlarge the chart, move controls down and replace chart labels with icons. Remove the gesture hint and reconsider the duplicate source selector.
- Saved markets-v3.pen and Markets-v3.pdf outside the project. The detail view keeps a source label. The App colors frame previews 12 variables. Edit them in Variables. Company marks retain independent colors.
- Checked all four screens and the palette through Pen MCP. Temporarily changed Gain and restored it. All 25 directly linked fills followed both changes. Verified five PDF pages with pdfinfo. Thumb reach remains untested on device.

## 2026-12-17 · Color roles

- Owner prompt summary — Reuse the current active blue as the single accent, reserve the previous yellow accent for favorites and color the price line by signed change.
- Saved markets-v4.pen and Markets-v4.pdf outside the project. Static ATLS and KITE examples show negative and positive daily changes. Candle colors still represent individual intervals.
- Restored the five tested color variables after checking their direct bindings in Pen. Inspected both line exports and verified six PDF pages. No runtime price behavior implemented.

## 2026-12-17 · Closed session and platform controls

- Owner prompt summary — Make market closure easier to notice. Explore native controls for navigation, favorites, chart style and period on iOS and Android.
- Pen experiment markets-v5.pen and Markets-v5.pdf outside the project. A neutral closed-session strip distinguishes a normal close from a feed failure. The sample assumes a shared quote time. Preserve individual timestamps whenever quotes differ.
- Used [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials) and [system control guidance](https://developer.apple.com/videos/play/wwdc2025/323/) for the iOS proposal. Pen glass approximates floating controls. Row favorites remain plain native toggles. For Android, proposed [icon toggles](https://developer.android.com/develop/ui/compose/components/icon-button) and [single-choice segments](https://developer.android.com/develop/ui/compose/components/segmented-button) because the list has two filters and [navigation bars](https://developer.android.com/develop/ui/compose/components/navigation-bar) suit three to five destinations.
- Checked Pen previews and inspected all 12 pages with pdfinfo and pdftoppm. Native rendering, gestures and accessibility remain untested. No implementation or final design decision.

## 2026-12-17 · Chart inspection review

- Owner prompt summary — Preview a useful hold-and-drag readout for each period and preserve the color and native control notes for final review.
- Added eight static cursor examples in markets-v6.pen and Markets-cursor-v6.pdf outside the project. Collected proposals in [review-v6.md](design-review/review-v6.md). Owner review pending.
- Inspected eight pages with pdfinfo and pdftoppm. Python confirmed the two historical comparisons. Gesture behavior, device accessibility and interval availability remain unverified.

## 2026-12-17 · Compact cursor comparison

- Owner prompt summary — Shorten the inspection readout, clarify price labels, dim later line data and evaluate the same treatment on candles.
- Saved markets-v7.pen and Markets-cursor-v7.pdf outside the project. [Review v7](design-review/review-v7.md) supersedes the v6 proposal. The full-brightness candle treatment is a recommendation pending review.
- Checked the nine exported views with pdfinfo and pdftoppm, including the matched candle comparison. No device or trader usability testing.

## 2026-12-17 · Approved design handoff

- Owner prompt summary — Finalize v7 with shading only to the right of the line cursor. Leave candles fully visible. Document all decisions, colors and native controls for iOS and Android. Do not begin implementation.
- Codex used Pen MCP to copy the approved frames, remove the rejected comparison and export [the editable source](design/markets.pen) and [the gallery](design/markets.pdf). The [decision record](design.md) now supersedes the drafts. README.md, docs/product.md and docs/delivery.md reflect approval. The research index and v6/v7 drafts in docs/design-review/ are marked historical.
- Verification — Inspected all 20 pages with pdfinfo and pdftoppm. Python checked the 11 palette values, variable references, platform frame counts, line-only cursor shading and local Markdown links. The app and server directories still contain only placeholders. Git status was unavailable in this workspace. No builds, device tests or provider calls were performed.

## 2026-12-17 · Implementation planning only

- Owner prompt summary — Plan the implementation order around approved design v7. Do not write application code.
- Proposed eight steps in [the implementation plan](implementation-plan.md) and linked it from README.md and docs/delivery.md. Start with data support, then prove two quotes and delayed snapshot handling. Schedule and package choices remain provisional.
- Checked local Markdown links and acceptance ID coverage with Python and inspected apps/ and server/ for changes. No implementation, build, provider call or runtime test. Git status was unavailable because this workspace lacks Git metadata.

## 2026-12-17 · Stage 1 desk research and contract draft

- Owner prompt summary — Research free Alpaca IEX limits, check coverage against the approved app and design contracts. Documentation only.
- Reviewed official Alpaca plans, market data, streaming, account and redistribution sources. Added docs/alpaca-iex.md and docs/market-contract.md. Updated README.md, docs/architecture.md, docs/implementation-plan.md and this log. Proposed IEX for the private path and synthetic Demo for review. Vendor selection and live validation remain open.
- Checks — Local documentation links, source references, acceptance ID coverage and sample arithmetic checked separately from runtime tests. No account access, provider API calls, implementation, package installation or purchases.

## 2026-12-17 · Private pre-open access check

- Owner prompt summary — Paper credentials are ready for the previously described read-only Alpaca checks. Keep implementation paused.
- Temporary Python requests and Node WebSocket probes checked the catalog, snapshots, clocks, history, logos, subscriptions and test feed. See [aggregate results](alpaca-check.md). Updated README.md, docs/alpaca-iex.md, docs/market-contract.md and docs/implementation-plan.md. Local documentation links and count arithmetic checked with Python.
- No secrets, account records or raw market data were copied into the project. No trading actions, package changes, app code or runtime tests. Open-session evidence remains outstanding.

## 2026-12-17 · Company mark research

- Owner prompt summary — Compare free company logo sources for the mobile stock viewer while waiting for market open. No implementation.
- Added [company mark research](logo-sources.md). Compared provider terms and platform guidance. Temporary in-memory HTTP checks inspected status, format, PNG dimensions, SVG structure and fallback headers for eight symbols. Checked local Markdown links and aggregate size. No files containing third-party artwork, dependencies, account creation or app changes. Visual quality and individual brand permissions remain open.

## 2026-12-17 · Scheduled active-session provider check

- Owner prompt summary — Run one private read-only Alpaca check at 21:50 ICT, compare IEX REST and WebSocket data, reconnect once and document results. Keep implementation paused.
- Temporary in-memory Node probes checked the Paper clock, calendar, IEX history, snapshots, trade overlap and a controlled reconnect. Recorded [aggregate evidence](alpaca-check.md) and updated README.md, docs/alpaca-iex.md, docs/implementation-plan.md and docs/market-contract.md. Retained the pre-open findings. No raw provider data, secrets, installations or app changes.
- Python checked local documentation links, anchors and count arithmetic. No application tests or performance claims. At that point the Dec 14 difference persisted. Corrections, split transitions and a newer buffered candidate remain unobserved. Git metadata was unavailable.

## 2026-12-17 · Session and split follow-up

- Owner prompt summary — Continue stage 1 after the scheduled IEX checks. Existing documentation-only scope remains in effect.
- Read-only in-memory Node requests compared historical trades, session cutoffs and raw versus adjusted bars. Documented the Dec 14 reconstruction and one NVIDIA split in docs/alpaca-check.md. Refined the session proposal in docs/market-contract.md and updated docs/implementation-plan.md. No implementation, raw responses or credentials added.
- Python checked local links and aggregate counts. No live split, app recovery or trading operations tested.

## 2026-12-17 · Provider approval and module structure

- Owner prompt summary — Approve Alpaca IEX, record the decision and define repository and module boundaries without code.
- Recorded the private Live decision and its evidence in [ADR 004](architecture.md). Added ADR 005 and the [repository map](repository-structure.md) covering state ownership, dependencies, source isolation and test locations. Aligned README.md, docs/alpaca-iex.md, docs/design.md, docs/implementation-plan.md and docs/market-contract.md. The wire contract and library choices remain proposals.
- Checked local Markdown references, acceptance ID coverage and application placeholders. Git metadata was unavailable. No implementation, dependency changes, provider calls or application tests.

## 2026-12-17 · Expo Router and Go architecture review

- Owner prompt summary — Revisit the mobile structure using the Expo development guidance, recover earlier design intent and research production Go layouts. Keep planning separate from implementation.
- Reviewed the available Expo and Expo Router skills, the referenced FSD guidance, project records and primary sources linked in [the revised map](repository-structure.md). The initial project record did not establish FSD approval. Updated docs/architecture.md and docs/implementation-plan.md. Expo Router is the requested direction. The shared Markets page, two route entries and Go package split remain proposals.
- Used rg to check outdated routing assumptions and Python to check local links, acceptance references and placeholders. No build, dependency or runtime checks. The actual SDK, native bindings and device behavior still need verification.

## 2026-12-17 · Architecture consolidation

- Owner prompt summary — Approve Expo Router with adapted FSD, separate bootstrap and quote ownership, confirm Go boundaries and register accepted decisions. Research state management, map 13 checks to M0–M7 and verify documentation only. Commit only inside the correct Git checkout. No code, installations, publication or deployment.
- Added docs/decision-register.md and docs/state-management.md. Updated AGENTS.md, README.md and the product, architecture, repository structure, market contract, Alpaca review, design, plan, delivery and AI workflow documents. Preserved historical research and v7 assets.
- Compared Expo, React Native and upstream manifests, library guides and engineering articles linked in the state review. Recommended an SDK 57 native trial and typed controller. Exact packages, lifecycle parameters and v1 schema remain open. Skills and private notes were references only.
- Verification used pwd, git rev-parse, git status, git log, rg and in-memory Python checks for links, decision statuses, ownership, milestone coverage and placeholders. Checked 140 internal references across 18 Markdown files, 27 decisions, eight milestones and 13 acceptance mappings. The workspace has no Git metadata. No commit, runtime tests, provider probes, builds or benchmarks.

## 2026-12-17 · M1 local foundation

- Owner prompt summary — Initialize Git here, commit documentation first, start M1 and keep all work local. Use the owner's newly created Pixel emulator.
- Initialized main and created the documentation baseline at 9fcb3c1. No remote configured. Added the synthetic contract example, loopback Go service, Expo Router application, bootstrap lifecycle, instrument catalog, Markets shell, tests, architecture checks and CI configuration. Updated README, scope and verification references. No provider, trading or distribution operations.
- S1, D1, R1 and R6 prerequisites only. Started with the shared Demo example. Go tests first failed on missing packages and lifecycle functions. Router tests failed on the missing layout. Boundary checks failed on missing implementations. The iOS 27 regression test failed on the missing scene configuration. D1 detail behavior and R1 stream recovery belong to later milestones.
- Local Go 1.22 binaries failed macOS loader validation. Used Go 1.26.12 via the Go toolchain mechanism. go test ./..., go vet ./... and go test -race ./... passed. Checked a running server with curl. The Demo response matched the fixture and Live returned 403.
- Used Node 24, npm 11 and [Expo Router setup](https://docs.expo.dev/router/installation/) with [Jest Expo](https://docs.expo.dev/develop/unit-testing/). Aligned React DOM, Reanimated and Worklets with SDK 57 after CocoaPods rejected a newer incompatible peer. Pinned expo-font to remove duplicate native versions. npm run typecheck, npm run boundaries, npm test, npx expo install --check and Expo Doctor passed locally. Seven Jest tests, two graph checks and 21 doctor checks. Exported both JS bundles with Expo. Remote CI has not run.
- The first native simulator build crashed on iOS 27.3 at UIApplicationEvaluateRuntimeIssueForNoSceneLifecycle. Followed [Expo's SDK 57 guidance](https://github.com/expo/expo/issues/46664) and verified the generated scene manifest and factory provider after prebuild. Xcode 27.3 device build failed because no development team was selected. No signing account was selected automatically, no provisioning changes and no upload.
- Android Gradle configuration requires platform 36, Build Tools 36.0.0 and NDK 27.1.12297006. The first assembleDebug attempt with automatic SDK downloads disabled failed on the absent NDK. An emulator system image alone cannot provide the native compiler.
- Rebuilt with expo-build-properties 57.0.24 and ios.enableSceneSupport. Xcode simulator build succeeded. Observed Markets with Demo, ATLS, KITE and unavailable prices on iPhone 18 Pro, iOS 27.3. Shut down the simulator and ran xcodebuild clean to reduce disk use.
- Verified Pixel 9 Pro reports API 36. Retried with a cold boot without snapshots after the initial emulator disconnect. Installed the SDK 57 Expo Go client locally, forwarded ports 8081 and 8787 using adb reverse and opened exp://127.0.0.1:8081. Observed both catalog rows and unavailable prices. This verifies the Android application path in Expo Go only. Native Android compilation remains unverified. Low local disk space precluded adding the missing NDK and a second native build tree.
- npm ci ran during setup. After final dependency pins, npm ci --dry-run checked lock consistency. git diff --check passed. Checked 146 internal references and scanned both exported bundles and source for common provider and private key markers. No matches. A signed build, full clean CI run, native tabs, storage and drawing probes remain open.

## 2026-12-18 · Local workflow

- Owner prompt summary — Apply the previous session's context-saving workflow before the deadline and retry after a workspace configuration error. Keep SDK 57. No change to product scope or milestone authorization.
- Portable setup — Start from AGENTS.md and docs/current-task.md in a fresh milestone thread. Prefer Luna for routine work, Terra for screens and Astra for architecture, stream reconciliation or performance. Select at thread creation. Tool selection is advisory. Removed invalid project MCP overrides and verified Codex CLI configuration loading. Keep machine preferences local.
- CHECK-1 (M1 tooling) — The runner test first failed on the absent script and npm reported the missing lint command. Added private per-check logs, scoped runs, [Expo ESLint](https://docs.expo.dev/guides/using-eslint/) and CI checks. Stub tests verify failure propagation, continued checks, log isolation and scope handling. Local ./scripts/check passed Go vet, Go race tests, typecheck, lint, boundaries, Jest and Expo compatibility. No native rebuild or remote CI run.
- Fresh thread prompt — “Read docs/current-task.md. Reply in Russian with one sentence identifying the next M1 action. Wait for the owner. Do not edit files, run checks or start M2.”
- Repeated npm ci and ./scripts/check mobile in a temporary copy without installed dependencies or native build trees. All five mobile checks passed. git diff --check passed.

## 2026-12-18 · M1 local verification

- Owner prompt summary — Continue the current milestone. Reviewed [M1 gates](implementation-plan.md) for S1, D1, R1 and R6 prerequisites. No M2 work.
- With disk space available, installed Android platform 36, Build Tools 36.0.0 and NDK 27.1.12297006. Gradle used CMake 3.22.1. From apps/mobile/android, ./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a passed with deprecation warnings. Installed app/build/outputs/apk/debug/app-debug.apk via adb install -r on Pixel 9 Pro API 36. Used the [README port forwards](../README.md), local Metro and adb shell am start -n com.example.sarwamini/.MainActivity.
- Selected Wait on an emulator System UI timeout. UI Automator confirmed Markets, Demo, ATLS and KITE with both prices unavailable. Force-stop and relaunch reproduced the screen without the dialog. No physical device test. The generated iOS project still has no selected development team. Carry signing to M7.
- ./scripts/check and sh scripts/check.test.sh passed. The loopback Demo read returned both symbols and the compiled Go process exited with status 0 on SIGINT. Remote CI remains unverified. Deferred optional tabs, drawing and storage probes for the Friday M2 window.

## M2 · 18 December · Synthetic S2/R2

Owner prompt translated as “Continue”, then “Yes” to M2. Codex defined the shared replay, wrote Go and Jest tests first (missing trade types, quote module and store), implemented ordinary trade ordering, a per-ID React store and Markets price rendering. Keep provider inputs outside fixtures. Compare event times before assigning revisions and versions within an epoch afterwards. The full local ./scripts/check passed including race and Jest. KITE received one notification for its initial value. This does not measure native commits or demonstrate live transport.

## M2 · Demo transport

Owner prompt translated as “Continue”. Codex added the v1 exchange fixture before transport tests. Confirmed HTTP 404 on upgrade and a missing mobile stream module before implementation. Reviewed [coder/websocket](https://pkg.go.dev/github.com/coder/websocket@v1.8.16) and pinned v1.8.16. Use a single writer, bounded reads and deadlines. Reject stale callbacks by socket identity and subscription ID. A fresh Demo connection restarts the synthetic clock. Full ./scripts/check passed including a real loopback Go WebSocket and separate Jest socket doubles for reconnect and Markets rendering. No private feed or device measurement in these checks.

## M2 · Private IEX and local device checks · 18 December

Owner prompt translated as “Continue until M3”, clarified as “Finish M2 and stop before M3”. Codex implemented the opt-in Go adapter, session calendar, bounded backfill and stream merge, private route and mobile source and closed-state handling. Tests first failed on missing eligibility and Live boundaries, missing mobile closed quote and missing buffer helpers. The first separate provider check exposed case-insensitive Go JSON matching of symbol and trade size. Decode S and s separately. Keep upstream credentials exclusively in the Go environment. Use [Alpaca trade messages](https://docs.alpaca.markets/us/docs/real-time-stock-pricing-data) and the [condition review](alpaca-check.md) only within the documented subset.

- Synthetic tests cover open and close boundaries, ordinary sale flags, duplicates, conflicts, overflow, corrections, session closure, missing prices and stale connections.
- On iPhone 18 Pro Simulator, SDK 57 debug, temporary post-commit layout effects counted three priced ATLS commits and one KITE commit including the initial snapshot. The two ATLS intervals were 1004 and 1001 ms. These are local replay intervals, not transport latency. Removed the temporary instrumentation.
- The separate private check authenticated and verified a two-symbol subscription with the market closed. Both historical reads yielded eligible prices. On the same simulator both showed Closed with times. Stopping Go marked both stale, restarting restored both without user interaction. Also verified Demo loss and recovery. Stopped the local processes. No new native build.
- Open-session on-device price change and timing remain unverified. No restricted payloads were saved as fixtures or included in the evidence.

Full local ./scripts/check and git diff --check passed after removing the probe. A separate uncached TestPrivateIEX run passed with the market closed and two eligible prices.

## M2 handoff · 18 December

Owner requested immediate M2 handoff and asked about Asian market hours and reviewer availability. Codex checked the plan and used the existing closed-market provision. M3 prerequisites are met. The open-session IEX observation remains pending. No feed switch or M3 implementation. A temporary read-only Go probe outside the repository subscribed to the derived overnight stream for the same pair. One trade and zero price changes in a 35-second window. Direct BOATS returned 409 (insufficient subscription). Removed the probe. Neither result counts as IEX proof. Keep labeled synthetic replay available independent of reviewer time zone. Full ./scripts/check and git diff --check passed.

## M3 Stock List

18 December 2026. The owner confirmed starting M3 after the closed-session M2 handoff and flagged Argent token costs. Portable prompt used for this work — Implement only the approved Markets list, test source isolation and quote updates first, inspect compact simulator captures with simctl and adb, and keep verbose logs outside Git.

- Codex expanded the v1 synthetic examples, Go subscriptions, basket and trend endpoint, source lifecycle, quote validation, Markets rows, filter routes, in-memory stars, tests and handoff notes. Initial contract and UI tests failed on the pair restriction, missing trends, source controls, changes and unknown ID acceptance.
- Local ./scripts/check passed Go vet and race tests, mobile typecheck, lint, import boundaries, 19 Jest tests and Expo dependency validation. Direct disabled Live catalog returned HTTP 403. A synthetic batch of 100 ATLS updates produced zero layout-effect commits in the other seven instruments’ quote consumers in Jest. This does not measure device throughput. Fake close, retained times, missing prices, canceled loads and retired sockets were checked separately.
- Existing iPhone 18 Pro and Pixel 9 Pro debug builds showed the eight Demo rows, changing ATLS, steady KITE, missing LUMA trend, stale timestamps after stopping Go and recovery after restart. Checked iOS accessibility-medium and Android 1.6 font scale, then restored both. Android star and filter interaction verified. Compared with v7 list hierarchy. Monograms replace artwork, source segments and stars use React Native controls, iOS system tabs appear lighter than the canvas, large text drops charts, and list times use UTC. Full screen-reader and narrow-device checks remain open.
- No credentials or provider traffic. The expanded private startup still performs sequential reads under a 12-second deadline with a 256-event buffer. Check this under load before relying on eight-symbol Live. No verified Live baseline or trends. M4 detail and M5 disk persistence were outside this authorization.

## M4 Stock Detail

18 December 2026. Owner prompt translated into English — Start M4. Codex began with D1 and S2. Portable test prompt — Open a stock by catalog ID from either filter, deliver another synthetic tick through the original connection, toggle the shared star and return. Reject unknown IDs without selecting a fallback stock.

The three router tests initially failed on missing detail and unavailable states. Codex added the route, quote header, validated change amount from the existing stream and shared favorite control. Local mobile checks passed. Tests use synthetic frames and a mocked socket. Chart, history, device layout, scroll position and Live remain unverified. The header uses UTC and React Native buttons pending device review.

Owner continuation prompt translated into English — Continue up to M5 and leave device review to me. Avoid automated device testing to conserve tokens. Codex implemented the [v1 history example](market-contract.md#m4-history-v1), Go handler, synthetic tapes, calendar aggregation, private provider adapter, React Native chart, range and mode controls, cursor, recovery and tests. Detail now shows Eastern time for both quote and chart. The design comparison used the [gallery](design/markets.pdf) labels and hierarchy only.

- Initial history requests returned 404. Session, client and provider tests exposed missing implementations. The cache test observed five reads instead of four. Added selection isolation, bounded reads and a per-handler private cache limited by catalog and range with a 15-second lifetime. The mobile view holds only the active selection and refreshes Live every minute and on epoch changes. The provider adapter caps pagination at four pages and rejects repeating tokens. No credentials or provider requests were used.
- Go fixtures exercise DST, an early close, a revised daily low and close, omitted intervals, page tokens and preservation of already split-adjusted precision. Jest covers a quote tick during failed history, recovery, retired responses, chart mode reuse, range switching, accessible actions, dragging across a gap, release and cancellation.
- Full ./scripts/check passed Go vet, race tests, mobile typecheck, lint, boundaries, 26 Jest tests and Expo dependency validation. Local Demo HTTP checks covered all eight symbols across three periods. Metro returned HTTP 200 for both development bundles. No device or simulator automation. No remote CI.
- Manual review remains open. Controls use React Native text buttons. The plot uses native views. Gesture arbitration, performance, safe areas, scroll restoration and screen readers need owner review. The sparse Demo tape ends on Dec 16 and uses a synthetic session calendar. Live history uses periodic reads, with no immediate pushed bar correction. Private feed entitlement, calendar alignment, latency, adjusted prices and provider revisions remain unverified. No M5 persistence.

## M4 owner review

18 December 2026. Portable prompt from the manual review — Follow approved v7 controls, keep both headers fixed, virtualize stock rows, lock scrolling during inspection, improve empty favorites and address chart switching and motion. Leave device testing to the owner.

Codex compared gallery pages 1 and 3, exported the eight marks from page 1 at 3x and updated the UI, navigation, native dependencies, asset checks and tests. Initial tests exposed missing virtualization, missing scroll locking and a repeat request on returning to Demo 1D. The revised chart keeps measurements across mode switches, caches up to three Demo periods per mounted symbol and uses native-driver animation with reduced motion support. Live availability follows the server catalog.

Full ./scripts/check passed, including 29 Jest tests. Jest uses the portable control implementation. A generic unsigned iOS simulator build succeeded. Inspecting Metro bundles with the actual router root caught fallback resolution. Matching the platform file extensions selected the iOS and Android implementations in their respective bundles. No device automation. Native appearance, gestures, screen readers and frame rate still require manual review. Android native compilation was not exercised in this revision.

## M4 chart review

18 December 2026. Owner screenshots showed layered picker backgrounds, sparse weekly marks, a green line next to a loss and abrupt chart replacement. Portable prompt — Use one native picker per control, match the gallery dimensions, animate a persistent chart and readout, use a gradient and keep sparse observations inspectable.

Codex removed the outer GlassView on segmented controls, sized the SwiftUI picker to the available space and matched the v7 targets of 120 × 52 and 218 × 52 at 402 points. The initial continuity test lost the plot while loading and geometry tests lacked interpolation. The revised chart uses [Expo SVG](https://docs.expo.dev/versions/latest/sdk/svg/) and [Reanimated animated props](https://docs.swmansion.com/react-native-reanimated/docs/core/useAnimatedProps/). Retain the displayed period until replacement data arrives. Animate positions and price ticks, keep timestamps on actual records and mark compressed gaps with a dashed line. The line follows Day change as requested. The earlier multi-period color rule was a proposal.

The unsigned iOS simulator build compiled the SVG dependency. Metro included the platform variants and gradient. The prior native client needs rebuilding. Manual review of animation smoothness, picker appearance and actual device performance remains open. Superseded by the [Skia chart](#m4-skia-chart) because SVG contradicted the [state and rendering plan](state-management.md).

## M4 Skia chart

18 December 2026. The owner rejected react-native-svg because [state management](state-management.md) assigns chart drawing to Skia. Codex removed the dependency and stopped before replacing the drawing, which left three Jest suites failing on the missing module. Claude Code completed the change. Portable prompt — Finish M4 by drawing both charts with React Native Skia and Reanimated, animate the chart and leave device review to the owner.

- The detail plot is one Skia canvas. Derived values build line, gradient area, dashed gaps and candle paths on the UI thread. Range changes morph from the frame on screen. Line and Candles cross-fade. The first render reveals from left to right. Reduced motion skips these transitions.
- The cursor guide, ring, line shading and candle band are canvas layers driven by shared values. The guide and readout glide between samples instead of jumping. The readout uses hysteresis before switching above or below the selection. Selection and accessible values stay in React state.
- List sparklines use a small Skia path per visible row. The bounded eight-row catalog keeps the canvas count small. Revisit with a shared canvas if the catalog grows.
- Jest replaces Skia with a draw-free mock in apps/mobile/jest.skia.js because the CanvasKit environment conflicts with the Expo preset. The boundary check requires Skia in both chart files and rejects react-native-svg.
- ./scripts/check mobile passed typecheck, lint, boundaries, 32 Jest tests and Expo dependency validation. CocoaPods replaced RNSVG with react-native-skia 2.6.2. pod install needed a UTF-8 locale on this machine. A generic unsigned iOS simulator Debug build succeeded. No device or simulator automation. Animation smoothness, frame rate, gesture feel and Android compilation need owner review.

## M4 period review

18 December 2026. Portable prompt from the owner review, translated — Make the change under the price follow the selected range. Explain the few chart points and increase them. Stop the back swipe while inspecting and remove the black gap on edge swipes. Show a live indicator while the market is open and move the Demo chart live. Make whole list rows tappable. Light up the gradient after the line draws.

- The few points came from hand-written Demo fixtures: 7 minutes for 1D, 9 buckets for 1W and 12 sessions for 1Y. The contract allows 390 bars and Live IEX returns full resolution. Claude Code replaced the fixtures with a seeded Brownian-bridge tape per instrument and session, pinned to the previous close, the seven trend closes and the noon replay price. The replay clock moved from the open to noon so 1D has a morning of bars. The v1 history and stream examples were regenerated or shifted to noon.
- Live movement applies to equities during regular hours, not only to crypto. After the scripted ATLS trades the Demo stream keeps trading once per second until the synthetic close. Detail folds each trade into the newest bar or opens the next minute. Small point-count changes morph by index, so the line keeps its shape while the newest point grows.
- Detail owns the range as the [architecture](architecture.md) states. 1D shows Today against the previous close, 1W and 1Y compare the latest price with the first open of the shown series. The line color follows that sign. This supersedes the Day change rule from the chart review.
- The native back gesture is disabled while a finger rests on the plot. The navigation theme and the iOS root view use the canvas color instead of near-black. expo-system-ui was added through npx expo install for the root background. Rows open detail across their full height except the star.
- Tests written first failed as intended: header label missing, 7/9/12 bars below the new minimum, the stream stopping after the replay, missing tick merging and index pairing on append. ./scripts/check passed Go vet, race tests, typecheck, lint, boundaries, 36 Jest tests and Expo validation. No device automation. The visual result, the back-swipe block on iOS 26 and the root background need owner review.

## M4 status and performance review

18 December 2026. Owner screenshots showed the Markets rows without ticker and name and the star over the trend. Portable prompt, translated — Move the market status into the detail header, make the Markets status less prominent, investigate chart lag on mode switches, animate color changes and assess a zoomable, scrollable chart.

- Root cause of the row regression: Link asChild dropped the Pressable function style, so the row lost flex. Rows now navigate with the router from a Pressable. Jest checks text, not layout, so it missed this.
- Detail shows the session with a live pulse, the source and the last trade time as the navigation title. Markets shows a compact secondary status line instead of a filled strip.
- Performance changes without device profiling: the morph starts on the UI thread instead of a synchronous read of the animated frame, each frame builds only the visible mode's paths, live trades morph in 220 ms, the chart reports only the baseline to the screen and the header options are memoized. Frame rate remains unmeasured.
- Gain and Loss cross-fade in 360 ms on the line, endpoint, dashed gaps and gradient.
- Zoom and horizontal scrolling were assessed, not built. See the [current task](current-task.md).
- ./scripts/check passed. No device automation.

## M4 architecture and list motion review

18 December 2026. Portable prompt, translated — Remove the dimming on row press and use a subtle scale instead. The sparkline does not match real data. Split large mobile files into reusable components with styles in separate files, follow the agreed Zustand and TanStack Query approach, and animate the switch between All Stocks and Watchlist: saved rows glide to the top, the rest fade out, and rows off screen fade in.

- Owner chose one Markets screen with a floating bottom switch over the system tab bar ([DEC-029](decision-register.md)). `/watchlist` redirects to `/?filter=watchlist`.
- Sparkline root cause: it drew the final seven minutes of the previous session and was colored by that slope, while the row printed today's change. It now draws today's 1D series from the shared query cache, folds live trades and follows the printed change.
- Mobile restructured by FSD slices with component folders and `.styles.ts` files: `shared/{api,config,lib,ui}`, `entities/{instrument,quote,watchlist,history}`, `features/{favorite,market-filter}`, `widgets/{stock-list,history}`, `pages/{markets,detail}`. State moved to Zustand and history to TanStack Query ([DEC-028](decision-register.md)).
- Rows use Reanimated layout animations: `LinearTransition` for rows in both lists, fade out and fade in otherwise. Off-screen saved rows get a new key so they remount and fade in. Press feedback scales to 0.97 on the UI thread.
- Tests: added `sparkline.test.tsx` and `filter-motion.test.ts`. Removed `trends.test.tsx` with the client trends reader. Harness changes: a shared setup resets stores and the query cache, components rendered without Bootstrap get a query provider, routes follow the single screen, and the weekly-gap test now waits for the weekly series instead of relying on microtask timing. Assertions are unchanged.
- ./scripts/check mobile passed. Animations, glass switch and frame rate are not verified on a device.

## M4 chart cursor performance review

18 December 2026. Portable prompt, translated — Performance got worse than before, most visibly while moving the cursor over the chart, even in the simulator on a Mac. Fix it.

Causes found by reading the per-trade and per-move paths; nothing was profiled:
- Regression from the previous review: the sparkline and the chart each wrote every trade into the history cache. TanStack Query deep-compared hundreds of bars on each write and returned a new series, so the chart rebuilt its layout and restarted its 220 ms morph twice per trade.
- Regression: Markets stayed mounted under Stock Detail and re-rendered eight rows and sparklines on every trade, competing with the JS cursor handler.
- Earlier behavior: each move started a 150 ms glide, so the guide trailed the finger, and the nearest bar was a linear scan.

Fixes: `bootstrap/history-tail.ts` is now the only writer of trades into cached history, readers never write. Structural sharing is off for history. `useHistory` reads only data, error and refetch. Root stack screens freeze on blur. During a drag the guide snaps from the touch event and the nearest bar uses bisection; accessibility steps still glide. Added `history-tail.test.ts`. ./scripts/check mobile passed. Frame rate was not measured; verify on the simulator and a device.

## M4 live chart time and back swipe review

18 December 2026. Portable prompt, translated — The tail moves when the price changes but the chart never shifts, as if frozen in one moment. Pressing on the left side of the chart still triggers the back gesture.

- Bug: every Demo connection restarts the synthetic clock at noon with a new epoch, while Demo history was cached without the epoch. After a reconnect, trades fell before the extended last bar and were ignored. History keys now include the stream epoch for both sources.
- Display: one trade per synthetic second opens a new minute bar once a real minute, and the fitted 1D layout spread every bar across the width, so new bars barely moved anything. Owner chose a fixed session axis ([DEC-030](decision-register.md)). 1D candles merge into five-minute candles so they stay readable.
- Back swipe: react-native-screens enables the iOS 26 full-screen pop gesture by default. Disabling the gesture from the chart's touch handler arrives after the native recognizer begins. Stock Detail now sets `fullScreenGestureEnabled: false`, keeping the edge swipe.
- Tests first: session axis and bucketing in `geometry.test.tsx` failed before the change; epoch isolation added to `history-tail.test.ts`. ./scripts/check mobile passed. Gestures and motion not verified on a device.

## M4 readout and gradient trial

19 December 2026. Portable prompt, translated — Remove the chart gradient for now, as a trial. Pin the cursor readout at the top so it does not jump around while inspecting.

- Trial, not a decision: `SHOW_AREA = false` in `widgets/history/drawing.tsx` hides the gradient fill. Set it to true to restore.
- The readout no longer follows the finger. It replaces the date in a fixed 40-point strip above the plot: time on the first line, price or OHLC on the second. The plot keeps its size and position whether or not the user inspects it.
- ./scripts/check mobile passed. Appearance not verified on a device.

## M4 Demo catalog, search and icons

19 December 2026. Portable prompt, translated — Add more Demo stocks and search. Add SF Symbols to the All Stocks and Watchlist switch, and replace the Stock Detail icons.

- Owner chose 24 Demo stocks and new icons for the Line and Candles picker only ([DEC-031](decision-register.md)).
- Server: 16 fictional instruments in `server/internal/demo/catalog.go`; history is derived as before. The Demo contracts were regenerated from the server's own snapshot, and the first eight quotes were checked unchanged. The client symbol allowlist was extended.
- Search lives in `features/stock-search`. Matching is a symbol prefix or a name substring. Tests first: `search.test.ts` and the Markets search test failed before the change.
- A native segmented picker shows an icon or a label per segment, not both. The bottom switch on iOS is a row of two SwiftUI buttons: glass prominent when selected, borderless otherwise.
- The list is virtualized, so two Markets tests now count the first 10 rendered rows and move LUMA into that window. Assertions are unchanged.
- ./scripts/check mobile and ./scripts/check server passed. Icons, glass buttons and the search field not verified on a device.

## M4 bottom dock and keyboard

19 December 2026. Portable prompt, translated — Move search to a bottom-right button and replace the All Stocks / Watchlist switch with a toggle button in the bottom-left corner. Search opens at the bottom, not the top. Handle the on-screen keyboard well with the best current library (react-native-keyboard-controller).

- Owner also asked why Demo is synthetic when an Alpaca Paper account exists. Answered from [ADR 004](architecture.md): Paper already backs Live with real IEX data. Demo stays synthetic for shared review without credentials or display rights, for deterministic CI and for a moving market outside trading hours. No change.
- Added react-native-keyboard-controller 1.21.9 and expo-symbols 57.0.3 with npx expo install. KeyboardProvider wraps the root layout; KeyboardStickyView moves the dock with the keyboard. Tests use the library's Jest mock.
- New pieces: `shared/ui/glass-button`, `features/market-filter` WatchlistToggle, the bottom `SearchField`, and `widgets/stock-list` ListDock. FilterSwitch and the icon segments were removed.
- Tests first: the filter, detail and search tests were rewritten for the toggle switch and the collapsed search button and failed before the change. ./scripts/check mobile passed.
- Native modules changed: the dev build must be rebuilt. Keyboard motion, glass and symbols not verified on a device.
- Owner feedback: the dock buttons were React Native pressables on a glass view, not native Liquid Glass buttons. iOS now renders SwiftUI `Button` with `buttonStyle(.glass)` and a circle shape through @expo/ui, so the OS supplies press feedback and lensing. The search capsule stays a native glass view around a React Native text input, which keyboard-controller tracks. ./scripts/check mobile passed. Not verified on a device.

## M4 native toolbars and list performance

19 December 2026. Portable prompt, translated — In search mode the left button shifts, and the row stars shift or vanish. Search and the Watchlist switch lag. The chart first looks stretched when Stock Detail opens. Make the main screen buttons flow into the detail controls with the native Liquid Glass mechanism instead of inventing one.

- Shifts: every row star and dock button was a SwiftUI host, and SwiftUI moves hosted content out of the keyboard's way. Row stars are now expo-symbols image views; remaining hosts ignore the keyboard safe area.
- Lag: two dozen SwiftUI hosts in a scrolling list, plus layout animations for every row on every keystroke. Search results now swap without row animation and follow the query through useDeferredValue. The list keeps about three screens mounted. Filter-change motion is unchanged.
- Stretch: the chart morphed between its old and new size while the pushed screen settled. A size change now applies at once; data and mode changes still animate.
- Morph: iOS moves the controls into expo-router Stack.Toolbar. Markets: star left, Stack.Toolbar.SearchBarSlot right with Stack.SearchBar (integratedButton). Stock Detail: Line/Candles left, range right. The Markets title becomes a native large title with Demo/Live in the header. Android keeps ListDock and react-native-keyboard-controller.
- Assumption to verify on device: UIKit's toolbar transition morphs these items on push and pop; expo-router marks Stack.Toolbar experimental.
- ./scripts/check mobile passed. Tests cover the Android and fallback paths; the native bars, keyboard, morph and performance were not verified on a device.

- Device review (owner screenshots): the Stock Detail toolbar items were offset and the range control was clipped, and the chart ran under the toolbar. A toolbar item takes its size from the React Native view's frame, so each control now sits in an explicitly sized view. The iOS 26 floating toolbar does not add to the safe area React Native reports, so Markets and Stock Detail add TOOLBAR_CLEARANCE above the home indicator. ./scripts/check mobile passed. Not re-verified on a device.
- Second device review: the list was cut at the top while idle and searching, the title and Demo/Live sat on two rows, Demo/Live flickered on return, the detail toolbar first showed a double background, every control animated on each selection, and the chart still lagged on open.
  - Toolbar and header controls are now system bar buttons with `selected` (Line/Candles, 1D/1W/1Y, Demo/Live). A selection updates one item in place instead of rebuilding a toolbar that held SwiftUI hosts. Live, when unavailable, explains itself in an alert.
  - Markets uses a transparent header with the title as a left bar item and the source on the right. The list is the screen's scroll view with automatic insets, so rows pass under the glass header; the session strip rides at the list top on iOS. Search keeps the navigation bar and does not dim the list.
  - Stock Detail mounts the chart after the push transition ends, with a same-size placeholder.
  - ./scripts/check mobile passed. Not verified on a device.
- Third device review: owner asked for pull to refresh, a stronger header blur and the market session next to the title, and reported a freeze while switching ranges, blue-filled controls and separate buttons instead of toggles.
  - Text bar buttons render as separate glass buttons with a filled selected state, not a segmented toggle. Line/Candles, the range and Demo/Live are native segmented pickers again, each in an explicitly sized toolbar view with the shared toolbar background hidden. Toolbar and header elements are memoized so a selection does not rebuild the native items.
  - The Markets header uses `systemThickMaterialDark` with the top scroll edge effect hidden. The title and a compact session line share the left header item.
  - Pull to refresh (R1): the market store bumps a generation; the session re-reads the catalog and reconnects for a fresh snapshot, keeping the rows on screen. Test written first in `markets.test.tsx`.
  - The range-switch freeze was not reproduced here. The text bar buttons it happened with are gone; recheck on the device.
  - ./scripts/check mobile passed. Not verified on a device.
  - Simulator reproduction (iPhone 18 Pro, iOS 27.3, debug bundle), with the owner's approval: rapid range and mode switching, candles on 1Y, and back-and-reopen did not freeze with either the segmented toolbar or the earlier text bar buttons. The JS runtime stayed responsive and the log showed no errors. The device freeze remains unexplained.
- Fourth review: the Markets header read as a solid band, the source toggle flickered on return from Stock Detail, and a short Watchlist stayed scrolled past its rows.
  - The title row with the market session and the Demo/Live toggle is screen content over a transparent, empty system header. As header bar items (expo-router `Stack.Toolbar.View`), UIKit re-created the SwiftUI toggle on every pop, which flickered. A canvas-colored gradient fades rows out under the title instead of a thick material.
  - The segmented control's SwiftUI host ignores every safe area; under the navigation bar it otherwise pushed the picker down.
  - W1: when the list content no longer reaches the current offset, it scrolls back to the top (or its end). The top under the automatic inset is negative; it is read from the first drag, and `scrollToOverflowEnabled` stops React Native clamping it to the plain inset. Test written first in `filters.test.tsx`.
  - Verified in the iPhone 18 Pro simulator with the owner's approval: header over scrolled rows, return from Stock Detail, and a one-row Watchlist after scrolling. ./scripts/check mobile passed.
- Fifth review: a one-row Watchlist still scrolled, switching back to All Stocks dropped frames, the header shade veiled the first row at rest, and the detail chart appeared late.
  - Under native bars the content no longer grows to the screen height: with the automatic insets around it, a short list scrolled by their sum. The empty Watchlist sits lower instead.
  - The header shade's opacity follows the scroll on the UI thread (`useAnimatedScrollHandler`) from the resting offset, so it shows only once rows pass under the title.
  - The list renders one screen above and below (`windowSize` 3, was 7). Switching to All Stocks mounted all 24 rows, each with a Skia sparkline and a fade-in, in one commit. Not profiled; recheck on the device.
  - The iOS 26 push reports its end after about 600 ms (measured in the simulator), then the reveal took 700 ms. The chart now mounts 350 ms into the push and reveals over 400 ms.
  - ./scripts/check mobile passed; checked in the simulator with the owner's approval.
- Sixth review: pure black background, rows jumped on pull to refresh, skeletons wanted but barely visible, and a compact chart readout that follows the cursor.
  - The canvas token and the native root background are now #000000; the Pen file keeps #0C1018.
  - Pull to refresh used to close the socket through the normal disposer, which marked every price "· Stale" for a moment, and the sparklines dropped to empty when the new connection brought a new epoch. A refresh now hands over without marking prices stale, and sparklines keep the previous line until the next one loads (stream test R1).
  - Skeletons are one shared `Skeleton`: a white shape at 5–9% opacity that breathes slowly on one clock for the whole screen, with no shimmer. They hold the mark image, the price (until a quote arrives or six seconds pass, then "Unavailable"), the sparkline (a flat hairline) and the chart frame (date line, gridlines, time labels).
  - The inspection readout is one line on the Line chart and a two-row table on Candles. Its centre follows the guide line on the UI thread, it sits on the line's top end and slides inward near either edge.
  - ./scripts/check mobile passed. Checked in the simulator with the owner's approval; the readout was driven through the chart's accessibility actions because the simulator tool cannot hold a touch during a screenshot.
- Seventh review: more room on Stock Detail, no date line above the chart, and a slow switch from an empty Watchlist back to All Stocks.
  - Detail content gaps grew from 12 to 28 points with 20 points under the header; the price label, price and change stay tight as one block. The strip above the chart is now empty at rest (the header already shows the session) and only hosts the readout and "Partial history".
  - Profiled the switch with the Argent React profiler (Hermes sampling plus React commits, dev build, simulator). Before: the first commit mounted 12 rows in 137 ms, and every row then waited 150 ms before a 240 ms fade, while the empty placeholder vanished at once, so the screen stayed blank. Rows below the fold followed in four batches over about 600 ms. After: rows joining an empty list fade in at once and the placeholder fades out over them. The first commit measured 125 ms, within run-to-run noise; the gain is the removed delay and blank frame, which commit timing does not capture. Native Instruments capture failed to attach in this run.
- Eighth review: a white flash in the search field when it opens, a larger Markets title and more room above the list, and a question on morphing the Markets toolbar into the detail controls (answered, not built).
  - A simulator screen recording, read frame by frame, showed the search field's glass materialising light over the list for a few frames before the dark keyboard arrived beneath it; in another run the keyboard rose first and there was no flash. It is the system field (UISearchController in the toolbar), not app code. A dark `barTintColor` removed the flash but painted a rectangle inside the glass capsule and left a light edge by the magnifier, so it was reverted. To recheck on a device.
  - The Markets title is 32 points (was 24), the title row 68 points, and the list starts 16 points below it.
  - ./scripts/check mobile passed; checked in the simulator.
- Ninth review: Argent updated from 0.14.0 to 0.39.0 at the owner's request. App icon and splash proposals drawn in docs/design/markets.pen on a new page, "Brand • Icon & Splash": four icon directions (rising line, three candles, inspect cursor, line on accent) checked at 60, 40 and 29 points on dark and light wallpapers, and two splash options (mark only, icon tile) on the black canvas. Proposals only; nothing is wired into app.json until the owner picks one.
  - The owner drew the icon in Icon Composer (four dots in a zigzag). Copied to apps/mobile/assets/sarwa.icon and wired to `ios.icon`; Android adaptive foreground, the root fallback icon and the splash mark are rendered from the same SVG. Added `expo-splash-screen` (black background, mark 120 points wide). `expo config --type prebuild` resolves; ./scripts/check mobile passed. Not yet built or seen on a device.

## M5 persistent Watchlist

20 December 2026. Owner prompt translated into English — Read docs/current-task.md and start M5. Claude Code began from the [M5 plan](implementation-plan.md#m5--persistent-watchlist) and ADR 005. Portable test prompt — Persist a versioned list of validated instrument IDs; hydrate synchronously before any write; treat unreadable, non-JSON, wrong-version or wrong-shape values as empty without overwriting them; commit a change to state only after the write succeeds; keep Demo and Live IDs in one set filtered by each catalog.

- Contract: [v1 example](../contracts/v1/watchlist.example.json), key `watchlist` in a dedicated MMKV instance. IDs match a lowercase slug of at most 64 characters; invalid and repeated IDs are dropped on read. No quotes, names or feed data are stored.
- Tests first: 14 cases in `apps/mobile/__tests__/watchlist.test.tsx` covering hydration of the example, restart, removing the last entry, four malformed values, unreadable storage, invalid and duplicate IDs, a failed write, an invalid toggle, Demo and Live coexistence, a star press that does not navigate and the failure alert. They failed on the missing store factory before implementation.
- Implementation: `createWatchlistStore(storage)` in `entities/watchlist` with a two-method storage interface, `watchlistStorage` in `shared/lib`, and `useWatchlistFailureAlert` in `features/favorite` mounted by Bootstrap. Stars still call the one shared toggle.
- Jest: MMKV's entry point loads the Nitro native module even under Jest, so the setup maps `react-native-mmkv` to its bundled in-memory `createMockMMKV` and clears it after each test. `nitro-core` is added to the Jest transform allow-list.
- Checks: ./scripts/check mobile passed typecheck, lint, boundaries, Jest and Expo dependency validation. Server suites were not rerun; no server code changed. No device or simulator run, per the owner's manual-review instruction.
- Device verification, same day. Owner prompt translated into English — Test your changes on Android and iOS yourself. This replaces the earlier manual-only instruction for M5. Claude Code rebuilt both debug dev builds (CocoaPods needed a UTF-8 locale: `LANG=en_US.UTF-8`) and drove them with Argent against the local Demo server: iPhone 18 Pro simulator on iOS 27.3 and Pixel 9 Pro emulator on API 36. On both platforms: starring ATLS in the list did not navigate; starring KITE in Stock Detail; terminating and relaunching kept both stars; the Watchlist filter showed exactly ATLS and KITE; removing KITE in detail and ATLS in the list showed the empty state; a further relaunch showed every stock unstarred. JS logs showed only two Skia path deprecation warnings that predate M5.
- One Android cold start logged a React error, "Can't perform a React state update on a component that hasn't mounted yet", without a stack. It did not recur in four further cold starts and is not attributed to M5; the Watchlist code sets no React state. Watch for it in M6.
- Follow-up, same day. Owner prompt translated into English — Record what surfaced, fix what relates to M5, then commit. The only M5 gap was the untested launch-time read alert. `useWatchlistFailureAlert` now takes the store as an optional parameter, and a fifteenth test covers one alert at launch and none after the next change. Temporarily disabling the read branch made the test fail. The CocoaPods locale note went into the README. The Skia deprecation warnings and the Android pre-mount state update are not M5 defects. They are recorded for M6.
- Limitations: release builds, a physical device, the failure alerts on a device and the subscription-count check were not exercised. Failure behavior: a failed write keeps the last durable set and alerts on each failure; an unreadable value starts empty, alerts once per launch and is replaced by the next change.

## M6 reliability and performance verification

20 December 2026. Owner prompt translated into English — Start M6 (after accepting the M5 handoff). Claude Code followed the [M6 plan](implementation-plan.md#m6--reliability-and-performance-verification) and the [quality gates](delivery.md#quality-gates). Portable test prompt — For each M6 failure mode, write a test against the real handler or client controller first, keep it as a regression test when it already passes, and change code only for a test that fails for the intended reason.

- Server tests that failed first and drove changes: `TestM6StreamConnectionCap` (a seventeenth concurrent stream was accepted) and `TestM6InvalidFrames` / `TestM6LiveRejectionBudget` (six rejected subscriptions were each answered). Changes in `server/internal/api`: at most `MaxStreams` = 16 concurrent stream sockets, refused before the upgrade with 503 `stream_capacity` and `Retry-After: 1`; after `MaxRejected` = 4 answered invalid subscriptions on one socket, Demo and Live close it with policy violation (1008).
- Server tests that passed on the existing code and stay as regression tests: the production `serve()` keeps a Demo stream open for seven seconds past its 5-second WriteTimeout without restarting the replay (the hijacked connection does not keep the deadline); shutdown with an open stream returns within the deadline and the address can be bound again; a malformed JSON frame closes the socket; a foreign browser Origin gets 403; twenty subscribe-receive-drop cycles, half without a close frame, return goroutines to the baseline.
- Client tests that passed on the existing code: two interruptions in a row keep prices stale, double the backoff (500 ms, then 1 s with jitter fixed), open one socket at a time and restore one set from the next snapshot; stopping the session during backoff opens no further socket.
- Defect found on the device: on Android the Line/Candles control in Stock Detail did nothing. The page always passed its own `mode` to the chart, while the in-content control changed the chart's private state. The D1/D2 detail test now presses Candles on Android and failed with "Unable to find an element with accessibility label: Candles chart". The page now passes `selectMode` alongside `mode`, as it already did for the period. iOS uses the toolbar and was not affected.
- Skia carry-over: the Jest Skia mock now models immutable paths, so the chart and sparkline tests failed with "line.moveTo is not a function" (8 tests). `widgets/history/drawing.tsx` and `sparkline-path.ts` now build paths with `Skia.PathBuilder.Make()` and `build()`. On the Android emulator the old code logged three Skia deprecation warnings (moveTo, lineTo, close) in an A/B run; the new code logged none. Line, candles and sparklines render on the API 36 emulator and the iOS 27.3 simulator.
- Android pre-mount state update: not reproduced in ten scripted cold starts on the API 36 emulator with logcat filtered for React Native JS output, and none in the later debugger session. No code changed for it.
- Checks: `./scripts/check` passed vet, race, typecheck, lint, boundaries, Jest (65 tests before the Candles assertion, all passing after) and Expo dependency validation. The new server tests passed five consecutive runs under `-race`.
- Security review of the server: listener restricted to loopback; credentials server-side only; logs contain fixed messages and the listen address, never request data or credentials; upstream errors are mapped to generic errors; request bodies are bounded (4096-byte stream frames, 8192-byte headers, 2 MiB upstream reads); history and trends accept allowlisted IDs only; streams are now capped. TLS is not configured because the server binds to loopback only; any non-local deployment needs TLS termination first. No HTTP rate limit beyond the caps above.
- Not done in this pass: the [benchmark protocol](delivery.md#reproducible-benchmark-protocol) (it needs a configurable burst replay that does not exist yet), release-build profiling of frame times, memory and unrelated row commits (S2), narrow-screen and accessibility sweeps, a physical device and the server subscription count while starring. The marketd process already running locally predates these server changes and must be restarted to pick them up.

- Follow-up, same day. Owner prompt translated into English — Run profiling and performance tests only after all plan stages are done, to test everything at once and save tokens; record exactly what must be profiled and tested, then return to it at the end. Recorded as DEC-035 with the [final pass checklist](delivery.md#final-performance-and-device-pass). No code or measurements in this step.

## M7 hosted Demo server

20 December 2026. Owner prompt translated into English — Continue. Claude Code proposed M7 and asked how a TestFlight build should reach data, since the server listens on loopback only. The owner chose a hosted Demo server over local-only work and an embedded generator. Recorded as DEC-036.

- Server, test first: `TestListenConfig` failed to build (`undefined: listenConfig`). `cmd/marketd` now resolves the address through `listenConfig`: loopback by default as before; `MARKET_PUBLIC_DEMO=1` accepts any IP from `MARKET_ADDR` or `PORT` and refuses `MARKET_PRIVATE_IEX=1`. The existing loopback test is unchanged.
- Client, test first: `__tests__/endpoints.test.ts` failed (9 tests, no `endpointsFor`). `shared/config/endpoints.ts` reads `EXPO_PUBLIC_MARKET_ORIGIN`, derives `https`/`wss` URLs, allows plain HTTP only on loopback and rejects paths, credentials and queries. Without the variable the app still uses `127.0.0.1:8787`.
- Container: `server/Dockerfile` and `.dockerignore`. Docker is not installed on this machine, so the image was not built; the binary was built and run in public mode on loopback: Demo 200, Live 403, and the credentials combination exited with status 1. Binding a LAN address was not tried.
- Host comparison, same day. Owner prompt — Compare hosts first. Claude Code read the official pricing pages of Fly.io, Render and Cloudflare Containers through a fetch subagent and recorded the [comparison](delivery.md#hosted-demo-server) with Fly.io as the proposal. Third-party price summaries disagreed and were not used.
- Existing VPS, same day. Owner prompt translated — Check the existing VPS, another process runs there and memory may be short. The saved host key in `known_hosts` differed from the server's; the server's key matched the owner's July entry in `known_hosts.old` and the separate known-hosts file of the earlier deploy, so the owner approved replacing the stale entry. Access used the dedicated deploy key created in that earlier deploy. Only read-only commands ran (memory, disk, processes, listening ports, Caddy config). Deploy files were prepared in `server/deploy/`; nothing was installed.
- Deploy, same day. Owner prompt — Deploy it. `install-vps.sh` built a linux/amd64 binary, created the `marketd` system user and enabled the unit; Demo answered 200 on loopback. The Caddy block validated, but `systemctl reload caddy` failed (`admin off`), so Caddy was restarted, with about a second of downtime for the other site, which was not in the approval text and is reported to the owner. Let's Encrypt issued the certificate on first start. External checks are recorded in [delivery](delivery.md#hosted-demo-server). A first stream probe with one instrument got `invalid_subscription`: the server accepts only the full catalog set, as the app sends.
- EAS setup, same day. The owner linked the project with `eas init`; Claude Code added `eas.json` (remote versions, hosted origin in `preview` and `production`). The owner's first `eas build` warned about Expo Go. eas-cli 28.5 shows that warning for a managed project without `expo-dev-client`; the owner asked to drop Expo Go, so `expo-dev-client` ~57.0.22 was installed with `expo install`, the eas-cli detection function now returns false, and `./scripts/check mobile` passes. README no longer offers Expo Go. The native development build was not rebuilt in this step.
- Not done: the TestFlight build and upload. Each needs the owner's approval.
- Hosted memory fix, same day. The first iPhone run showed "Demo catalog unavailable": marketd was pinned at its 96 MB cgroup cap because every History request rebuilt a year of minute samples (544 MB peak locally for 24 concurrent 1D requests). Test first: `TestDemoHistoryMemory` failed on the old code. `internal/demo/history.go` now caches each instrument and period and folds only the shown days; the unit adds `GOMEMLIMIT=64MiB`. The cold threshold is 16 MB because 1Y allocates about 8 MB under `-race`; the old code allocated 32 MB. Redeployed as a fix to the approved deployment; load results are in [delivery](delivery.md#hosted-demo-server).

## Final pass · first device run · 20 December

Owner prompt translated into English — Run profiling and performance testing on the real device against the real cloud server. The owner chose Release plus Debug builds and normal load only. Claude Code built with Xcode for the physical iPhone 16e (development signing on the owner's team), installed with `devicectl`, drove it with Argent (XCUITest) and recorded with Argent's Instruments wrapper and React profiler. Portable prompt — Profile one scripted scenario on a release build, fix only what the trace attributes to app code, rerun the same scenario and compare; confirm any hang outside the profiler before treating it as real.

- Owner prompt — Fix it (after the first trace). The trace's top costs were Reanimated commits and ScrollView clipping. The five animated `TextInput` axis labels in `widgets/history/drawing.tsx` were moved into the Skia canvas as `Text`. Test first: the new history test failed with five `TextInput` elements found. The Jest Skia mock gained `Text` and `matchFont`.
- Owner prompt translated — Remove the pulsing thing entirely and continue profiling. `LiveDot` is now a steady dot. Test first: `live-dot.test.tsx` failed with two views (halo and dot). README wording updated.
- Correction: the first trace's 2.4 s hang was initially attributed to the `TextInput` labels. Later traces showed identical 2.4 s hangs in other places and in a recording with no input, with no samples on any app thread during them; a screen recording without Instruments showed no freeze. The hangs are recorded as a profiler artifact; the label fix stands on its CPU evidence.
- S2 used a Debug build with Metro on the LAN (the dev launcher needed the local-network permission, granted on the device). Reliability used a controlled stop of the hosted marketd for about 50 s; only that service was touched.
- Results and gaps: [first device results](delivery.md#first-device-results--20-december--iphone-16e).
- Checks: `./scripts/check mobile` passed after each fix (typecheck, lint, boundaries, Jest, Expo). Server suites were not rerun; no server code changed in this step.
- Continuation, same day. Owner prompt translated into English — Continue the final device check. Two more interruptions of the hosted marketd, a server-side socket count with `ss`, D2 range switching and the accessibility tree were checked on the iPhone. Frame-time and memory instruments failed on iOS 27.2.1 (Logging provider errors, then a ktrace resource shortage after a stuck recording was killed); results and gaps are in [first device results](delivery.md#first-device-results--20-december--iphone-16e). No code changed.
- After the owner restarted the iPhone, owner prompt translated into English — Restarted, continue. Activity Monitor samples after a fresh launch, after 20 and 40 detail cycles and over five minutes of streaming, and an Animation Hitches recording of Markets scrolling, were taken with `xctrace` and parsed with throwaway scripts outside Git. The hitch tool flagged main-thread delays; a time-profile split showed they came from the UI-test driver's accessibility snapshots, so they are reported as tool overhead, not app work. No code changed.
- Owner prompt translated into English — Commit and continue. Five dropped frames need explaining; scrolling must be smooth regardless. Each hitch was split into commit, render and GPU time from the hitch tables, then single parts of the screen were switched off in throwaway edits on the Debug build and re-recorded on the iPhone. No part changed render time beyond run-to-run spread; a restart with free storage did, and two Release runs then showed no scrolling hitches. Lesson for agents: do not hard-kill `xctrace record` while it saves; a 25 s device trace can take over a minute to transfer, and killing it left the device unable to start ktrace until a restart. No code changed.
- Owner prompt translated into English — "Let's continue with what is left." Claude Code (Opus 5.5) repeated the README checks from a fresh clone, recorded Stock Detail frames and a cold start outside market hours on the iPhone 16e, built and walked through the Android release on the emulator, and wrote the reviewer walkthrough and known limitations in the README. The chart traces showed that the large hitches followed the test driver's accessibility snapshots, so clean frame numbers need the owner to drive the phone. Two lessons: macOS `strings` read the APK bundle from a pipe incompletely and suggested a missing origin (a byte search proved it present), and the emulator's "Demo catalog unavailable" came from its DNS, not the app. No app code changed.
- Owner prompt translated into English — "Add haptic feedback everywhere: charts, stars, chart mode switches. Find how far the app size can go down, close to native if possible; a physical Android phone is available. Remove the loader text over the chart. Show the app with real stocks: icons, real data, smoothness. Sort out Watchlist save errors." Claude Code wrote failing tests first, added haptics, removed the loader text, measured and shrank the Android build, checked the shrunk APK on the emulator and both Watchlist failure alerts on the simulator through the debugger.
- Owner prompts translated into English — "Make chart ticks denser; slow drags need more ticks, fast ones fewer. Add haptics to opening and cancelling search. Then prepare for the employer presentation." The owner chose a clean README and docs, a demo video, TestFlight plus an APK, and a Live check on Monday. Claude Code made ticks follow finger speed and added search haptics test-first, then rewrote the README for reviewers from the recorded evidence and shortened the current task.
- Owner prompt translated into English, with an iPhone screenshot of a reconnect — "This looks terrible. Why do we add Stale and some text to every item while data updates?" Claude Code changed the tests first (stale named once in the header, rows dimmed with an accessible "stale", no per-row time), implemented it, removed the unused trade-time component, and added Retry to the catalog error after a fresh simulator showed the error text under the iOS title. It recorded a 67-second demo video on the simulator against the hosted Demo.
- Owner prompt translated into English — "The video was only meant for the README, first thing, to show the demo: a GIF at the top, then screenshots." Claude Code cut a 2× GIF (1.7 MB) and five screenshots from the recording with ffmpeg into `docs/media/`.
- Owner prompt translated into English — "Prepare Appetize as a fallback." Claude Code checked the Appetize docs through a web-fetch agent, zipped the universal Release simulator build, verified it on a fresh simulator and documented the owner-run upload. Nothing was uploaded.
- Owner prompt translated into English, with an Appetize screenshot — "Push everything to the remote, draft an email with TestFlight, Appetize, the APK and GitHub; also, this is how the app looks on Appetize." Claude Code traced the overlap to the iOS 26 toolbar search on older iOS, wrote a failing version-gate test, gated native bars on iOS 26 (DEC-042) and checked the fallback path in a temporary simulator build with the gate forced off.
- Owner prompt translated into English — "Add the APK to GitHub releases, and next to the Appetize link say this route may not be the best: it lags and looks different. Reply to the original email, shorter; do not send until the TestFlight link exists." Claude Code created release `v0.1.0-review` with the arm64 APK and labelled Appetize as a fallback.
- Owner prompt translated into English — "Skip VoiceOver for now. Run the rest." Claude Code (Opus 5.5) wrote failing tests first for a Demo burst workload (`demo.Workload`, paced and dropped streams, `MARKET_DEMO_WORKLOAD` and `MARKET_DEMO_DROP_AFTER`, refused in hosted mode), a benchmark subscriber and a history fault proxy (`internal/bench`, `cmd/marketbench`), then ran the four workloads three times each and measured the Android release under bursts and R4/R5 through the proxy. Owner question mid-run: "Why so long?" — the protocol is about 32 minutes of fixed runs, and device builds waited so they would not distort server numbers. Lesson: the app prefetches history, so a fault proxy must be armed before launch.
- Owner prompts "Ready" and "Done": the owner drove the iPhone for a 90 s Animation Hitches recording that Claude Code started and analysed. No code changed.
- Owner prompt translated into English — "Commit and implement client-side merging of updates." Claude Code committed the benchmark work, wrote failing tests for merged quote writes and implemented a per-display-frame merge. An A/B on the emulator showed it made burst jank worse, so it measured a 250 ms conflation window instead, kept it (DEC-037), added a test that fails without the window and recorded both results.
- Owner prompts translated into English — "Install the build with the window on the iPhone and check it", "Don't we have an HTTPS server?", "Yes, bring it up on 8443 and check it". With the owner's approval Claude Code ran a temporary burst-mode marketd behind Caddy on port 8443 of the VPS, built iPhone Release apps with and without the window, recorded two owner-driven 60 s passes, then removed the server, Caddy route and firewall rule and reinstalled the hosted build. A Mac disk-full crash during the first save jammed the phone's trace session; the owner restarted the phone.
- Owner prompt translated into English — "Let's continue with what is left." Claude Code ticked final-pass items that already had evidence, checked the largest text sizes and narrow screens on iOS simulators and the Android emulator, wrote failing tests and fixed four layout faults (Android segments and icons, iOS Markets header, detail price and navigation title), rechecked S2 re-renders with the React profiler and wrote the per-ID acceptance evidence.

## M1–M4 commit · 20 December

Owner noticed that no work after the documentation baseline had been committed: both agents follow the commit-on-request rule and none was requested. At the owner's request all M1–M4 work was committed on branch `m1-m4` with a per-milestone message. Before committing, untracked files were scanned for credentials (only environment variable names found) and for non-English text (none). Going forward, propose a commit at each milestone handoff.
