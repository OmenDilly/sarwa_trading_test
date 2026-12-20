# Approved mobile design · v7

**Owner approval · 17 December 2026.** This record covers Markets, Stock Detail and the on-device Watchlist in the [product agreement](product.md). Approval covers design only. M1 is limited to the foundation shell.

[View the 20-page PDF](design/markets.pdf) · [Edit the Pen document](design/markets.pen) · [Review the research archive](design-review/README.md)

The gallery uses fictional instruments, illustrative prices and static controls. The editable source preserves the selected v7 frames. The comparison with dimmed candles was removed. Earlier experiments and prompts are historical records.

| View | iOS pages | Android pages |
|---|---|---|
| Markets with All Stocks and Watchlist | 1–2 | 10–11 |
| ATLS falling line, ATLS candles, KITE rising line | 3–5 | 12–14 |
| Hold on a 1D line and a 1D candle | 6–7 | 15–16 |
| Hold on a 1W line and a 1Y candle | 8–9 | 17–18 |
| Shared palette and native control notes | 19–20 | 19–20 |

See [DEC-007](decision-register.md) for decision status and [M3–M5](implementation-plan.md) for device verification.

## Markets and Watchlist · S1–S2, W1–W3

- Start on **All Stocks**. Keep **Watchlist** next to it at the bottom for thumb access. Both filters share one screen and one list ([DEC-029](decision-register.md)). Both display the same instruments and prices. Preserve the filter and scroll position when returning from detail.
- Switching to Watchlist fades out unsaved rows and glides saved rows that are on screen to the top. Saved rows off screen, or every saved row when the list is scrolled, fade in instead of flying in from below. Returning to All Stocks glides saved rows back and fades the others in. Removing a star in Watchlist fades that row out and closes the gap. A pressed row shrinks slightly instead of dimming. Reduce Motion disables all of it.
- iOS ([DEC-033](decision-register.md)): Markets uses a native large title with Demo/Live on the right, and a native bottom toolbar with the Watchlist star on the left and system search on the right (SearchBarSlot). Stock Detail's bottom toolbar holds Line/Candles on the left and the range on the right, so UIKit morphs the glass items on push and pop.
- Android: Markets has a floating bottom dock of system SwiftUI buttons with the Liquid Glass style (`.glass`, circle), bordered before iOS 26 and flat on Android ([DEC-032](decision-register.md)). Left: the Watchlist toggle, a star that turns filled yellow when only saved stocks are shown. Right: search. Search opens a glass field across the dock with a close button, focused at once. The dock rides on the keyboard. Closing clears the query; an empty field also closes when the keyboard hides.
- Search matches a symbol prefix or any part of the company name and fades out rows that do not match. An empty result names the query.
- Symbols come from expo-symbols: SF Symbols on iOS, Material Symbols on Android.
- Stock Detail chart modes use `chart.line.uptrend.xyaxis` for Line and `chart.bar.fill` for Candles. SF Symbols has no candlestick glyph.
- Stock Detail 1D places bars on the session clock, 9:30 to 16:00 ET: the line grows rightward and the rest of the day stays empty. Labels mark open, midday and close. 1D candles are five minutes wide. 1W and 1Y fit the observed bars to the width ([DEC-030](decision-register.md)).
- The row sparkline shows today's regular session from the shared 1D series, ends at the live price and takes the color of the printed daily change.
- Keep the **Demo / Live** source selector at the top of Markets. The source applies across screens. Identify simulated data with **Demo** on detail. Never switch sources silently. Live identifies the feed, not whether trading is open or a quote is fresh.
- Each compact row reads left to right from company mark to ticker and name, mini chart, right-aligned price and signed daily percentage, then a separate favorite star. Omit column headings. Keep the name on one line with an ellipsis at default size. Show the full name on detail and expose it to screen readers.
- Use stable numeric widths. Update only the affected quote without moving the row or flashing its background. A sparkline provides recent direction without opening detail. Avoid drawing an invented trend when history is unavailable.
- Tapping a row opens Stock Detail. Tapping the star changes only the saved state. Filled yellow means saved. An empty outline means unsaved. Keep both screens synchronized, avoid duplicates and persist locally across restarts. Removing the last favorite shows an empty Watchlist with a route back to All Stocks.

## Stock Detail · D1–D2

Keep Back, the source indicator and the star above the company identity. Show **Latest price** above the large quote. Pair the signed amount and percentage with the selected range: **Today** for 1D, **Past week** for 1W and **Past year** for 1Y. Owner review on 18 December 2026 replaced the fixed Day change label. The quote can be the last known trade after hours. The timestamp and session strip explain its context. Use a verified comparison baseline for the daily change.

Give the plot most of the remaining space. Show subtle grid lines, price labels at right and time labels below. Group the **Line** and **Candles** icons at bottom left and **1D / 1W / 1Y** at bottom right, above the safe area. Show the selected mode and period. The initial reference is Line with 1D selected. Keep both choices independent. Do not display an earlier series under a new symbol or period.

