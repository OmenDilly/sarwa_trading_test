# Mobile review v6 · 17 December 2026

**Historical draft.** The [approved design](../design.md) supersedes this comparison. Page numbers refer to the original experiment.

## Inspecting a chart

Hold to select the nearest actual sample or candle. Drag horizontally to step through the series. Keep the latest quote, session change and data source visible. Move the compact readout to the opposite side of the cursor, keeping it inside the plot and clear of the selected point. Avoid flipping repeatedly near the midpoint. Release, cancel or change instrument, range or mode to clear selection. Provide an adjustable screen reader action with the same values.

- **Line** — Mark the price with a ring. Show the timestamp, historical price and signed change from that price to the latest eligible quote. Calculate “Since then” as (latest / selected − 1) × 100%. Suppress it for missing, zero or incompatible values, including different adjustment bases. The header percentage keeps its session baseline.
- **Candles** — Highlight the interval without covering the wick. Show the interval and Open, High, Low and Close. Use actual interval boundaries. Do not invent OHLC from a line.
- **Time** — Use exchange time with zone for intraday points. On 1D and 1W show date and time when available. On 1Y show the date including year for daily samples, or month and year for monthly candles. Label actual granularity. The mockups do not prescribe provider intervals.
- **Example** — A selected $103.60 and latest $104.80 give +1.16% since selection. A $106.40 previous close gives −1.50% for the session. Both can be true.

## Screens and platform notes

Markets uses bottom All Stocks and Watchlist controls. Keep compact rows with logo, ticker, single-line company name with ellipsis, sparkline, price, signed daily change and independent star. Show the full company name on detail. Preserve the filter and list position on return. Keep Demo / Live selection on Markets and identify simulated data on detail. Show normal closure and last price time in a neutral strip. A shared time requires matching timestamps. Label stale quotes separately.

Keep the chart type icons and 1D, 1W and 1Y within thumb reach. Give each an accessible name and selected state. Use tabular figures and avoid price flashes. Verify large text, contrast, reduced motion, screen reader navigation and gesture conflicts on device.

- **iOS** — System tab bar, native back and favorite toolbar buttons, plain favorite toggles in rows and segmented pickers for source, chart type and range. Let the OS handle Liquid Glass, interaction feedback, reduced transparency and older appearances. Pen glass is a visual approximation.
- **Android** — Material 3 single-choice segmented controls for filters, source, type and range. Use favorite icon toggles, top app bar Up and system Back. The bottom filter switches two subsets of one list.

## App colors

Edit the shared Variables in Pen. Keep swatches linked. Company marks have independent colors.

| Variable | Hex | Use |
|---|---|---|
| Canvas | #0C1018 | Background |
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

The price line, area tint and endpoint follow the displayed direction. Each candle follows its own open and close. The signed historical comparison has its own color. Consider Secondary for flat values. Never rely solely on hue.
