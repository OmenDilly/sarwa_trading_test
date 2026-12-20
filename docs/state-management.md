# Mobile state management

17 December 2026 · [DEC-026 and DEC-027](decision-register.md). Library and controller recommendations are subject to verification. See [ADR 003](architecture.md) for accepted ownership and the [contract draft](market-contract.md) for record semantics.

## Connection specification

Bootstrap owns one controller above the navigation stack. Inputs include application visibility, connectivity, selected source and desired catalog IDs. Inject a clock, random source, socket factory and cancellation handles for deterministic testing. Each attempt has a generation distinct from the subscription ID and the server epoch.

| Current state | Event and guard | Next state and effects |
|---|---|---|
| Stopped | Start with permission, active app, reachable network and desired IDs | Connecting. Allocate generation, one socket and an open deadline. |
| Any running state | Background, offline or no demand | Suspended. Invalidate generation before closing, cancel retry and reads, mark retained values stale. |
| Suspended | Foreground, online or demand restored | Connect once when all gates hold. Duplicate lifecycle events are harmless. |
| Connecting | Current socket opens | Syncing. Send one full desired set with a new subscription ID and start a snapshot deadline. |
| Syncing | Matching complete snapshot | Ready. Establish epoch, apply explicit instrument freshness atomically and clear deadline. |
| Ready | Matching batch, session or history event | Stay Ready. Merge quotes, update session separately or invalidate affected reads. Closed market alone leaves transport running. |
| Ready | Desired IDs change | Syncing. Send the replacement once. Keep the previous accepted set until acknowledged. On explicit rejection restore the previous set and report the error. |
| Ready | Upstream lost or epoch uncertain | Syncing. Retain stale prices. Await server recovery snapshot with deadline. Never clear stale on status alone. |
| Connecting, Syncing or Ready | Timeout, transport loss, transient error or overflow | Backoff. Retire socket and timers, mark stale and schedule one retry if eligible. |
| Backoff | Retry timer, same generation and gates open | Connecting. Restore the current desired set on open. |
| Any | Source selected | Retire old generation, close socket, cancel old queries, reset cursor and isolate all data. Re-evaluate gates for the new source. |
| Any | Forbidden source, fatal protocol error or invalid configuration | Blocked. Close resources and surface safe failure. Resume only on corrected inputs or deliberate retry. |
| Any | Stop or dispose | Stopped. Remove listeners, release buffers, abort reads and close sockets. Ignore all retired callbacks. |

