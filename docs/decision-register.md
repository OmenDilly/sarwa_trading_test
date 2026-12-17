# Decision register

This is the authority for decision status. Dates record confirmation or last review. Follow the linked documents for rationale, specifications and evidence. Measurements do not imply approval. The owner confirmed the baseline below on 17 December 2026. Implementation and external actions require separate authorization.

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
