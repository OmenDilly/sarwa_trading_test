# Product agreement

Source of scope — Sarwa Mini Trading App brief received 16 December 2026. The labels below distinguish the employer's requirements from our choices.

## Required functionality

| ID | Given | When | Then |
|---|---|---|---|
| S1 | Instruments are available | The list opens | Each row shows company name, symbol and current price. |
| S2 | Two stocks are visible | A socket event updates one | Its displayed price changes without refreshing. The other price stays unchanged. |
| D1 | A stock is selected | Its detail view opens | The symbol, live price and historical chart belong to that stock. New prices agree across screens. |
| D2 | History is available | The user switches between 1D, 1W and 1Y | Chart and selected period agree, including after rapid switching. |
| W1 | A stock is unstarred | The user stars it | The star changes everywhere and the stock appears once in Watchlist. |
| W2 | A stock is starred | The user removes it | It disappears from Watchlist and remains in the full list. Removing the last entry shows an empty state. |

## Product decisions

See the [decision register](decision-register.md) for status and the [milestones](implementation-plan.md) for verification of each ID.

- Ship one polished mobile app. Preserve a path to a future standalone product without implementing future features.
- Use a real stock feed from the first integration. The employer permits mocks. A labeled demo with redistributable fixtures may supplement the real path for offline review or closed markets. Never silently switch between them.
- Keep favorites on the device across restarts. No sign-in or cloud sync.
- Prioritize clarity, responsiveness, low hosting cost and reliable recovery. Keep the visual system small.
- Deliver the repository with English documentation, AI configuration and repeatable evidence of testing.

## Additional acceptance checks

| ID | Scenario | Expected result |
|---|---|---|
| W3 | Restart after starring a stock | The same stock is still starred. |
| R1 | Socket disconnects | Last known values carry an explicit stale state. Reconnect restores subscriptions without duplicates. |
| R2 | A late HTTP response follows a newer quote | The older value cannot replace the newer one. |
| R3 | Market closes normally | Last price and time remain visible. Closed and disconnected are distinct. |
| R4 | History fails while prices continue | A retry is available. The live price remains usable. |
| R5 | User changes symbol or period during a request | A late response cannot replace the active series. |
| R6 | No eligible price exists | Show unavailable data, never a fabricated zero. |

## Scope boundary

Trading, portfolio, authentication, AI analysis, alerts, news, widgets, MCP product integrations, billing and separate web or Swift clients are deferred. The [approved mobile design](design.md) includes a dark default, sparklines, candlesticks and chart inspection within the three existing capabilities. These visual decisions leave the acceptance IDs and delivery priorities unchanged. Search, extra ranges, theme switching and haptics remain outside the approved design.
