# Alpaca Paper and IEX · private access check

**17 December 2026, 06:01–06:04 New York time (18:01–18:04 ICT).** This is a single pre-open observation using the owner's Paper credentials. The [provider review](alpaca-iex.md) covers published terms. Successful responses establish access to the tested resources only. They do not establish the subscription name, redistribution rights or behavior during active trading.

## Method and evidence

Used temporary in-memory Python HTTP requests and Node WebSocket probes. Read credentials locally outside the project. No account details, trading actions, stored responses, captured market values or CI fixtures. Only aggregate checks are recorded. The basket was AAPL, MSFT, NVDA, AMZN, GOOGL, TSLA, META and NFLX. Explicitly requested IEX and split-adjusted historical bars. Followed pagination tokens and converted UTC timestamps to America/New_York.

| Probe | Observation | Consequence |
|---|---|---|
| Paper clock and calendar | HTTP 200. The regular session was closed. Next open 09:30 ET, close 16:00 ET. The trailing year included 251 sessions and two early closes. | The schedule and last trade time are independent. Use the calendar for each date. |
| Active US equities | Eight distinct IDs and eight names. Four names exceeded 30 characters. | The approved compact layout needs truncation and a full detail name. |
| Snapshots and latest trades | All eight had trade, quote, minute, daily and previous daily records. Trade ID, price and timestamp matched the latest-trades endpoint for all eight. All previous closes were positive. At least one latest price had more than two decimal places. | Preserve precision. Compare before rounding. A previous bar alone cannot establish a valid baseline. |
| Session eligibility | Three of eight latest trades were after the regular session and differed from the daily close. The other five matched. The newest raw trade from the last regular minute matched seven closes. Excluding condition I matched eight in that sample. | Filter session and trade conditions independently. This sample does not establish the full eligibility matrix. Never replace a missing eligible trade timestamp with a scheduled close. |
| Logos | All eight logo requests returned HTTP 403 with a subscription-related response. | Use original monograms or separately permitted marks. No upgrade needed to test quotes. |
| Rate headers | The market data history responses reported a limit of 200. Clock and calendar reported 1,000 and the assets response reported 200. | Treat each as an observed header. No saturation test or inference of independent quotas. |
| IEX WebSocket | Three sequential connections authenticated and acknowledged all eight symbols on trades, bars, updated bars, corrections and cancellations. No market messages during the short observation windows. | Subscription and fresh connections verified. Live ticks, uninterrupted recovery and ordering remain unverified. |
| Alpaca test WebSocket | Two synthetic trade events passed basic field checks on the test endpoint. | Confirms message parsing only. This is separate from IEX evidence. |
| Recent bars and trades | HTTP 200 for the most recent 15 minutes. No trades or minute bars. The earlier 15-minute control window also had no bars. | A closed-session empty response cannot establish recent-data freshness or delay. |

## Chart probes

| Range | Input | Result |
|---|---|---|
| 1D | Dec 16, 2026 regular session, one-minute bars | 3,109 bars across eight symbols in one page. Each had 380–390 bars. Eleven possible buckets had no bar. |
| 1W | Dec 10–16, 2026, first open through last close, 15-minute bars | Two pages, 1,153 bars. Removing 113 outside regular hours left 130 per symbol. All 1,040 regular OHLC records matched aggregation from one-minute bars. |
| 1Y | Dec 17, 2025 through Dec 16, 2026 inclusive, daily bars | 2,008 bars in one page, 251 for each symbol. |

Within each returned series the timestamps increased strictly. All OHLC values were positive and the high and low enclosed the open and close. Snapshot daily and previous closes agreed with the final two adjusted daily closes in this sample. This does not test an actual split.

For 39 of 40 symbol-days in the weekly window, daily OHLC matched regular-session intraday aggregation. One low and close differed on Dec 14. The cause is unresolved. Do not assume a provider daily close and the last minute close are interchangeable.

