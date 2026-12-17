# Mobile references · 17 December 2026

**Research archive.** See the [approved design](../design.md) for the final choices. These earlier comparisons explain the tradeoffs.

| Direction | What to look at | Small-phone tradeoff |
|---|---|---|
| List first · [Apple Stocks gallery](https://apps.apple.com/us/app/stocks/id1069512882) | Compare several symbols and prices without opening detail. Consider how easily the eye moves between rows. | More visible quotes leave less space for long names and a separate favorite control. |
| Price and chart first · [Robinhood gallery](https://apps.apple.com/us/app/robinhood-trading-investing/id938003185) | Look at the relationship between the selected price and the chart. Consider how much space to give the curve. | A larger plot competes with the full company name, status and reachable range controls. |

The approved design combines a compact list with a large detail chart.

## What the references show

Reviewed 17 December 2026 using first-party guides. These are documented interactions. We have no comparative usability measurements.

| Reference | Observation | Original proposal |
|---|---|---|
| [Apple Stocks on iPhone](https://support.apple.com/en-mide/guide/iphone/iph1ac0b1bc/ios) | The watchlist pairs identity, a small chart, price and change. Tapping a symbol opens detail. Range controls sit above the chart. | Keep the two text columns. Give long names the space a sparkline would occupy. Move ranges below the plot for thumb access. |
| [Trading 212 watchlists](https://helpcentre.trading212.com/hc/en-us/articles/360008728357-How-do-I-create-and-customise-a-watchlist) | Adding can involve choosing a destination list. Removal is available through list editing with confirmation. | With one saved set, use a visible, reversible star in both views. Skip the list picker and editing mode. |
| [Robinhood stock detail](https://robinhood.com/us/en/support/articles/viewing-stock-detail-pages/) | Users select a time interval and hold a point to see its price and time. Apple also documents single-finger inspection. | Keep only 1D, 1W and 1Y. Reserve a separate historical readout so a past value cannot be mistaken for the latest quote. |
