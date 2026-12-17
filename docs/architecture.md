# Architecture decisions

See the [decision register](decision-register.md) for status. These records explain the decisions. All modules below are logical boundaries.

## ADR 001 — Mobile client

Use React Native, Expo, Expo Router and strict TypeScript. Use src/app for file-based navigation per the owner’s direction. This matches the candidate's strongest experience and the [role](https://careers.sarwa.co/jobs/8751825-frontend-engineer). A web client would simplify access but adds another surface to verify. A dedicated Swift client would shift the review away from React. Reconsider only if a required interaction fails measurable device targets.

## ADR 002 — One Go service

Use a modular monolith with HTTP for catalog and history and WebSocket for live prices. Optimize for a small host and one deployment. No language benchmark, microservices, broker or distributed cache. Revisit after measuring actual limits. In-memory state can disappear on restart, so reconnect must restore a snapshot.

## ADR 003 — Ownership and persistence

| Owner | Owns | Must not own |
|---|---|---|
| Catalog and history client | Metadata and time series keyed by instrument, feed, range and interval | Current quote authority |
| Quote store | Latest accepted value per instrument, freshness and feed state | Chart gestures |
| Watchlist | Persisted set of stable instrument IDs | Copies of prices |
| Detail and chart | Detail owns range selection. Chart owns display mode and cursor. | Provider connection |
| Bootstrap controller | Socket lifecycle, desired set, source and request generation | Quote copies |
| Go quotes | Subscription demand, reconciliation, fan-out and backpressure | Client sockets |
| Go history | Aggregation, corrections and bounded cache | Live quote authority |
| Provider adapter | Credentials, vendor messages, feed-specific rules | Product navigation |

No required database for this scope. Introduce server persistence when cross-device sync or durable server-owned data is required. Use a single client connection across screens and subscribe each price view to its own symbol.

## ADR 004 — Alpaca IEX for private Live data

**Owner decision · 17 December 2026.** Use Alpaca IEX as the initial real US equity feed for the entitled user's private integration. Start with the existing Paper access and the eight-stock basket in the [private checks](alpaca-check.md). Paper identifies the account environment. Live identifies real IEX market data. Use an explicit IEX feed and identify its single-venue scope. Keep credentials confined to the Go service.

**Evidence.** The [Basic plan review](alpaca-iex.md) and private observations cover catalog, session data, history, OHLC and streaming. All 120 recent minute buckets were available and all 1,284 comparable streamed trades matched REST in the measured sample. No upgrade is needed for the tested path. These observations do not guarantee future coverage, ordering or latency. Logo access was denied and is independent of feed selection.

**Access boundary.** Use synthetic Demo data for shared review until external display rights are confirmed. Enforce the boundary on the server. No automatic fallback, silent SIP substitution, public deployment or redistribution. Revisit the choice if permitted access changes, the catalog exceeds the verified budget or consolidated coverage becomes necessary.

**Still proposed.** The [v1 contract](market-contract.md) defines candidate fields, session policy and recovery behavior. Precision, separate event and receipt times, bounded buffering and explicit reconciliation protect against stale snapshots. Never infer a global sequence from timestamps. Invalidate affected history on corrections. Resolve trade conditions, prior-close comparability and live corporate-action transitions before claiming correctness. Vendor approval does not settle these details.

## ADR 005 — Repository and module boundaries

Keep Expo and Go independently buildable in one repository. The [module map](repository-structure.md) separates Expo routing from bootstrap and isolates data owners behind public APIs. Separating quote reconciliation from bar retrieval allows each path to recover independently. Inspect imports separately from the path data travels.

## ADR 006 — Versioned contract-first delivery

Define each protocol change and synthetic expectations before either side implements it. Keep compatible additions in v1 and introduce a new version for breaking changes so an installed client can coexist with a newer service. See the [wire proposal](market-contract.md) and [milestones](implementation-plan.md). Library evaluation lives in [state management](state-management.md).

## Evidence

- [Alpaca feed differences](https://docs.alpaca.markets/us/docs/market-data-faq) and [redistribution limits](https://alpaca.markets/support/redistribute-alpaca-api)
- [Alpaca corrections](https://docs.alpaca.markets/us/docs/real-time-stock-pricing-data) and [historical adjustments](https://docs.alpaca.markets/us/reference/stockbars)
- [Coinbase snapshot reconciliation](https://docs.cdp.coinbase.com/exchange/websocket-feed/channels) illustrates a pattern. Its ordering guarantees do not transfer to other feeds.
- [TradingView history and subscriptions](https://www.tradingview.com/charting-library-docs/latest/connecting_data/Datafeed-API/) illustrates separation of history and updates.
