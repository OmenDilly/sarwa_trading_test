# Mobile review v7 · 17 December 2026

**Historical draft.** The [approved design](../design.md) supersedes this comparison. Page numbers refer to the original experiment.

## Inspecting a chart

Hold to select the nearest actual sample or candle. Drag horizontally to step through the series. Keep the latest quote, session change and data source visible. Move the compact readout to the opposite side of the cursor, keeping it inside the plot and clear of the selected point. Avoid flipping repeatedly near the midpoint. Release, cancel or change instrument, range or mode to clear selection. Provide an adjustable screen reader action with the same values.

- **Header** — Keep Latest price and Day change visible during inspection. A last known trade can differ from a confirmed [closing price](https://www.investor.gov/introduction-investing/investing-basics/glossary/closing-price). Keep the timestamp and session status visible.
- **Line** — A ring marks the sample. Show time and price in a compact readout. Omit a second percentage with a different baseline. Shade later data by 38% in the preview. Keep axes legible. Remove shading on release.
- **Candles** — Highlight the selected interval. Show its time and O, H, L, C values. Read out open, high, low and close in full for screen readers. Keep neighboring bodies and wicks visible for comparison. Page 3 of the cursor PDF tests dimming as an alternative.
- **Time** — Use exchange time with zone for intraday points. On 1D and 1W show date and time when available. On 1Y show the date including year for daily samples, or month and year for monthly candles. Label actual granularity. The mockups do not prescribe provider intervals.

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

The price line, area tint and endpoint follow the displayed direction. Each candle follows its own open and close. Consider Secondary for flat values. Never rely solely on hue.