The line, translucent area and endpoint use Gain or Loss according to the change shown for the selected range per the [period review](ai-workflow.md#m4-period-review). The area lights up after the line finishes drawing. Each candle uses its own opening and closing prices. Preserve signed text alongside color. Session change, historical selection and individual candle movement represent different comparisons.

### Holding and dragging

Hold to select the nearest real sample or interval. Drag horizontally to move the cursor. Keep the latest quote, daily change and market status visible. Put the small readout in free plot space near the selection, away from the finger, selected mark and axes. Avoid repeated side changes near the midpoint. Clear it on release, cancellation or a change of symbol, source, range or chart type.

| Mode | Selection and readout | Treatment of later data |
|---|---|---|
| Line | Vertical guide and ring on the sample. Show timestamp and price only. The second percentage was dropped because its baseline was unclear. | Shade only the plot to the right of the cursor with Canvas at 38% opacity. Keep the earlier line and axes legible. Restore full brightness on release. |
| Candles | Highlight the selected interval with a narrow band and guide. Show the interval and O, H, L, C in two compact rows. | **Never dim later candles.** Keep neighboring bodies and wicks equally visible so their ranges are easy to compare. |

For 1D and intraday 1W samples show the date, time and exchange time zone. Show interval boundaries for intraday candles. For 1Y show the date with year for daily samples or month and year for monthly candles. Follow actual data granularity. The examples do not set feed intervals. Never infer candle highs and lows from line samples. Provide accessible stepwise inspection and announce open, high, low and close in full.

## Fixed headers and scrolling

Owner review on 18 December 2026 clarified [DEC-007](decision-register.md). Keep Markets, the source selector and the session strip visible when the virtualized stock list scrolls. Keep Back, source and favorite in a fixed navigation bar. Allow detail content to scroll when needed. Lock parent scrolling during active chart inspection and release on cancellation or completion. [Implementation evidence](ai-workflow.md#m4-owner-review).

## Native controls

The interaction model is shared. Use platform controls and respect system feedback, accessibility settings and safe areas. Pen approximates appearance. Its glass effects, glyphs and status bars are illustrative.

| Control | iOS | Android |
|---|---|---|
| All Stocks / Watchlist | Native segmented picker floating on Liquid Glass at the bottom | Bottom Material 3 single-choice segmented buttons on an opaque bar |
| Demo / Live, chart mode, period | Native segmented pickers | Material 3 single-choice segmented buttons |
| Back | System navigation button and back gesture | Top app bar Up action and system Back |
| Row favorite | Plain native star toggle with independent hit area | Material 3 icon toggle button |
| Detail favorite | Native toolbar favorite button | Top app bar icon toggle button |

On supported iOS versions let the system render Liquid Glass for navigation and controls. Keep the content layer clear of permanent glass around each row star. Respect Reduce Transparency and the standard appearance on older versions. Android uses Material surfaces. Two filters do not need a three-to-five destination navigation bar.

References reviewed 17 December 2026 include [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Apple system controls](https://developer.apple.com/videos/play/wwdc2025/323/), [Android segmented buttons](https://developer.android.com/develop/ui/compose/components/segmented-button), [icon buttons](https://developer.android.com/develop/ui/compose/components/icon-button) and [navigation bars](https://developer.android.com/develop/ui/compose/components/navigation-bar).

## Visual system

Dark is the default. Edit **Variables** in Pen to change every linked screen and the App colors swatches. Keep company mark colors independent. One Accent replaces the earlier Active and Accent split. Favorite has its own role. There is no fixed Chart color.

| Variable | Hex | Use |
|---|---|---|
| Canvas | #000000 | Background. Pure black after owner device review (Pen keeps #0C1018). |
| Text | #F3F6FF | Primary text and cursor ring |
| Secondary | #9CAAC1 | Metadata and cursor guide |
| Divider | #232D3D | Separators and grid |
| Control | #1C2638 | Status strip, readout and controls |
| Accent | #0066FF | Selection and navigation |
| OnAccent | #FFFFFF | Foreground on accent |
| Favorite | #FFC71F | Saved stars |
| Outline | #7D8DA9 | Unsaved stars |
| Gain | #41D8A4 | Positive changes and rising candles |
| Loss | #FF7789 | Negative changes and falling candles |

The reference frames are 402 × 874 design units. The list uses a 34-unit heading, 17-unit ticker and price, 12-unit secondary name and 14-unit change. The detail quote is 48 units. The line readout is 134 × 54 and the candle readout is 158 × 69. Inter and Roboto illustrate the hierarchy. Preserve platform text scaling and tabular figures. Adapt the layout for large text instead of locking these dimensions. Keep motion restrained and respect reduced motion.

## Data states and verification

| Scenario | Expected experience |
|---|---|
| Normal close · R3 | Neutral strip with moon, **Market closed**, date, last quote time and zone. Keep price and history visible. Use a shared list time only if it applies to every quote. |
| Disconnect or late data · R1–R2 | Mark retained quotes **Stale** with their last update time. Keep closure and connectivity distinct. Clear stale status only after recovery. Never roll a quote back. |
| Loading, unavailable history or failure · R4–R5 | Keep the quote and favorite usable. Show loading, empty history or a retry action within the selected chart area. Ignore late results for previous selections. |
| No eligible price · R6 | Show unavailable data. Never fabricate a zero, a percentage or a price path. |

**Still to verify in later slices.** [ADR 004](architecture.md) selects Alpaca IEX for private integration. Verify session rules, comparison baselines and actual bar intervals in the app. Test narrow screens, long names, large text, contrast, screen readers, native targets, one-handed reach and system gestures on devices. Check selected states and accessible names for icon-only controls. The gallery contains design references only. Device screenshots, runtime tests and performance measurements are pending.
