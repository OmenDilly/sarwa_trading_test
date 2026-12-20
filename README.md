# Mini Trading App

A mobile stock viewer for the Sarwa Frontend Engineer take-home. The working title is provisional. No orders, accounts or real money are involved.

**M4 · Markets and Stock Detail.** Markets reads eight fictional instruments from a loopback Go service. Prices start unavailable. The synthetic clock starts at noon New York time on Dec 17. After the WebSocket snapshot ATLS moves from $104.80 to $105.10 to $104.60 in two seconds. The synthetic market then keeps trading with a deterministic random walk about once per second until the 4 p.m. close. Disconnecting marks retained prices stale. Reconnecting restarts the synthetic clock. Demo requires no credentials. Live is disabled by default. The [workflow log](docs/ai-workflow.md) records actual build evidence and pending checks.

Each row sparkline shows today’s session from the same 1D history as Stock Detail and ends at the live price. The signed percentage compares the current price with the previous close and sets the sparkline color. Stars apply to the running app only until M5.

## Manual M4 review

Open ATLS from All Stocks. The quote shows the Dec 17 synthetic noon replay with a steady green Market open indicator. The 1D chart shows 150 minute bars from the open and keeps growing with live trades. 1W shows 15-minute bars over five sessions and 1Y shows about 250 daily bars. The change under the price follows the selected range: Today compares with the previous close, Past week and Past year with the first open of the shown series. The line color follows that change. Dates and times on detail use New York time.

- Charts use React Native Skia. After pulling this revision rebuild once with npm run ios. The 1D line reveals from left to right. Changing range morphs the same chart and price scale. Line and Candles cross-fade.
- Switch rapidly between 1D, 1W and 1Y, then change Line to Candles. Hold for a quarter second and drag across the plot. The guide and readout should glide between samples without jumping, and the screen must not scroll. Check that release clears the cursor and only the line dims to its right. With a screen reader use increment, decrement and activate to inspect or clear.
- The synthetic tape is generated deterministically per instrument and pinned to the previous close, the list trend and the noon price. LUMA has no history. Check that its quote and star remain usable.
- Holding a finger on the chart blocks the back swipe. Edge swipes should show the app background, not black. Every row in Markets opens detail across its full height except the star.
- Save a stock, go back, open it from Watchlist, then remove it and go back. Check the active tab, scroll position, safe areas and large text.

## Manual M5 review

Favorites are stored on the device with MMKV v4. After pulling this revision rebuild once with npm run ios and npm run android: MMKV and Nitro Modules are new native code. If pod install fails with an encoding error, run it with LANG=en_US.UTF-8. The walkthrough below passed on both simulators on 20 December.

- Star ATLS in the list without opening it. Open ATLS and check the star is filled. Star KITE from its detail screen. Return and turn on Watchlist: exactly ATLS and KITE appear once each.
- Terminate the app from the app switcher and reopen it. The same two stocks are starred and the Watchlist filter shows them.
- Open KITE from Watchlist and remove it in detail, go back, remove ATLS from the list. The empty state appears and All Stocks still lists every stock.
- Switch to Live (when available) and back: Demo favorites remain. Check that the subscription count on the server does not change when starring.
- A failed device write shows a Watchlist not saved alert and leaves the star unchanged. An unreadable stored value shows Watchlist reset once at launch and starts empty; the next change replaces it.

## Local setup

Use Node 24 with npm, Go 1.26.12 and the SDK 57 toolchain. For native iOS use Xcode and CocoaPods on macOS. Start the server from the repository root in one terminal.

```sh
cd server
go run ./cmd/marketd
```

In a second terminal, check the server and start the client.

```sh
curl -fsS 'http://127.0.0.1:8787/v1/instruments?source=demo'
cd apps/mobile
npm ci
npm run ios
```

To point the app at another server, set `EXPO_PUBLIC_MARKET_ORIGIN` before starting Metro or building, for example `EXPO_PUBLIC_MARKET_ORIGIN=https://demo.example.test npm start`. Only https origins are accepted outside loopback. Without it the app uses `http://127.0.0.1:8787`.

## Hosted Demo server