For one symbol (AAPL), independently aggregating 15-minute and 30-minute bars by calendar session reproduced all 251 provider daily OHLC records. A six-page safety cap initially returned incomplete results. A repeat to token exhaustion took ten pages per interval, even though each result contained fewer than 10,000 bars. The follow-up below explains why this single-symbol agreement does not guarantee regular-session coverage. Request year history only on demand for the selected instrument.

## Open-session check · 17 December 2026

The scheduled 21:50 ICT check used the same basket, Paper credentials and explicit IEX feed. The Paper clock reported open at 09:50 ET. The calendar confirmed regular trading from 09:30 to 16:00 ET on Dec 16 and 17. Temporary Node HTTP and WebSocket probes retained data only in memory. Results below are aggregate observations of the provider and local network.

### Recent history and baseline

- **09:36–09:51 ET, end exclusive.** All 120 completed one-minute buckets were present, 15 per symbol including the 09:50 minute. OHLC bounds passed and raw and split-adjusted OHLC matched in all 120. This account could access recent IEX history without a blanket 15-minute delay in this sample. No SIP entitlement was tested.
- **09:21–09:36 ET control.** The earlier window crossed the open. Of 53 bars, five preceded the session. The remaining 48 covered all six regular minutes for eight symbols. Filter by calendar before checking for gaps. Preserve the missing buckets recorded before open.
- **Snapshot.** All eight latest trades were in session. All eight current daily bars were dated Dec 17 and the prior bars Dec 16. Each prior close was positive and matched both the split-adjusted daily close and the last regular minute close for Dec 16.
- **Discrepancy check.** Repeating Dec 14 reproduced one low and close discrepancy between regular minute aggregation and daily OHLC under both raw and split adjustment. The eight daily bars agreed across adjustment modes. Changing that option alone did not resolve the discrepancy. Neither sample validates an actual split.

### Stream measurements

Both connections acknowledged trades, bars, updated bars, corrections and cancellations for all eight symbols. One subscription request per connection, two acknowledgements in total. Counts below are received trade events before condition filtering, by local receipt time. Windows are half-open on Dec 17, ET.

| Observation | AAPL | MSFT | NVDA | AMZN | GOOGL | TSLA | META | NFLX | Total | Median | p95 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 09:51:14.819–09:52:29.821 (75.002 s) | 115 | 95 | 585 | 109 | 111 | 91 | 162 | 40 | 1,308 | 125 ms | 178 ms |
| 09:52:34.203–09:52:52.169 (17.966 s) | 26 | 68 | 92 | 35 | 62 | 7 | 41 | 4 | 335 | 128 ms | 171 ms |

Delay is the local WebSocket message callback time minus the provider trade timestamp, at millisecond resolution. Each event in a batch shares a receipt time. Median and p95 use nearest rank across all trades in each row. No negative values were observed. One clock comparison gave a 260 ms round trip and local midpoint 8 ms behind the API timestamp. Network asymmetry and unsynchronized clocks limit precision. These are neither exchange guarantees nor measurements of Go, Expo or screen latency.

**REST overlap.** The first snapshot matched a captured trade for each symbol. For historical trades, restrict exchange times to the first receipt window with the last second excluded to reduce boundary races. All 1,284 comparable streamed trades had a REST counterpart by symbol, venue, trade ID, full timestamp, ordered conditions, price and size, including all 851 single-condition regular trades (only @) across eight symbols. No further page was indicated. This is a stream-to-REST membership check, not proof that every REST event arrived. The conservative regular subset is not a complete eligibility policy.

**Bars.** Each symbol delivered one minute bar in the first window. All eight matched REST by symbol, interval start, OHLC and volume. No updated bars, corrections or cancellations were observed. Their subscription acknowledgement alone does not validate handling.

