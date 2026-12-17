# Working agreement for Codex

Read [README](README.md), the [decision register](docs/decision-register.md), [product requirements](docs/product.md), [architecture](docs/architecture.md) and [implementation plan](docs/implementation-plan.md) before architectural changes. The register governs status. External skills and Obsidian notes are references only. Surface conflicts and retain accepted decisions until the owner explicitly changes them. Record approval, rationale and affected links together. Define versioned contracts and synthetic examples before implementing a new boundary. Follow the current user request. The planning baseline permits documentation only until implementation is requested.

- Write all repository content, code comments, tests, prompts, branch names and Conventional Commits in English.
- Keep the three MVP capabilities fixed. Distinguish accepted decisions, proposals and measurements. Record changes and reasons in the same patch.
- Use test-driven development for behavior. Identify an acceptance ID, write a failing test, confirm the intended failure, implement the minimum change, then refactor and rerun. Never weaken a test to hide a regression.
- Keep external dependencies behind narrow boundaries. Verify new packages against primary documentation and the actual build. Avoid speculative infrastructure.
- Keep provider tokens, Apple credentials, personal data, private emails and restricted market data out of the repository and AI prompts.
- Use deterministic fixtures in CI. Real provider checks must be explicit and separate. Never claim a check passed without running it.
- Record material AI assistance in docs/ai-workflow.md. Include portable project rules and prompts actually used. Do not copy private global configuration.
- Before handing off, report changed files, checks run, limitations and remaining risks. Obtain explicit authorization for paid actions, public distribution and employer submission.
