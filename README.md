# Mini Trading App

A mobile stock viewer for the Sarwa Frontend Engineer take-home. The working title is provisional. No orders, accounts or real money are involved.

**Planning baseline • 17 December 2026** — No executable build yet. This repository will contain the Expo client in `apps/mobile/` and the Go service in `server/`. The owner approved [mobile design v7](docs/design.md) and [Alpaca IEX for private Live data](docs/architecture.md). Implementation has not been authorized.

Start with the [decision register](docs/decision-register.md). It separates approved architecture from the [state management evaluation](docs/state-management.md) and protocol proposals.

## Read in order

1. [Product and acceptance criteria](docs/product.md) defines what reviewers should be able to do.
2. [Architecture decisions](docs/architecture.md) and the [repository map](docs/repository-structure.md) describe module boundaries and open technical choices.
3. [Delivery and verification](docs/delivery.md) covers TDD, security, live data and distribution.
4. [Approved mobile design](docs/design.md) includes the [screen gallery](docs/design/markets.pdf) and [editable Pen file](docs/design/markets.pen).
5. [Codex instructions](AGENTS.md) and [AI workflow](docs/ai-workflow.md) describe how work is reviewed.

The employer requests a repository link, runnable instructions, a rationale for decisions and the AI setup used. Before submission, put verified run commands, demo access, required configuration and known limitations above this reading list. Never include secrets or private correspondence.

## Next milestone

The [Alpaca Basic review](docs/alpaca-iex.md) supports the provider decision. The [HTTP and WebSocket contract](docs/market-contract.md) remains a proposal. The [private checks](docs/alpaca-check.md) confirmed live IEX events, recent minute bars and provider reconnection. Eligibility rules and external display rights remain open.

The [step-by-step implementation plan](docs/implementation-plan.md) starts with M0 contract planning and M1 native builds. The first real quote and delayed snapshot test follow in M2. TestFlight is the primary iOS channel. Implementation requires explicit authorization. No public deployment or submission has been authorized.
