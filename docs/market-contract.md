# Mobile market data contract · v1 proposal

**17 December 2026 · design only.** This is the proposed boundary between Expo and Go. No endpoint exists yet. The [provider decision](architecture.md) approves Alpaca IEX for private Live access. The [provider review](alpaca-iex.md) separates published facts from entitlement checks. See the [repository map](repository-structure.md) for ownership of this proposed contract. The [product](product.md) and [design](design.md) remain authoritative. Use the same logical records for private IEX and synthetic Demo.

## Contract change policy

[DEC-010 and DEC-011](decision-register.md) establish versioning and contract-first development. DEC-025 covers the draft below. Before each slice, specify request, success, failure, ordering and synthetic examples. Test both Go encoding and mobile decoding against the same examples before shipping. Accept unknown additive fields, reject invalid required fields and introduce a new version for incompatible semantics. No raw provider fixtures.

## Evidence from the private account

The [pre-open check](alpaca-check.md) found extended-hours snapshot trades, an intraday versus daily mismatch and missing minute buckets. Keep separate trade and chart timestamps. Verify the session and eligibility of every candidate trade. The [Dec 14 reconstruction](alpaca-check.md#reproducing-the-dec-14-discrepancy) shows that regular-sale flags alone can include post-close events. Require both session membership and eligible conditions. Use real gaps in trends and candles. Follow page tokens to exhaustion or mark coverage partial. The logo API returned 403. Keep markKey nullable and support a local monogram.

The [open-session check](alpaca-check.md#stream-measurements) supports using a single IEX connection and a recent REST backfill. Keep full precision for trade identity. Filter by regular session before comparing minute coverage. On reconnect, a fresh snapshot supplied coverage where a narrowly filtered buffer had no candidate. Keep buffering and explicit revisions because the newer-buffer race was not exercised. Never infer a missing trade from silence alone.

## Price and time policy

- **Latest price** means the most recent eligible trade during the regular US equity session on the selected feed. Exclude bid, ask, midpoint, extended hours and prints ineligible for a last price. Validate the exact condition rules against the provider before adoption. Use a scoped historical trade lookup if the snapshot is outside the session. Never assign a bar timestamp to a trade.
- **Reference session** is the current trading day after regular open, otherwise the most recently completed session. Use the exchange calendar in America/New_York, including DST, holidays and early closes. Keep the last eligible trade and its timestamp after close. Before the first eligible print of a new session, identify any retained prior price by its actual time and suppress the new day change.
- **Day change** compares the displayed trade with the immediately preceding trading session's eligible IEX close on a comparable split basis. Amount equals price minus baseline. Percent equals 100 times amount divided by baseline. For example, $104.80 versus $106.40 gives −$1.60 and −1.50%. Never compare across feeds. Omit both changes if the baseline is absent, nonpositive, from the wrong session or affected by an unresolved action. Do not assume the snapshot's previous bar is the right date before open.
- **History** uses split-adjusted bars where validated, without dividend adjustments. For 1Y, propose aggregating calendar-filtered 30-minute bars on demand to one OHLC record per session. Use smaller bars for any bucket straddling a boundary. Cache by basis and session, follow all page tokens and signal partial coverage on gaps. Never substitute a daily bar of unverified scope. For day change use the last eligible close on the same regular-session basis. Apply split adjustment once and preserve returned precision. Do not mix raw and adjusted history. The line uses bar closes, candles use OHLC. Never replace an accepted trade with a bar close or force a chart endpoint to equal a newer trade.
- The header keeps the Day change label independent of range. Suppress values when the baseline is unavailable. Proposed line color compares the final and first comparable plotted closes for 1W and 1Y, and the latest comparable plotted close with previous close for 1D. Each candle follows its open and close. Use a neutral treatment for unknown or flat comparisons. Confirm this multi-period color rule during review.

## Shared records

Use JSON on both transports. Keys below are proposed wire names. All IDs are opaque strings. Times are UTC RFC 3339 strings preserving provider precision. Session dates are exchange-local YYYY-MM-DD. Monetary amounts and percentages are signed base-10 strings, with no currency or percent glyph. Percent values are percentage points. Calculate before display rounding. A missing value is null. An empty collection is an empty array.

| Record | Fields and meaning |
|---|---|
| Context | source (live or demo), feed (iex or synthetic), generatedAt, market, feedState (connecting, ready, stale or unavailable). Every response and pushed batch identifies its source and feed. |
| Market | state (open, closed or unknown), timeZone, sessionDate, opensAt, closesAt, nextOpenAt. Unknown schedule fields may be null. Session and connection state are independent. |
| Instrument | id, symbol, name, currency (USD), markKey (nullable local asset key). Maintain an explicit identity map. Never reuse an ID for a different issuer. Persist only IDs locally. Synthetic instruments use a separate namespace. |
| Quote | instrumentId, price, tradedAt, receivedAt, previousClose, previousSessionDate, changeAmount, changePercent, freshness (current, stale or unavailable), revision. Each record fully replaces one quote. A stale quote keeps its last known time. An unavailable quote has null price, trade time and changes. |
| Revision | epoch (opaque server generation) and version (increasing integer within the epoch for this source and instrument). Assigned by Go after reconciliation. This is unrelated to trade IDs or market timestamps. |
| Trend | instrumentId, sessionDate, asOf, points of time and close. A compact projection of session bars. Return no points for absent history. |
| Series | instrumentId, range, interval, adjustment, sessionScope, from, to, asOf, coverage (complete, partial or empty), bars. Context provides the feed and time zone. asOf is the latest data watermark, nullable when empty. |
| Bar | start, end, open, high, low, close, partial. Intervals include start and exclude end. Sort ascending with unique starts. Partial marks an unfinished interval. The maximum covers open and close and the minimum lies below or at both. |
| Problem | code, safe message, retryable, optional retryAfterSeconds and instrumentId. Omit upstream payloads, keys and account details. |

## HTTP reads

Use a required source on every request. Responses carry context and the named payload. Only allow configured IDs and ranges. The server determines the upstream feed. Mobile never sends vendor credentials. Private deployments must restrict access to the entitled user. Reviewer deployments disable live access server-side.

| GET path | Inputs besides source | Success payload |
|---|---|---|
| /v1/instruments | None | instruments, supportedRanges, availableSources. All Stocks is this bounded catalog. |
| /v1/quotes | ids, a nonempty comma-separated subset of the catalog | quotes with a revision per requested ID. Used for initial display or explicit refresh. Absent trades produce unavailable records. |
| /v1/trends | ids as above | trends for the list. Fetch independently so a sparkline failure cannot block prices. |
| /v1/instruments/{id}/history | range equal to 1D, 1W or 1Y | series with the actual interval and coverage. A successful empty series is distinct from request failure. |

**Proposed resolutions.** For 1D use one reference session at one minute. For 1W use five trading sessions at 15 minutes. For 1Y use a trailing calendar year at one trading day. Omit closed periods and preserve missing intervals. Aggregate from verified bars without crossing session boundaries. At the upstream boundary account for inclusive request ends and finish pagination across symbols. The gallery's monthly example illustrates labeling only. Use the actual bar boundaries for the cursor.

A mode switch reuses the same series. Key history by source, feed, ID, range, actual interval, scope and adjustment. Match each result to the active request generation. Switching instrument, source or range clears the old selection and prevents late responses from painting the new view. Reload affected history on correction, reconnect or a completed bar while visible. Keep history errors local.

**Failures.** Use 400 for invalid input, 403 for a disabled source, 404 for an unknown single instrument, 429 for throttling and 503 for an unavailable upstream. Return a Problem with a bounded retry hint for transient failures. A valid batch can contain missing data for one symbol without invalidating other quotes. A disabled Live choice must explain why. Never change the source automatically.

## WebSocket lifecycle · /v1/stream

Use one mobile connection for the selected source. One Go process owns the upstream subscription set. Use two IDs for the M2 proof. From M3 subscribe to the entire eight-instrument catalog so opening detail and changing filters never duplicate subscriptions. A transport disconnect immediately marks retained values stale on the phone even if the server cannot notify it.

| Direction | Message | Contract |
|---|---|---|
| Client to Go | subscribe | subscriptionId, source, instrumentIds. Send the full desired set. Repeating the identical request is idempotent. Replace the set with a new ID on change. |
| Go to client | snapshot | subscriptionId, context and full quotes for all accepted IDs. The first snapshot acknowledges the set and establishes its epoch. Do not send deltas before it. |
| Go to client | quotes | subscriptionId, context and one or more complete changed quotes. No dependency on receipt of intermediate ticks. |
| Go to client | status | subscriptionId and context on feed or session transition, including upstream loss. A ready signal alone does not clear stale values. |
| Go to client | historyChanged | subscriptionId, context, instrumentIds and affected interval when known. Invalidate relevant trends and series. Coalesce notifications by bar, not by trade. |
| Go to client | error | subscriptionId when known and Problem. Report rejected sets explicitly. Preserve an existing accepted set until replacement succeeds. |

**Ordering and recovery**

1. Go connects, authenticates and verifies the upstream subscription. Buffer trades while fetching the initial snapshot. Bound the buffer and each client queue. Drop the attempt and resync after overflow. Avoid simultaneous upstream reconnects.
2. Reconcile by instrument and feed using source event identity, conditions, session and event time. Reject known duplicates and older ordinary trades. Never sort prices by magnitude. A trade ID is not a global sequence. If two conflicting prints cannot be ordered or a correction or cancellation affects the displayed trade, mark stale and reconcile against authoritative records. Invalidate affected history. Do not assign a newer version merely because an HTTP response arrived later.
3. Publish the accepted state, then later revisions. Go quotes may batch complete display replacements per ID after reconciliation. Preserve control and correction ordering. Never construct bars from conflated data. The client accepts a higher version only within the active epoch and source. Equal versions with identical values are idempotent. Conflicting values at the same revision require resynchronization. HTTP may seed an empty view provisionally before the first snapshot. Never use HTTP to clear a recovery state. Route all quote reads through the same merge function outside the history cache. Only a current connection's snapshot can switch epochs. Reject old request generations, sockets and subscription IDs. Never compare versions across epochs. If authority is uncertain, retain stale status and request a new snapshot.
4. After loss or background return, use bounded backoff with jitter, restore the desired set once and wait for a reconciled snapshot. A new upstream generation requires a fresh snapshot for connected clients. Distinguish transport liveness from sparse trading. Do not infer a disconnect from a quiet IEX symbol. Resume with explicit freshness per instrument.
5. On source change, discard the old connection and segregate all state including cached charts. Demo uses a synthetic clock and the same event semantics. No provider dependency for Demo. Watchlist membership stays local. No orders, accounts or favorites endpoints.

## First deterministic checks once implementation is authorized

| IDs | Synthetic scenario and expected result |
|---|---|
| S1, S2, R2 | ATLS version 7 at 104.80 and KITE at 218.92. ATLS version 8 arrives at 105.10 before delayed HTTP version 7. Keep 105.10. Accept a later version 9 at 104.60. KITE stays unchanged. Test the same race inside Go before version assignment. |
| R1, R3, R6 | Disconnect at close, reconnect twice and restart Go. Retain last trade time, separate stale from closed, establish a new epoch, avoid duplicates and never fabricate zero. |
| D1, D2, R4, R5 | Switch source, symbol and range with old responses pending. Retry a failed chart while quotes continue. Verify a corrected candle, a missing interval and an early close. |
| W1, W2, W3 | Save once, restart, remove the last item and return to All Stocks. No additional provider subscription or stored price. |

Add synthetic boundary cases for a regular-sale print just after close, a valid in-session correction received after close, an early close and a split where adjusted prices differ from unrounded division.

See [controller transitions](state-management.md) for client recovery and provisional limits. Open checks include the precise last-trade eligibility matrix, correction reconciliation, confirmed previous-close basis across corporate actions, cache lifetime and retry thresholds. Resolve them with permitted evidence before claiming live correctness.
