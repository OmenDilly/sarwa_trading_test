# Current task · 20 December 2026 · Da Nang

**[M7 Distribution and release documentation](implementation-plan.md#m7--distribution-and-release-documentation): preparing the employer presentation.** The owner chose on 20 December: a clean README and docs, a demo video, TestFlight plus an Android APK, and a Live check during Monday's market session.

Done in M7 ([evidence](ai-workflow.md#m7-hosted-demo-server), [delivery](delivery.md)):

- Hosted synthetic Demo server at `https://5yex.l.time4vps.cloud` (DEC-036), EAS project linked, `eas.json` with the hosted origin.
- Final device pass on the iPhone 16e, burst workload and server benchmark, client quote conflation (DEC-037), large text and narrow screens, per-ID [acceptance evidence](delivery.md#acceptance-evidence--20-december).
- Haptics (DEC-038), no loading text over the chart (DEC-039), Android R8 and phone ABIs (DEC-040). Watchlist failure alerts checked on the simulator. The shrunk APK runs on a Xiaomi Mi 6 (Android 9) against the hosted server.
- README rewritten for reviewers.
- Stale rows quieted and catalog Retry added (DEC-041). Demo GIF and screenshots in the README (`docs/media/`), cut from a simulator recording.
- Appetize fallback prepared: `dist/mini-trading-appetize.zip`, steps in [delivery](delivery.md#appetize-fallback-prepared-20-december). Uploaded by the owner; linked in the README as a fallback. APK in GitHub release `v0.1.0-review`.
- Older iOS (Appetize) uses the app header and dock instead of iOS 26 native bars (DEC-042).

Open:

- Owner: replace the `com.example` bundle identifier, run the EAS build, sign and submit to TestFlight, and share the link.
- Android APK for reviewers: build from the final commit and choose where to host it (needs owner approval to publish).

- Live with real symbols during the Monday session, with the owner's private server.
- R4/R5 on the iPhone. VoiceOver and TalkBack are deferred by the owner.

Earlier milestone notes are in the [AI workflow log](ai-workflow.md) and the [implementation plan](implementation-plan.md).
- TestFlight public group link added to the README (owner, 20 December); the build is pending Apple beta review. Reply to Sarwa drafted in Gmail, not sent.
