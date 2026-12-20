# Repository and module boundaries

See [DEC-005–DEC-009](decision-register.md) and [ADR 005](architecture.md). Paths describe the target layout. M1 includes only the Demo catalog path. Create only what a tested behavior requires.

## Repository map

| Location | Responsibility |
|---|---|
| Root | README, portable project instructions and ignore rules. Keep setup discoverable from one entry point. |
| docs/ | [Product acceptance](product.md), [architecture](architecture.md), [design](design.md), [v1 contract proposal](market-contract.md), [implementation plan](implementation-plan.md), [delivery](delivery.md) and [AI workflow](ai-workflow.md). |
| apps/mobile/ | One Expo project with strict TypeScript, its own dependency manifest, lockfile, app configuration, assets and tests. |
| server/ | One Go module with a single executable and private packages. Own the Go dependency files here. |
| contracts/v1/ | Shared synthetic HTTP and WebSocket examples once both sides need them. Keep field semantics in the contract document. |

Use one repository so a protocol change can update both consumers, examples and tests in a single patch. The two runtimes have independent builds. No root JavaScript workspace, cross-language source package, generated SDK, separate design system package or deployment framework is required. Create a directory only when its first behavior needs it.

## Mobile · apps/mobile/

Use [Expo Router file conventions](https://docs.expo.dev/router/basics/core-concepts/) with a single [src/app directory](https://docs.expo.dev/router/reference/src-directory/). File routes make navigation visible. FSD gives the two screens stable entry points for shared behavior. The [product](product.md) anticipates a standalone app, so start with the boundaries already exercised by the MVP.

```text
apps/mobile/
  assets/
  src/
    app/
      _layout.tsx
      (markets)/
        _layout.tsx
        index.tsx
        watchlist.tsx
      stocks/
        [instrumentId].tsx
    bootstrap/
    pages/
      markets/
      stock-detail/
    features/
      toggle-favorite/
    entities/
      instrument/
      quote/
      watchlist/
    shared/
      api/
      ui/
      config/
```

### Routes and lifetime

| Entry | Responsibility |
|---|---|
| Root layout | Mount bootstrap once above the Stack. Push detail above the entire Markets group so the bottom controls disappear. |
| Markets layout | Use the [system tab bar on iOS](https://docs.expo.dev/router/advanced/native-tabs/) and a [custom tab layout](https://docs.expo.dev/router/advanced/custom-tabs/) with Material 3 single-choice segments on Android. Keep one route tree. Verify platform bindings against the selected SDK. |
| Group index and watchlist | / starts on All Stocks. /watchlist selects saved IDs. Both delegate to the same Markets page with a fixed filter per route. The route is the selection. Each list keeps its own scroll position. |
| Stock route | /stocks/[instrumentId] passes one opaque, URL-encoded ID. Resolve against the active catalog after hydration. Show an unavailable state for unknown IDs. Back restores the previous list or returns to / on direct entry without history. |

Only routes and layouts belong in src/app. Route files adapt parameters and navigation callbacks. Keep screen UI, storage, tests and network effects outside the route tree. Never duplicate the routing directory at the project root.

### Mobile ownership and import rules

| Slice or segment | Owns |
|---|---|
| bootstrap | Application layer alongside app. Build dependencies and providers, restore IDs and coordinate the active source, foreground, connectivity and socket controller. Dispatch decoded events through entity APIs. |
| pages/markets | Header, source selector and session strip. Receives the filter and navigation callbacks from the route. |
| widgets/stock-list | One animated list for both filters, rows, sparklines, empty Watchlist and the bottom switch. Rows subscribe to nothing; price, time, sparkline and star leaves select their own ID. Star taps never navigate. |
| features/market-filter | Filter type, route parsing and the bottom switch. |
| pages/stock-detail | Own selected range, retry and empty states. Keep chart mode, cursor, gesture and drawing here. Shade later line data only. |
| features/favorite | Reusable star action on both pages. Read and change membership by stable ID. |
| entities/watchlist | One local set of IDs, storage mapping, hydration and writes. Isolate synthetic IDs. |
| entities/instrument | Catalog metadata and mark presentation. Keep history and trend reads in separate query modules within this slice, independently keyed and invalidated. Neither mutates metadata or quotes. |
| entities/quote | Decode quote snapshots and stream records. Apply revisions, freshness and per-ID selection. No socket ownership. |
| shared/api | Generic HTTP cancellation, socket primitives and safe transport errors. No retry policy or provider types. |
| shared/ui and shared/config | Native control primitives, tokens and non-secret configuration. Keep cleared assets in assets/. |

### Compile-time imports on mobile

Follow [FSD layers](https://feature-sliced.design/docs/reference/layers) and [public APIs](https://feature-sliced.design/docs/reference/public-api). The application layer has a one-way exception inside it. Routes can import bootstrap. Bootstrap never imports routes. Both may import lower layers. Pass navigation callbacks down. Only create widgets for actual reuse or an independent UI responsibility.

```mermaid
flowchart TD
  app --> bootstrap
  app --> pages
  bootstrap --> entities
  pages --> features
  features --> entities
  entities --> shared
```

Layers may skip down. An optional widgets layer sits between pages and features. Forbid sibling slice imports even for types. Compose entities above them using opaque IDs. Expose named exports from each slice or shared segment through index.ts. Use relative imports inside the slice and never import its own public entry internally. Avoid layer-wide barrels and reverse imports. Add ui, model, api or lib segments only for concrete work.

**Automated checks in M1.** Run an import graph check in CI and locally. Resolve aliases, relative paths, type imports, re-exports and platform extensions. Fail upward imports, cross-slice access, private paths, cycles and non-route helpers in app. Prove rejection with small invalid test graphs and allow a valid route-to-page graph. Check Go package edges with go list during the same gate. Pin tooling after verification. Keep route tests outside app and use the same public entry points as consumers for cross-module tests.

## Go · server/

[Go's server layout guidance](https://go.dev/doc/modules/layout) recommends internal packages and grouping commands under cmd. Production layouts vary. [Prometheus](https://github.com/prometheus/prometheus) separates commands, web, query and storage packages. [Centrifugo](https://github.com/centrifugal/centrifugo) uses a root main.go and internal packages. Keep cmd/marketd for a clear entry point and a private implementation. The package names below reflect our data flow. Neither project prescribes them.

```text
server/
  go.mod
  cmd/marketd/
  internal/
    market/
    quotes/
    history/
    alpaca/
    demo/
    api/
```

| Package | Responsibility and dependency direction |
|---|---|
| cmd/marketd | Validate configuration, enable permitted sources, compose dependencies, start servers and coordinate graceful shutdown. |
| market | Identifiers, precise financial values, instrument and session types, pure eligibility and comparison rules. No sibling imports or I/O. |
| quotes | Manage subscriptions and upstream recovery, reconcile snapshots, process corrections, assign revisions and fan out updates. Own bounded per-client queues, batching, conflation and backpressure. |
| history | Retrieve and aggregate complete pages within each session, correct affected buckets and invalidate bounded caches. Never derive OHLC from conflated prices. |
| alpaca | Provider credentials, HTTP and WebSocket, authentication, condition mapping, rate limits, pagination and one physical IEX connection. |
| demo | Deterministic synthetic catalog, clock, trades and bars without keys or provider calls. |
| api | HTTP and WebSocket validation, allowed sources, wire types, client socket lifecycle, write deadlines and cleanup. Consume bounded delivery from quotes. |

### Go compile-time imports

Arrows point from importer to imported package. Each consumer declares small interfaces for the operations it calls. Use market types across boundaries. The executable injects implementations and wires correction callbacks. No sibling imports beyond these edges.

```mermaid
flowchart TD
  marketd --> api & quotes & history & alpaca & demo & market
  quotes & history & api & alpaca & demo --> market
```

### Runtime data flow

Arrows below show records or requests. Injected interfaces allow calls opposite to, or independent of, import direction. A private instance supplies one selected adapter per source. A reviewer instance enables Demo only.

```mermaid
flowchart LR
  provider[Alpaca IEX] --> alpaca
  alpaca & demo --> quotes
  alpaca & demo --> history
  quotes -->|correction notice| history
  history -->|bars| api
  quotes -->|bounded batches| api
  api -->|snapshot and stream| controller
  controller -->|accepted input| quoteStore
  api -->|HTTP history| queryCache
  quoteStore & queryCache --> pages
```

Conflate only complete, reconciled display values per ID between control events. Keep correction, snapshot, stale and epoch barriers ordered. Bound pending bytes, items and wait time. If a slow reader cannot recover within limits, force resynchronization without blocking other clients. On shutdown stop accepting requests, cancel subscriptions, close sockets with deadlines and join workers. See [state management](state-management.md) for the client lifecycle.

## How the boundaries work together

1. **Markets · S1, S2, R1–R3, R6.** Read the catalog and establish the selected source's stream. Go reconciles the initial snapshot and buffered events before publishing revisions. Both HTTP and stream records pass through the same mobile revision check. A delayed snapshot cannot roll back one row. Preserve the last eligible trade time and distinguish closed, stale and unavailable states.
2. **Detail · D1, D2, R4, R5.** Reuse the quote subscription for the selected ID. Load history independently and reject late results for an inactive source, instrument or range. Changing line to candles reuses the same series. A history failure leaves the quote and star usable.
3. **Watchlist · W1–W3.** Update one local membership set from either screen. Derive the filtered list again. No network request, duplicate quote or additional provider subscription is needed. Removing the last item reveals the empty state.
4. **Source change.** Retire the old mobile connection and request generation. Clear cursor state, isolate caches by source and feed, then obtain the new snapshot. Never silently substitute Demo. A reviewer service enables synthetic data only and rejects Live requests even if sent directly. Server-backed Demo can run without Alpaca. Fully offline operation without a Go service remains a separate decision.

## Contract and test locations

| Evidence | Intended home |
|---|---|
| Mobile behavior, formatting and component tests | Beside the owning TypeScript module |
| Go unit, adapter, HTTP and stream tests | Beside the owning Go package, with package-specific synthetic samples in its testdata directory |
| Cross-runtime contract checks | Both test suites read the same synthetic examples from contracts/v1/ in the checkout. Go verifies output and mobile verifies decoding. Never ship test files as app data. |
| Device walkthroughs | apps/mobile/e2e/ for the full list → detail → star → restart → remove flow, including both platform control styles |
| Explicit private feed evidence | Redacted observations in [the provider report](alpaca-check.md). No credentials, raw responses or real-feed calls in CI. |

Keep runtime Demo data separate from protocol test cases. When a wire rule changes, update [the proposal](market-contract.md), synthetic examples and both test suites together. The first proposed example is the S2/R2 delayed snapshot race. Test it independently before server revision assignment and at the mobile merge boundary.

## First increment

Follow [M0–M2](implementation-plan.md). Prove platform startup and dependency rules before the two-instrument race. Do not create empty directories to match the diagrams.