Reviewer builds read the synthetic Demo from a hosted copy of the same server ([DEC-036](docs/delivery.md#hosted-demo-server)). Public mode serves Demo only and refuses provider credentials. It runs at `https://5yex.l.time4vps.cloud` on the owner's VPS behind Caddy; `server/deploy/` holds the systemd unit, Caddy block and install script. Build the app with `EXPO_PUBLIC_MARKET_ORIGIN=https://5yex.l.time4vps.cloud` to use it.

```sh
cd server
docker build -t marketd-demo .
docker run --rm -p 8080:8080 marketd-demo
```

Without Docker, `MARKET_PUBLIC_DEMO=1 PORT=8080 go run ./cmd/marketd` runs the same mode. Put TLS in front of it before exposing it.

The iOS simulator can use the host loopback. Android requires the following setup with one running emulator. Run from apps/mobile with Android platform tools on PATH. Expo Go is not supported: the app uses native modules (MMKV, Nitro, Skia) and `expo-dev-client`. For Android, use JDK 17, Android platform 36, Build Tools 36.0.0, NDK 27.1.12297006 and CMake 3.22.1.

```sh
adb reverse tcp:8787 tcp:8787
adb reverse tcp:8081 tcp:8081
npm run android
```

If the emulator cannot resolve host names (Demo catalog unavailable against the hosted server), restart it with `emulator -avd <name> -dns-server 1.1.1.1`. After the first native build, `npm start` serves JavaScript to the installed development build. The M1 smoke test used iPhone 18 Pro on iOS 27.3 and Pixel 9 Pro on API 36. The catalog URL is fixed for this simulator slice. If the server starts late, background and reopen the app. The example bundle identifier is local only. Stop local processes with Ctrl+C.

## Private M2 verification

Only on the owner’s local machine, supply APCA_API_KEY_ID and APCA_API_SECRET_KEY to the Go process from a private environment outside this repository. Never put them in Expo, shell history or logs. Keep Metro in a separate terminal without these variables. Stop any other IEX connection before testing. In server/, the optional check reads the Paper calendar and IEX data, then exits after the first snapshot. It reports only aggregate evidence.

```sh
CHECK_PRIVATE_IEX=1 go test -count=1 -run '^TestPrivateIEX$' -v ./internal/alpaca
MARKET_PRIVATE_IEX=1 go run ./cmd/marketd
```

In apps/mobile/ start the existing simulator build against local Metro.

```sh
EXPO_PUBLIC_MARKET_SOURCE=live npm start -- --localhost
```

Reload the installed app. Confirm Live · IEX, eight rows, and Market closed with last trade times outside the regular session. Stop Go and verify Stale appears. Restart Go and verify recovery. During an open session verify a new price on device after the snapshot. Keep raw quotes, screenshots and network captures out of reports. Stop both processes after the check.

The [M3 basket](docs/market-contract.md) uses eight tape C symbols and conservative condition filtering. The last 1000 trades per symbol may contain no eligible print. Live comparisons and trends are absent until comparable data is verified. Loopback alone is suitable only for this private local check.

## Local checks

From the repository root after npm ci in apps/mobile, run the same deterministic checks used in [CI](.github/workflows/verify.yml).

```sh
./scripts/check
```

Use `./scripts/check mobile` or `./scripts/check server` for one suite. The runner reports each result, exits nonzero on failure and prints the private temporary log directory. Run `sh scripts/check.test.sh` to exercise the runner with stub commands.

Start with the [decision register](docs/decision-register.md). It separates approved architecture from the [state management evaluation](docs/state-management.md) and protocol proposals.

## Local benchmark

The [benchmark protocol](docs/delivery.md#reproducible-benchmark-protocol) runs against a local marketd only. `MARKET_DEMO_WORKLOAD=steady` trades every instrument once a second; `burst` adds ten seconds at 20 trades per instrument per second in every 30 seconds. `MARKET_DEMO_DROP_AFTER=60s` closes each stream after a minute so clients must reconnect. The hosted mode refuses both. From server/:

```sh
MARKET_DEMO_WORKLOAD=burst MARKET_DEMO_DROP_AFTER=60s go run ./cmd/marketd
go run ./cmd/marketbench run -duration 120s -subscribers 1 -slow 1
```

`marketbench proxy -fail-history 1 -delay 1D=3s` forwards to marketd on 127.0.0.1:8788 and fails or delays history requests, which makes R4 and R5 visible on a device or emulator (`adb reverse tcp:8787 tcp:8788`).

## Reviewer walkthrough

The quickest route is a build that reads the hosted Demo server (`https://5yex.l.time4vps.cloud`, synthetic data only). Without a build, follow [Local setup](#local-setup). Every price, company and logo is fictional. The Demo session is always the same synthetic trading day, Dec 17, starting at noon New York time, whatever the real time is.

1. **S1, S2** · Markets lists 24 instruments with name, symbol, price, today's change and a sparkline. Prices tick about once a second, one row at a time; other rows keep their price.
2. **D1, D2** · Open ATLS. Symbol, price and chart belong to it, and the price matches the list. Switch quickly between 1D, 1W and 1Y and between Line and Candles; the chart and the selected period always agree. Hold and drag on the chart to read a point.
3. **W1, W2** · Star ATLS in the list and KITE on its detail screen. The bottom-left Watchlist switch shows exactly those two. Remove both; the empty state appears and All Stocks still lists them.
4. **W3** · Star a stock, close the app from the app switcher and reopen it. The star and the Watchlist entry remain.
5. **R1, R3** · Turn on airplane mode. Prices turn Stale with their last value and time. Turn it off; one fresh set of prices returns. Closed and disconnected are labelled differently.
6. **R6** · Before the first snapshot every row says Price loading, never $0.00. LUMA has no history: its row has no sparkline or change, its chart says history is unavailable, and its price and star still work.
7. **R2, R4, R5** · Late responses and history failures are covered by automated tests (`./scripts/check mobile`); the device cannot trigger them on demand.

Live mode reads real IEX data only on the owner's machine. Reviewer builds show it as unavailable with an explanation.

## Known limitations

- Demo is a deterministic synthetic market, not a feed. Live data needs the owner's private Alpaca keys and is never served by the hosted server.
- TestFlight access, signing and beta approval are not verified yet. The bundle identifier is a `com.example` placeholder.
- The hosted Demo runs on one small VPS without monitoring. If it is down, run the server locally.
- Release builds were measured on one iPhone 16e (60 Hz) and the Android emulator. No ProMotion phone, low-end Android device or long list was measured. Burst replay and the server benchmark are not built.
- VoiceOver, Dynamic Type and narrow screens had code-level and simulator checks only.
- `EXPO_PUBLIC_MARKET_ORIGIN` is fixed when the JavaScript bundle is built. Changing it needs a new build, not just a relaunch.

## Read in order

1. [Product and acceptance criteria](docs/product.md) defines what reviewers should be able to do.
2. [Architecture decisions](docs/architecture.md) and the [repository map](docs/repository-structure.md) describe module boundaries and open technical choices.
3. [Delivery and verification](docs/delivery.md) covers TDD, security, live data and distribution.
4. [Approved mobile design](docs/design.md) includes the [screen gallery](docs/design/markets.pdf) and [editable Pen file](docs/design/markets.pen).
5. [Codex instructions](AGENTS.md) and [AI workflow](docs/ai-workflow.md) describe how work is reviewed.

The employer requests a repository link, runnable instructions, a rationale for decisions and the AI setup used. Before submission, put verified run commands, demo access, required configuration and known limitations above this reading list. Never include secrets or private correspondence.

## Next milestone

The [Alpaca Basic review](docs/alpaca-iex.md) supports the provider decision. The [HTTP and WebSocket contract](docs/market-contract.md) remains a proposal. The [private checks](docs/alpaca-check.md) confirmed live IEX events, recent minute bars and provider reconnection. Eligibility rules and external display rights remain open.

The [step-by-step implementation plan](docs/implementation-plan.md) starts with M0 contract planning and M1 native builds. M2 covers the first real quote and delayed snapshot test. TestFlight is the primary iOS channel. M2 is authorized locally. No public deployment or submission has been authorized.
