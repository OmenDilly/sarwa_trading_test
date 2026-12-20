# Decision register

This is the authority for decision status. Dates record confirmation or last review. Follow the linked documents for rationale, specifications and evidence. Measurements do not imply approval. The owner confirmed the baseline below on 17 December 2026. The owner authorized local Git initialization, a documentation baseline commit and M1 on 17 December 2026. On 18 December the owner authorized local [M2](implementation-plan.md) to verify the first end-to-end quote and [delayed snapshot](market-contract.md) after M1 checks passed. On 18 December the owner authorized local [M3 Stock List](implementation-plan.md#m3--stock-list) after the M2 closed-session handoff. See [verification and gaps](ai-workflow.md#m3-stock-list). No push or external distribution is authorized.

Use only Proposed, Under evaluation, Accepted, Rejected or Superseded. Keep IDs stable. Record dated reasons and owner approval before changing an Accepted decision. Preserve the old row and link its replacement when superseding it. Update affected documents in the same change. Routine details within these boundaries need no new decision.

| ID | Title | Status | Date | Rationale or reference | Record | Reconsider when |
|---|---|---|---|---|---|---|
| DEC-001 | Stock List, Stock Detail and Watchlist only | Accepted | 2026-12-17 | Employer brief, 13 checks | [Product](product.md) | Scope changes explicitly |
| DEC-002 | One iOS and Android client | Accepted | 2026-12-17 | ADR 001 | [Architecture](architecture.md) | Device targets fail |
| DEC-003 | React Native and Expo | Accepted | 2026-12-17 | ADR 001 | [Architecture](architecture.md) | Required native behavior blocked |
| DEC-004 | Strict TypeScript | Accepted | 2026-12-17 | Typed boundaries | [ADR 001](architecture.md) | — |
| DEC-005 | Expo Router | Accepted | 2026-12-17 | File navigation | [Routes](repository-structure.md) | — |
| DEC-006 | Adapted Feature-Sliced Design and separate bootstrap | Accepted | 2026-12-17 | ADR 005 | [Map](repository-structure.md) | Reuse patterns change |
| DEC-007 | Lightweight visual system and v7 navigation | Accepted | 2026-12-17 | Approved gallery and native controls | [Design](design.md) | Owner reviews measured device constraints |
| DEC-008 | Go modular monolith and seven package boundaries | Accepted | 2026-12-17 | ADR 002 and ADR 005 | [Map](repository-structure.md) | Deployment needs change |
| DEC-009 | HTTP reads and WebSocket stream | Accepted | 2026-12-17 | ADR 002 | [Architecture](architecture.md) | Transport requirements change |
| DEC-010 | Versioned API contracts | Accepted | 2026-12-17 | Independent client releases | [Contract](market-contract.md) | — |
| DEC-011 | Contract-first development | Accepted | 2026-12-17 | Shared protocol examples | [Plan](implementation-plan.md) | — |
| DEC-012 | Private Alpaca IEX integration | Accepted | 2026-12-17 | ADR 004 | [Evidence](alpaca-check.md) | Entitlement or coverage changes |
| DEC-013 | Separate Live and synthetic Demo | Accepted | 2026-12-17 | Independent review | [ADR 004](architecture.md) | — |
| DEC-014 | Server-only provider credentials | Accepted | 2026-12-17 | Credential isolation | [Delivery](delivery.md) | — |
| DEC-015 | No unauthorized market data redistribution | Accepted | 2026-12-17 | Provider terms | [Rights](alpaca-iex.md) | Verify scope of any new permission |
| DEC-016 | Local Watchlist persistence | Accepted | 2026-12-17 | W1–W3 | [ADR 003](architecture.md) | Cross-device sync required |
| DEC-017 | No mandatory backend database | Accepted | 2026-12-17 | Rebuildable state | [ADR 003](architecture.md) | Durable server state required |
| DEC-018 | No Redis or microservices for MVP | Accepted | 2026-12-17 | ADR 002 | [Architecture](architecture.md) | Measured limits beyond MVP |
| DEC-019 | TDD | Accepted | 2026-12-17 | Acceptance-driven evidence | [Rules](../AGENTS.md) | — |
| DEC-020 | Security by design | Accepted | 2026-12-17 | Trust boundaries throughout delivery | [Gates](delivery.md) | — |
| DEC-021 | English-only code, comments, documentation and commits | Accepted | 2026-12-17 | Portable review | [Rules](../AGENTS.md) | — |
| DEC-022 | Performance profiling and reproducible benchmarks | Accepted | 2026-12-17 | Device and service evidence | [Gates](delivery.md) | Workload changes |
| DEC-023 | No Go versus other language benchmarks | Accepted | 2026-12-17 | Measure the actual app | [Gates](delivery.md) | — |
| DEC-024 | TestFlight primary for iOS | Accepted | 2026-12-17 | Reviewer access | [Handoff](delivery.md) | Signing or review misses cutoff |
| DEC-025 | Exact v1 wire schema and price policy | Proposed | 2026-12-17 | Eligibility and corrections open | [Draft](market-contract.md) | Review per slice |
| DEC-026 | SDK 57 and state, storage and chart libraries | Under evaluation | 2026-12-17 | Compatibility review | [Research](state-management.md) | M1 device evidence |
| DEC-027 | Typed connection controller and retry parameters | Proposed | 2026-12-17 | Single connection lifecycle | [Transitions](state-management.md) | Recovery complexity or traces justify change |
| DEC-028 | Zustand v5 for quotes, catalog and watchlist; TanStack Query v5 for history | Accepted | 2026-12-18 | Owner review on 18 December asked for the agreed state libraries. Narrows DEC-026 for state only | [State management](state-management.md), [AI workflow](ai-workflow.md#m4-architecture-and-list-motion-review) | Selector work measurably contends, or Query cannot express Live history refresh |
| DEC-029 | One Markets screen with a bottom All Stocks / Watchlist switch | Accepted | 2026-12-18 | Owner chose animated filtering over the system tab bar on 18 December. Changes the DEC-007 filter control only | [Design](design.md#markets-and-watchlist--s1s2-w1w3) | Device review rejects the floating switch |
| DEC-030 | 1D chart on a fixed session axis with five-minute candles | Accepted | 2026-12-18 | Owner chose the session axis on 18 December: the fitted 1D chart looked frozen while only its tail moved. 1W and 1Y keep fitted bars | [Design](design.md), [AI workflow](ai-workflow.md#m4-live-chart-time-and-back-swipe-review) | Owner approves pan, zoom and paged history |
| DEC-031 | Demo catalog of 24 synthetic stocks with search; icon segments on the Markets switch | Accepted | 2026-12-19 | Owner asked for more Demo stocks, search and SF Symbols on 19 December and chose 24 stocks. Names are fictional. Live stays the eight-symbol basket | [Market contract](market-contract.md), [Design](design.md), [AI workflow](ai-workflow.md#m4-demo-catalog-search-and-icons) | Owner changes the catalog size or Live basket |
| DEC-032 | Markets bottom dock: Watchlist toggle left, search right, search field above the keyboard | Accepted | 2026-12-19 | Owner asked on 19 December to move search to the bottom and replace the switch with a toggle button for symmetry. Supersedes the search field and icon segments of DEC-031. Keyboard tracking uses react-native-keyboard-controller; symbols use expo-symbols | [Design](design.md), [AI workflow](ai-workflow.md#m4-bottom-dock-and-keyboard) | Owner changes the Markets controls |
| DEC-033 | iOS native bars: large title header, bottom toolbar with toolbar search on Markets, chart controls in the Stock Detail toolbar | Accepted | 2026-12-19 | Owner asked on 19 December for system Liquid Glass and its morph between screens instead of custom controls. iOS uses expo-router Stack.Toolbar, Stack.SearchBar and SearchBarSlot; Android keeps the floating dock and in-content chart controls. Supersedes DEC-032 on iOS | [Design](design.md), [AI workflow](ai-workflow.md#m4-native-toolbars-and-list-performance) | Owner changes the navigation chrome |
