# Mini Trading App

A mobile stock viewer built for the Sarwa Frontend Engineer take-home: a live Markets list, a Stock Detail screen with interactive charts, and a Watchlist that survives restarts. One Expo / React Native client for iOS and Android, backed by a small Go service that streams prices over WebSocket. No orders, accounts or real money are involved.

<p align="center"><img src="docs/media/demo.gif" width="300" alt="Demo: Markets list with live prices, starring, Stock Detail with 1D, 1W and 1Y in Line and Candles, chart inspection, Watchlist and search"></p>

<p align="center"><sub>iPhone 17 Pro simulator, Release build, hosted Demo server, shown at 2× speed.</sub></p>

| Markets | Detail · Line | Detail · Candles | Watchlist | Search |
|---|---|---|---|---|
| <img src="docs/media/markets.png" width="160" alt="Markets list"> | <img src="docs/media/detail-line.png" width="160" alt="Stock Detail, 1W line chart"> | <img src="docs/media/detail-candles.png" width="160" alt="Stock Detail, 1Y candles with an inspected bar"> | <img src="docs/media/watchlist.png" width="160" alt="Watchlist with two starred stocks"> | <img src="docs/media/search.png" width="160" alt="Search for ki"> |

## Try it

| Route | What you get |
|---|---|
| **iOS · TestFlight** | [Join the beta](https://testflight.apple.com/join/wxJTGknn) in the TestFlight app; the build appears once Apple's beta review approves it |
| **iOS · in the browser** | [Appetize](https://appetize.io/app/b_jc3vsk4pzwbyydmh2z7qowqepa), no install. Fallback only: the streamed simulator lags, has no haptics and may run an iOS older than the iOS 26 design, so it looks and feels worse than on a phone |
| **Android · APK** | [Download from Releases](https://github.com/OmenDilly/sarwa_trading_test/releases/tag/v0.1.0-review): arm64, 24 MB, Android 7 or later |
| **Demo** | The recording above; full 67-second video on request |
| **Local** | [Run it locally](#run-it-locally) in about ten minutes |

Reviewer builds read the **synthetic Demo market** from a hosted copy of the server at `https://5yex.l.time4vps.cloud`. Every company, price and logo in Demo is fictional. The Demo session is always the same trading day, Dec 17, starting at noon New York time, whatever the real time is. **Live** mode reads real IEX prices through Alpaca and runs only on the owner's machine, because provider keys and data rights stay private ([DEC-012](docs/decision-register.md), [DEC-015](docs/decision-register.md)).

## What it does

- **Markets** · 24 instruments with mark, name, symbol, live price, today's change and an intraday sparkline. Prices tick in place; only the rows whose price changed re-render. Search filters as you type; the bottom switch flips between All Stocks and Watchlist.
- **Stock Detail** · live price with the change over the shown range, and a Skia chart with 1D, 1W and 1Y in Line or Candles. Press and hold to inspect a bar; the readout follows the finger, with haptic ticks that follow finger speed. The previous range stays drawn while the next one loads.
- **Watchlist** · star from the list or the detail screen. Stars are stored on the device (MMKV) and survive restarts; a failed save or unreadable record is reported, never hidden.
- **Reliability** · when the socket drops, prices keep their last value and are labelled Stale; reconnecting restores one subscription without duplicates. Market closed and disconnected look different. A late or failed history response never replaces the active chart, and a missing price shows as unavailable, never $0.00.
- **Platform feel** · native iOS large titles, toolbar search and SwiftUI segmented controls; Material 3 segmented buttons on Android; haptics on both; layouts checked at the largest text sizes and on 360 dp screens.

## Architecture

```
Go marketd ── HTTP /v1 (catalog, history) ──┐
            └─ WebSocket /v1/stream (quotes) ┴─► Expo app
   Demo: deterministic synthetic market            entities · features · widgets · pages (FSD)
   Live: Alpaca IEX (private, server-side keys)    Zustand quote store ← 250 ms conflation
                                                    TanStack Query history · MMKV watchlist · Skia charts
```

- **Server** · a Go modular monolith (`server/internal/{api,market,demo,alpaca,bench}`). It owns provider credentials, normalises quotes into a versioned contract (`contracts/v1`) and serves a deterministic Demo so reviewers need no keys.
- **Client** · Expo SDK 57, React Native with Fabric and Hermes, Expo Router, Reanimated 4 and React Native Skia, structured with Feature-Sliced Design (`apps/mobile/src`). Quotes live in a vanilla Zustand store; each row selects only its own instrument. Socket bursts are merged per instrument and written at most every 250 ms. History uses TanStack Query with keep-previous data; Watchlist uses MMKV with a versioned record.

Details: [architecture](docs/architecture.md), [state management](docs/state-management.md), [market contract](docs/market-contract.md), [repository map](docs/repository-structure.md).

## Key decisions

The [decision register](docs/decision-register.md) lists all 40 decisions with their rationale and what would reverse them. The ones that shaped the app most:

| Decision | Why |
|---|---|
| React Native + Expo, one client ([DEC-002](docs/decision-register.md), [DEC-003](docs/decision-register.md)) | One codebase for both platforms while still using native controls where they matter |
| Go server owns the provider ([DEC-008](docs/decision-register.md), [DEC-014](docs/decision-register.md)) | Keys never reach the device; the app speaks one small contract whatever the source |
| Synthetic Demo next to Live ([DEC-013](docs/decision-register.md), [DEC-036](docs/decision-register.md)) | Reviewers get a reproducible market at any hour, without redistributing real data |
| Zustand for quotes, TanStack Query for history ([DEC-028](docs/decision-register.md)) | Per-row selectors keep ticks local; history gets caching, cancellation and keep-previous for free |
| Client-side quote conflation ([DEC-037](docs/decision-register.md)) | Measured: cut iPhone hitches under bursts from 111 to 13 per minute |
| Skia charts ([DEC-026](docs/decision-register.md), [DEC-030](docs/decision-register.md)) | Smooth range morphs and cursor inspection on the UI thread; 1D on a fixed session axis |
| TDD with acceptance IDs ([DEC-019](docs/decision-register.md)) | Every behaviour test names the acceptance criterion it proves |

## Quality and performance

- **Tests** · 93 Jest tests and 34 Go tests, each behaviour test named after its [acceptance criterion](docs/product.md) (S1–S2, D1–D2, W1–W3, R1–R6). `./scripts/check` runs vet, race tests, type checks, lint, module boundary checks, Jest and Expo doctor, the same as [CI](.github/workflows/verify.yml). [Per-criterion evidence](docs/delivery.md#acceptance-evidence--20-december).
- **iPhone 16e, Release** · 90 s of hand-driven use: about 2,000 frames, 3 one-frame hitches, commit p99 9.6 ms. Under ten-second quote bursts the conflation window cut hitches from 111 to 13 per minute.
- **Server** · 24 instruments under bursts of 20 trades per instrument per second: under 0.5% CPU, about 17 MB resident, slow clients cut off without slowing others, reconnect snapshot in 1–3 ms.
- **Size** · Android release with R8 and phone ABIs: 69.7 MB universal APK, about 21 MB arm64 download (from 149 MB). iOS Release: about 19 MB compressed.

Methods and raw results: [delivery and verification](docs/delivery.md).

## Run it locally

Requirements: Node 24 with npm, Go 1.26, Xcode with CocoaPods for iOS; for Android JDK 17, Android platform 36, NDK 27.1.12297006 and CMake 3.22.1. Expo Go is not supported: the app uses native modules (Skia, MMKV, Nitro).

Start the server in one terminal:

```sh
cd server
go run ./cmd/marketd
```

Start the app in a second terminal:

```sh
cd apps/mobile
npm ci
npm run ios
```

For Android, forward the server and Metro ports to one running emulator first:

```sh
adb reverse tcp:8787 tcp:8787
adb reverse tcp:8081 tcp:8081
npm run android
```

The app reads `http://127.0.0.1:8787` by default. To use the hosted Demo instead, set `EXPO_PUBLIC_MARKET_ORIGIN=https://5yex.l.time4vps.cloud` before building; outside loopback only https is accepted, and the value is fixed when the bundle is built. If `pod install` fails with an encoding error, run it with `LANG=en_US.UTF-8`.

### Checks

```sh
./scripts/check          # everything
./scripts/check mobile   # or one suite: mobile, server
```

### Hosted Demo server

Public mode serves Demo only and refuses provider credentials. `server/deploy/` holds the systemd unit, Caddy block and install script used on the hosted copy.

```sh
cd server
MARKET_PUBLIC_DEMO=1 PORT=8080 go run ./cmd/marketd   # or: docker build -t marketd-demo . && docker run --rm -p 8080:8080 marketd-demo
```

### Live data (owner only)

Live needs Alpaca keys in the Go process's environment (`APCA_API_KEY_ID`, `APCA_API_SECRET_KEY`), never in the app, shell history or logs. From `server/`: `MARKET_PRIVATE_IEX=1 go run ./cmd/marketd`, then start the app with `EXPO_PUBLIC_MARKET_SOURCE=live`. Real symbols show monograms instead of logos, because display rights for real company marks were not cleared. See [Alpaca IEX review](docs/alpaca-iex.md) and [private checks](docs/alpaca-check.md).

### Benchmarks

`MARKET_DEMO_WORKLOAD=burst MARKET_DEMO_DROP_AFTER=60s go run ./cmd/marketd` replays bursts and drops streams; `go run ./cmd/marketbench run` measures them; `marketbench proxy` fails or delays history requests to show R4 and R5 on a device. [Protocol](docs/delivery.md#reproducible-benchmark-protocol).

## Reviewer walkthrough

1. **S1, S2** · Markets lists 24 instruments with name, symbol, price and today's change. Prices tick about once a second; other rows keep their price.
2. **D1, D2** · Open ATLS. Symbol, price and chart belong to it, and the price matches the list. Switch quickly between 1D, 1W and 1Y and between Line and Candles; the chart and the selected period always agree. Press and hold on the chart, then drag slowly and quickly.
3. **W1, W2** · Star ATLS in the list and KITE on its detail screen. The bottom-left Watchlist switch shows exactly those two. Remove both; the empty state appears and All Stocks still lists them.
4. **W3** · Star a stock, close the app from the app switcher and reopen it. The star and the Watchlist entry remain.
5. **R1, R3** · Turn on airplane mode. Prices keep their last value, dim, and the header says Stale · Reconnecting…; Stock Detail keeps the last trade time. Turn it off; one fresh set of prices returns.
6. **R6** · Before the first snapshot every row says Price loading, never $0.00. LUMA has no history: its chart says so, and its price and star still work.
7. **R2, R4, R5** · Late responses and history failures are covered by automated tests; `marketbench proxy` shows them on a device.

## Known limitations

- Demo is a synthetic market, not a feed. Live runs only on the owner's machine with private keys and was checked outside market hours.
- Performance was measured on one iPhone 16e (60 Hz) and the Android emulator. A Xiaomi Mi 6 (Android 9) ran the release build without frame measurements. No ProMotion phone was measured.
- R4 and R5 were seen on Android through the fault proxy; on iOS they rest on automated tests.
- VoiceOver and TalkBack passes are deferred; accessibility labels, adjustable chart actions and large-text layouts are in place and tested.
- The hosted Demo runs on one small VPS without monitoring. If it is down, run the server locally.
- Skia is the largest native library (11 MB on arm64); a smaller chart renderer would be the next size step.

## How it was built

Planning, design and implementation were done with AI assistance under a written working agreement: contract first, failing test first, measurements kept separate from proposals, and every decision recorded with its rationale. [AGENTS.md](AGENTS.md) is the agreement; the [AI workflow log](docs/ai-workflow.md) records the prompts, tools and evidence for each milestone.

## Read further

1. [Product and acceptance criteria](docs/product.md)
2. [Architecture](docs/architecture.md) and [decision register](docs/decision-register.md)
3. [Delivery and verification](docs/delivery.md): tests, benchmarks, device passes, distribution
4. [Design](docs/design.md) with the [screen gallery](docs/design/markets.pdf)
5. [Implementation plan](docs/implementation-plan.md) and [AI workflow](docs/ai-workflow.md)
