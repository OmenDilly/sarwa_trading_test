# Company marks · research only

**17 December 2026.** [Design v7](design.md) uses the same compact company mark in Markets and Stock Detail. The [Paper check](alpaca-check.md) returned subscription-related 403 responses for all eight Alpaca logos. The following recommendations are provisional. No service, account, integration or third-party asset has been added.

## Recommendation

For the eight-stock catalog, evaluate LogoAPI.sh first where use of the underlying mark is permitted. It supports ticker lookup without signing up, adding a client key or adding attribution to the screen. Use an original monogram whenever a mark is missing, visually unsuitable, ambiguous or lacks clearance. For the synthetic Demo, use original fictional marks or monograms throughout. Keep the reviewer path usable offline.

Keep the nullable local markKey in the [contract](market-contract.md). Associate each approved asset with the stable instrument ID. Check the issuer and exchange manually for this small catalog, particularly GOOGL (Alphabet versus a product brand). Preserve aspect ratio and brand colors. Test legibility against the dark background at row and detail sizes. If a brand requires an incompatible treatment, use a monogram. Avoid a runtime dependency just to display eight marks.

## Free source comparison

| Provider | Published offer | Fit and constraints |
|---|---|---|
| [LogoAPI.sh ticker lookup](https://logoapi.sh/docs/logo-by-stock-ticker) | 2 million requests per month per site, no key or attribution | [Terms](https://logoapi.sh/terms) permit app display and caching for identification. No guarantee of accuracy, availability or rights clearance. Check the fallback header even on HTTP 200. |
| [Brandfetch Logo API](https://brandfetch.com/developers/logo-api) | Up to 1 million requests per month, client ID, no attribution | Supports ticker lookup. Requires direct linking under standard terms. No independent cache or offline bundle under that offer. |
| [Logo.dev](https://www.logo.dev/products/stock-ticker-logos) | [Community pricing](https://www.logo.dev/pricing) includes 500,000 monthly CDN requests and $5 monthly API credits | Token required. Free commercial use requires attribution. Load Logo CDN assets directly. Separate API results allow self-hosting under the published plan. Check the acquisition route before storing files. |
| [LogoKit Stock API](https://logokit.com/stock-logo-api) | 5,000 requests per day, 64 × 64 stock images on Free | [Pricing](https://logokit.com/pricing) requires attribution on Free and reserves server-side caching for Enterprise. Small source images may look soft on high-density screens. |

Only LogoAPI.sh was probed. Other entries are documentation comparisons. [CompaniesLogo](https://companieslogo.com/stock-logo-api/) describes a four-week trial, unsuitable as a permanent free dependency.

## Observed coverage

Three unauthenticated GET requests per symbol against logoapi.sh, using /ticker/{symbol}.svg, /ticker/{symbol}.png and /dark/ticker/{symbol}.svg?shape=square. All 24 returned HTTP 200. Standard SVG responses had SVG content types. The PNG checks inspected file signatures and dimensions. The dark square checks parsed SVG metadata and response headers. No artwork was saved or visually approved.

| Symbol | Standard PNG dimensions | Dark square response |
|---|---|---|
| AAPL | 417 × 512 | Icon |
| MSFT | 512 × 512 | Icon |
| NVDA | 512 × 512 | Icon |
| AMZN | 512 × 172 | Favicon |
| GOOGL | 501 × 512 | Icon |
| TSLA | 512 × 512 | Icon |
| META | 512 × 342 | Icon |
| NFLX | 512 × 512 | Icon |

The eight PNG bodies totaled 121,541 bytes, about 119 KiB. AMZN returned a wide wordmark in both standard formats. The dark square variant substituted a favicon. Seven of the eight square SVGs included an image element, so an SVG response alone does not establish fully vector artwork. Check output quality before selecting assets.

## Distribution review

Service access, local caching and permission to redistribute brand artwork are separate questions. [LogoAPI.sh](https://logoapi.sh/terms) leaves trademark responsibility with the user. [Apple's third-party guidelines](https://www.apple.com/legal/intellectual-property/guidelinesfor3rdparties.html) specifically restrict its logo to expressly licensed uses. Use a neutral monogram for AAPL without such clearance.

Before including third-party files in source control, an app bundle or a shared build, record the source, rights holder, permitted uses, evidence and attribution for each asset. The provider terms reviewed here do not establish blanket permission to publish the raw files in a repository. [Apple review guidelines, sections 2.2 and 5.2](https://developer.apple.com/app-store/review/guidelines/) address TestFlight and third-party content. [Google Play's intellectual property policy](https://support.google.com/googleplay/android-developer/answer/9888072?hl=en) is relevant for future store distribution. No distribution has been authorized.
