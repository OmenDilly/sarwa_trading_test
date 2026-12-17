# AI workflow

Codex assists with planning, design review, test drafting, implementation and verification. The owner decides scope, product direction and release. Keep prompts reproducible and remove sensitive content.

## Activity log

| Date | Task | Output and review status |
|---|---|---|
| 2026-12-17 | Consolidate the discussion into a repository and separate decisions from candidates | Initial documentation. Pending owner review. No implementation or runtime tests. |

For future entries record the actual prompt or a sanitized summary, affected paths, proposed alternatives, human decisions and commands with results.

## Mobile design experiments

The owner approved [mobile design v7](design.md) on 17 December 2026. The [sample prompt](design-review/stitch-prompt.txt) and entries below document earlier experiments. The approved record takes precedence. Implementation requires separate authorization.

## Technical planning

Read the [decision register](decision-register.md) before architecture changes. Follow [M0–M7](implementation-plan.md) and the [module map](repository-structure.md). After explicit implementation authorization, begin with M1 foundation tests and early native builds. The delayed snapshot scenario belongs to M2. Older entries below describe their original context.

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