Starting with a closed gate enters Suspended. Treat unknown connectivity as a reason to probe once while active. Ignore transient iOS inactive events until background is confirmed. Use [AppState](https://reactnative.dev/docs/appstate) and one connectivity listener for the controller and [Query focus and online managers](https://tanstack.com/query/latest/docs/framework/react/react-native). Network reachability cannot establish socket freshness. Use server ping and pong deadlines, detect half-open connections and close on timeout. Quiet symbols are valid.

**Proposed limits to test.** Use a 10 s open deadline and 15 s snapshot deadline. Apply [full jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/) uniformly from zero to the smaller of 30 s and 500 ms times two to the attempt count, starting at zero. Clamp the exponent, honor a longer valid server retry floor and reset after stable synchronized operation. Cancel timers on suspend. Inject timer and network races in tests.

## Merge invariants and throughput

1. Validate schema, source, feed, generation, socket, subscription and instrument membership first. Only a matching full stream snapshot can establish or replace an epoch. A snapshot within the same epoch cannot lower an accepted version. Require a fresh sync on conflicting or incomplete snapshots. Apply it atomically, even if a restarted server has smaller version numbers. Reject duplicates and stale generations before comparing versions.
2. HTTP quote reads go straight through the quote reducer. They may seed an empty slot provisionally. During recovery only a reconciled stream snapshot restores freshness. Within one epoch accept only a higher version for the ID. Equal versions with conflicting values trigger resync. Never compare timestamps or price magnitude to decide which revision wins.
3. Go reconciles raw trades before conflation. A corrected older trade may legitimately create a higher version and lower price. On ambiguity mark stale, resync and invalidate affected history and trends. Reject late pre-correction reads with a new request generation. Keep market closure independent of transport health.
4. Keep decimal strings and full timestamp precision across the wire. Perform financial arithmetic in Go with exact decimal or scaled integer operations. Round only for presentation. Convert to local plot coordinates for drawing only. Require safe integer versions or revise the encoding before exceeding that limit.
5. Subscribe once to the bounded catalog. Select one ID per price view. Preserve unchanged record identities, publish one immutable update per batch and keep list data as stable IDs. Quote frames are merged per instrument and written at most once every 250 ms; a write after a quiet interval and every snapshot go out at once (DEC-037). A flat Zustand store can still evaluate all selectors on writes. Count selector work and React commits separately. Partition further only on measured contention.
6. Bound mobile pending values to one reconciled replacement per catalog ID per display frame. Flush before control events. Cap input size and batch count, reject malformed frames and resync on overflow. Keep no tick log. Limit inactive history to the catalog and three ranges, expire unused entries after a proposed five minutes and evict superseded variants. Clear retired source caches and dispose chart resources. Measure heap after repeated navigation.

## Recommended ownership

| Owner | Candidate and trade-off |
|---|---|
| Instrument metadata, trends and history | TanStack Query v5 for HTTP caching, deduplication, cancellation and invalidation. Use [structural sharing](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations) for JSON data. Keep plot paths outside the cache. Use the contract dimensions and reject stale requests even if cancellation fails. Avoid a refetch per tick. |
| Current quote | A normalized Zustand v5 store keyed by source, feed and instrument. Use stable selectors, preserve untouched references and avoid new object outputs unless shallow-compared. Do not also cache authoritative prices in Query. [WebSocket cache strategies](https://tkdodo.eu/blog/using-web-sockets-with-react-query) work well for occasional invalidations. A dedicated merge path handles our ordering and burst requirements. |
| Watchlist | Separate Zustand store with a narrow MMKV v4 adapter. Hydrate versioned, validated IDs before writes. Keep synthetic IDs separate. Deduplicate changes. Surface write failures and retain the last durable state. Synchronous writes are suitable for small infrequent changes. No feed data, credentials or query persistence. If native integration fails, test asynchronous local storage behind the same interface. |
| Navigation and UI | Expo Router owns route and selected filter. React owns local range, mode and transient component state. Reanimated shared values handle continuous gesture coordinates. Skia draws prepared geometry. Reset selection on series changes, provide accessible values outside the canvas and avoid React updates for every pixel. |
| Socket | Dedicated controller executes effects returned by a typed transition reducer. Publish connectivity once, retain no second price map. Screens cannot initiate parallel reconnects. |

## Controller choice

A reducer makes every transition replayable with event tables and fake time. The controller must explicitly dispose timers, listeners and asynchronous work. [XState invoked actors](https://stately.ai/docs/invoke) offer scoped task lifetimes, parallel states and inspection, with additional runtime and modeling cost. A reducer alone cannot own resources. Recommend the reducer plus controller for this single stream. Re-evaluate a local XState actor if multiple independent sessions, overlapping recovery workflows or recurring cancellation defects appear. No global state-machine dependency is required.

## Compatibility review and M1 proof

The [M1 lockfile](../apps/mobile/package-lock.json) uses **Expo SDK 57** for the first compatibility trial. Bootstrap currently provides only an abortable Demo read through React context. Quote streaming and persistent storage remain future work. [Expo's SDK 56 notice](https://expo.dev/changelog/sdk-56) identifies a Hermes memory regression with worklets. [SDK 57](https://expo.dev/changelog/sdk-57) addresses it. This choice supersedes no accepted version. Recheck the exact patch set against [Expo's SDK 57 manifest](https://raw.githubusercontent.com/expo/expo/sdk-57/packages/expo/bundledNativeModules.json) when building.

| Target | Evidence and remaining test |
|---|---|
| React Native 0.86.3, React 19.2.3 | Expo manifest pair. [New Architecture only](https://reactnative.dev/blog/2025/10/08/react-native-0.82). Check native toolchains, lockfile, Router navigation and [native tab API for this SDK](https://docs.expo.dev/router/advanced/native-tabs/). |
| Reanimated 4.5.1, Worklets 0.10.1, Gesture Handler 2.32.x | [Expo recommendation](https://docs.expo.dev/versions/v57.0.0/sdk/reanimated/) and [upstream matrix](https://raw.githubusercontent.com/software-mansion/react-native-reanimated/main/packages/react-native-reanimated/compatibility.json) align with RN 0.86. Verify worklet execution, gesture cancellation and native rebuilds. |
| Skia 2.6.2 | [Expo recommendation](https://docs.expo.dev/versions/v57.0.0/sdk/skia/) and [package peers](https://raw.githubusercontent.com/Shopify/react-native-skia/v2.6.2/packages/skia/package.json) support this target. Check a small drag and draw sample on each platform and release memory after unmount. |
| Query v5 and Zustand v5 | [Query peers](https://raw.githubusercontent.com/TanStack/query/main/packages/react-query/package.json) and [Zustand peers](https://raw.githubusercontent.com/pmndrs/zustand/main/package.json) allow React 19. Verify the selected releases and [stable selector outputs](https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5) under strict mode. |
| MMKV v4 and Nitro Modules | [MMKV](https://github.com/mrousavy/react-native-mmkv) requires native Nitro. The [migration guide](https://github.com/mrousavy/react-native-mmkv/blob/main/docs/V4_UPGRADE_GUIDE.md) gives a minimum below RN 0.86. This does not prove the exact pair builds. Use a native development build and verify cold restart, corrupt storage and release linking. |

During M1, run Expo dependency checks and doctor, strict type checks and clean iOS and Android builds. Record exact resolved versions, native toolchains, devices and observed failures. Upstream main branches can drift. Verify locked manifests before relying on them. See [M1 evidence](ai-workflow.md) for verification. No performance benchmark has run.

## Adopted on 18 December · DEC-028

- Zustand 5.1.0. `entities/quote` wraps a vanilla store per source behind the existing apply, snapshot and disconnect API. Rows select one ID; the session strip selects a string. `entities/instrument` holds source, Live availability and catalog. `entities/watchlist` holds the membership record; stars select a boolean.
- TanStack Query 5.108.8 in `shared/api`. Keys are source, ID, range and Live epoch. The row sparkline and the detail chart read the same 1D entry, so opening detail costs no request. Live trades fold into the cached series during render and are written back, so every reader shows the same tail. Demo history never goes stale; Live refetches every minute. Failed reads wait for Retry: no automatic retry and no retry on mount.
- The catalog and socket lifecycle stay in `bootstrap/market-session.ts` because they follow AppState and the socket, not a cache.
- The mobile client no longer calls `/v1/trends`: it returned the last seven minutes of the previous session, which disagreed with today's change. The Go endpoint and its contract remain until the owner decides to remove or repurpose them.
