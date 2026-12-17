# Alpaca Basic and IEX · feasibility review

**17 December 2026 · documentation review.** See the separate [private access results](alpaca-check.md) for measured coverage and remaining gaps in [M0 and M2](implementation-plan.md). The owner accepted Alpaca IEX for private Live use in [ADR 004](architecture.md). See the [proposed app contract](market-contract.md).

## Decision and limits

Use Basic for a private, single-user integration with a small catalog of US stocks. It has documented sources for the three MVP capabilities. It cannot promise the market-wide last price, a trade every second, complete candles for every interval, logos or permission to serve reviewers. Keep reviewer builds on original synthetic Demo data until distribution rights are confirmed. No paid plan is recommended at this stage.

## Published limits and implications

| Area | Evidence from Alpaca | Implication for this project |
|---|---|---|
| Account | [Trading API plans](https://docs.alpaca.markets/us/docs/about-market-data-api) list Basic at $0 and Algo Trader Plus at $99/month. [Paper Only](https://docs.alpaca.markets/us/docs/paper-trading) grants IEX data access. | Start with Paper credentials held only by Go. In our UI Live means a real feed, independent of brokerage account type. No trading or funded account is needed for the proposed check. |
| Coverage | [Market Data FAQ](https://docs.alpaca.markets/us/docs/market-data-faq) distinguishes IEX, a single exchange, from consolidated SIP. | Label the feed IEX. Prices, volume, previous close and update frequency can differ from other apps. A listed stock may have no eligible IEX trade in a given interval. |
| Streaming | [Basic equities](https://docs.alpaca.markets/us/docs/about-market-data-api) allow 30 symbols. The [stream guide](https://docs.alpaca.markets/us/docs/streaming-market-data) says one connection per endpoint is common and documents errors 405, 406 and 407. | Budget one upstream connection for the service. Start with eight liquid stocks matching the gallery density. All Stocks means the supported catalog. Count the union across views. Verify simultaneous trade and bar channel limits before expanding. |
| REST | [Basic equities](https://docs.alpaca.markets/us/docs/about-market-data-api) list 200 historical requests per minute and history since 2016. [Historical bars](https://docs.alpaca.markets/us/reference/stockbars) return up to 10,000 records per page across symbols, ordered by symbol first. | Share a rate budget, batch symbols, cache results and follow every next page token even on short pages. Respect rate headers and 429. The historical limit is not an entitlement for every API. A recent listing may have less than a year. |
| Recent history | The plan table flags the last 15 minutes. The [FAQ](https://docs.alpaca.markets/us/docs/market-data-faq) ties that cutoff to historical SIP without the appropriate subscription. [Bars](https://docs.alpaca.markets/us/reference/stockbars) describe an end time based on feed entitlement. | Explicitly select iex on each v2 stock request. Expect recent IEX data subject to account verification. Test an explicit current end time. Never silently splice delayed SIP into live IEX. Do not assume a Paper Only account can use SIP. |
| Distribution | [Alpaca support](https://alpaca.markets/support/redistribute-alpaca-api) says API data cannot be redistributed. The [customer agreement](https://files.alpaca.markets/disclosures/library/AcctAppMarginAndCustAgmt.pdf) references additional data agreements. | Treat shared TestFlight, APK, hosted endpoints, screenshots and recorded fixtures as distribution risks. Keep real data private to the entitled user. Confirm applicable terms before external display. Purchasing broader feed coverage alone does not demonstrate permission. |

## Mapping to design v7

| Need | Candidate provider input | Constraints |
|---|---|---|
| Company name, ticker, favorite identity | [Assets](https://docs.alpaca.markets/us/reference/get-v2-assets-1) and [asset examples](https://docs.alpaca.markets/us/docs/working-with-assets) | Filter active US equities through a server allowlist. Map vendor identity to stable app IDs. Inspect legal names for display quality. Watchlist membership is local. |
| Company mark | [Logos](https://docs.alpaca.markets/us/reference/logos-5) | Endpoint existence does not prove Basic entitlement or logo usage rights. Use an original monogram if unavailable. No separate logo service required. |
| Initial prices and change | [Multi-symbol snapshots](https://docs.alpaca.markets/us/reference/stocksnapshots-1), [latest trades](https://docs.alpaca.markets/us/reference/stocklatesttrades-1) and [historical trades](https://docs.alpaca.markets/us/reference/stocktrades-1) | A snapshot has trade, quote, minute and daily bar information. Check timestamps and comparison dates. Latest trade filters exclude some prints including odd lots. A bid or ask is not a trade. |
| Price updates | [Stock stream](https://docs.alpaca.markets/us/docs/real-time-stock-pricing-data) at wss://stream.data.alpaca.markets/v2/iex | Use trades for prices. Handle arrays, conditions, corrections and cancellations. No documented global replay cursor was found. Test REST and stream agreement. |
| Session strip | [US clock](https://docs.alpaca.markets/us/reference/legacyclock) and [calendar](https://docs.alpaca.markets/us/reference/legacycalendar) | Use actual trading days and early closes. Keep last trade time distinct from scheduled close. Verify access through the Trading API separately from data endpoints. |
| Sparklines, lines, candles and cursor | [OHLC bars](https://docs.alpaca.markets/us/reference/stockbars), [streamed and revised bars](https://docs.alpaca.markets/us/docs/real-time-stock-pricing-data), [bar construction](https://docs.alpaca.markets/us/docs/market-data-faq) | Reuse one bar series for the line and candles. Late trades can revise a minute. Bars can include extended hours. Filter sessions, preserve gaps and do not infer OHLC from close samples. |

## Estimated budget, not a measurement

For eight symbols, one assumed full 390-minute session has at most 3,120 one-minute buckets. A single batch can fit the 10,000-record ceiling. Five such sessions for all eight would be 15,600 buckets, so request weekly detail on demand. A cold list targets one snapshot batch and one minute-bar batch plus shared metadata, calendar and any backfill or pagination. Switching to Watchlist or changing chart type should reuse data. Never poll per row or per trade. Cap aggregate historical traffic below the published quota, leave retry headroom and verify actual headers.

## Private verification checklist

The [private checks](alpaca-check.md) support IEX for the initial basket. The active session yielded all 120 recent minute bars and 1,284 stream-to-REST matches. Both connections acknowledged all eight subscriptions per channel. This is measured access for one account. Logo access was denied. The following checklist remains the reference for unresolved cases.

Run only in a separate authorized private check. No secrets, raw responses or restricted values belong in the repository, AI prompts or CI. Keep redacted results such as status, count, age, entitlement, document date and pass or failure reason.

1. Confirm account type, plan, intended use and permissions. Check two liquid symbols through assets, calendar, clock and an explicit IEX snapshot. Check logo access separately if needed.
2. During an open session compare recent IEX REST trades, snapshot and live stream after matching conditions. Verify trade identity, timestamps, observed subscription acknowledgments, corrections handling and a reconnect. Distinguish lack of trades from auth or feed failure.
3. Request recent one-minute bars with an explicit current end and a control window ending more than 15 minutes earlier. Record newest complete interval, gaps, paging and rate headers. Repeat for five sessions and one year. Check daily boundaries, previous close, splits and regular-session agreement.
4. Verify source and freshness labeling after close, at the next open and after an interrupted connection. Cover rare cases with synthetic fixtures when they cannot be observed. Record which checks remain unobserved.
5. Verify applicable rights before any expansion beyond the approved private environment. If the real path is blocked, keep it visible as an open risk and evaluate an alternative. A working Demo cannot satisfy the real-feed check.