**Controlled reconnect.** Closed the first socket intentionally and subscribed once on a new connection. The second acknowledgement arrived 3.579 s after initiating closure, including a deliberate 1.8 s pause. Buffered 51 trades over 4.964 s including a four-second collection period and snapshot fetch. For each symbol compare the newest buffered single-condition regular trade with the snapshot. Two matched exactly, one buffered candidate was older, and five had no candidate under this narrow filter. There were no newer buffered candidates or conflicting equal timestamps. All eight reconciled records had a trade and none had a timestamp earlier than the first snapshot. All eight delivered further activity in the second window. This did not prove lossless replay, a newer buffered trade beating a delayed snapshot, or application recovery.

## Recommendation and remaining evidence

Keep IEX as the preferred private integration candidate for eight stocks. These observations give no technical reason to upgrade for recent IEX bars. Keep a synthetic reviewer Demo until external rights are confirmed. Preserve session filtering, trade eligibility, pagination and separate price and chart clocks. See the follow-up below for the daily aggregation difference and one historical split. Cover newer buffered events, identical timestamps, cancellation, late bars, stale recovery and independent row updates with deterministic tests after implementation is authorized. This check made no trading requests and tested no app code.

## Follow-up · session cutoff and split basis

**17 December 2026.** These read-only IEX checks explain the Dec 14 difference above. They concern historical records and do not establish the order in which events reached live clients.

### Reproducing the Dec 14 discrepancy

For the single affected symbol, fetch the full New York date through paginated historical trades. Compare raw daily and minute bars against two independent aggregates. The sample used tape C. Of the observed combinations, regular sales and intermarket sweeps without odd-lot or extended-hours flags were the relevant daily price candidates. See [Alpaca's trade condition table](https://docs.alpaca.markets/us/docs/market-data-faq). Apply the strictest rule for each field. Do not generalize this subset to other tapes or conditions.

- Restricting by calendar time to the half-open interval from 09:30 to 16:00 ET reproduced all four OHLC fields of all 390 regular minute bars. Aggregating those minutes reproduced the session open and high of the provider daily bar, but its low and close differed.
- Two of 33,116 candidate trades occurred strictly after 16:00 in the first minute after close. They carried regular-sale conditions. Including them reproduced all four fields of the provider daily bar. The last candidate uniquely matched its low and close. The observed difference follows from the time cutoff. We cannot infer the reason for those timestamps or flags.
- Cross-check across eight symbols on Dec 10, 11, 14, 15 and 16 using the five minutes on either side of close. The last matching candidate before close agreed with the last regular minute close in 40 of 40 cases. Allowing the five minutes after close matched the daily close in 40 of 40. Only one symbol-day had a later candidate. The five-minute window is a diagnostic sample, not an extended session policy.

**Implication.** The daily bar can be valid under a different aggregation policy. Keep the calendar cutoff for the proposed regular-session viewer. Use the same rule for the previous session and the year chart. Do not allow a later print to change the regular-session price merely because it is classified as a regular sale. Reconcile corrected in-session events by event time, independently of their arrival time.

### Historical split check

[NVIDIA announced a ten-for-one split](https://investor.nvidia.com/news/press-release-details/2024/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2025/) with adjusted trading starting June 10, 2024. Compare raw and split-adjusted IEX bars by timestamp for the full New York dates of June 7 and June 10. Include extended hours here to isolate adjustment behavior from session filtering.

| Date | Matched daily / 15-minute / minute bars | OHLC field checks | Volume checks |
|---|---|---|---|
| June 7 | 1 / 27 / 315 | All 1,372 adjusted fields lay within half a cent of raw divided by ten. All were cent-aligned. Only 142 matched the unrounded quotient within 0.00000001. | All 343 equaled raw times ten. |
| June 10 | 1 / 28 / 395 | All 1,696 matched raw within 0.00000001. | All 424 matched raw. |

This supports split-adjusted history for this event. Do not apply a second factor. The observed precision is not a universal rounding rule. The check did not test an actual real-time split transition or the timing of the snapshot baseline. Suppress day change when the price basis cannot be confirmed.
