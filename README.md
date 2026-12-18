# Signal · Multi-Model Stock Research Hub

A bilingual Next.js App Router, TypeScript and Tailwind CSS research dashboard. Compare Gemini 4 Neon and GPT 6.3 Astra across cybersecurity and all-sector shortlists. The interface starts in Norwegian Bokmål. The header switch saves the language locally.

## Local development

Use Node.js 24 or newer and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. Stock links use URL fragments such as [Rubrik](http://localhost:3000/#RBRK). No API keys are required.

## Prices and charts

The explorer covers 20 stocks, seven shared picks and four ranked shortlists. Filter by model or sector and search the research text. More filters offers the research round, bucket and top-three membership. Sort by daily change, change from the research baseline or price in either direction. Click a stock to inspect daily bars with a pointer, touch or the left and right arrow keys.

- `GET /api/quotes` returns a `quotes` array in research order. Each entry includes the price, previous close, daily change and percentage, exchange, market state, currency, provider, Unix timestamp in seconds, baseline, baseline delta and one month of daily closes.
- `GET /api/history/NVDA?range=6M` returns daily OHLC and volume when available. The return measures the percentage change from the first valid close in the requested series to the last. Use one of `1M`, `3M`, `6M`, `YTD` or `1Y`. The route returns HTTP 400 for an unknown ticker or a missing, repeated or invalid range. Only exact uppercase symbols from [app/data.ts](app/data.ts) are accepted.

The default feed uses the Yahoo Finance chart endpoint on query1 with a retry on query2. The server limits concurrent requests to five per feed instance and times out each upstream attempt after 3.5 seconds. Successful responses are cached for two minutes in memory and allow shared caches to serve stale data for another five minutes during revalidation. The dashboard refreshes every two minutes while visible. Manual refresh also respects server caches. Trade times use Europe/Oslo. The header shows the latest trade across the feed and each detail panel shows its own timestamp. Quotes may be delayed and may show the previous session outside regular hours.

For optional Finnhub quotes, copy [.env.example](.env.example) to `.env.local` and set `FINNHUB_API_KEY`, or configure that server-side variable in Vercel. Restart the server after changing it. Keep credentials out of source control and client variables. Yahoo still supplies the charts and session metadata. If Finnhub fails, the server uses Yahoo quotes.

When quotes are unavailable the affected stocks show the December 17, 2026 research baseline. Missing returns and history stay empty. The server keeps degraded results in memory for ten seconds and sends `Cache-Control: no-store`. The source ranges for NET, NTSK and SAIL remain visible in the detail panel. Price sorting and baseline comparisons use their midpoints.

## Verification

- `npx tsc --noEmit` checks TypeScript and `npm run lint` runs Oxlint with React and Next.js rules.
- `npm test` checks the original research, bilingual copy, request validation, feed normalization, calculations, caching and provider failures with mocked upstream responses.
- `npm run build` type-checks and generates the production site.
- `npm run smoke` runs against the completed build using locally installed Google Chrome in headless mode at 320, 375, 820 and 1440 px. It needs network access for real quotes and charts, then replays fallback responses. It checks both languages, filters, ranges, touch and pointer inspection, horizontal overflow and console errors.
- `npm start` serves the production build.

## Research methodology

The research inputs are four supplied model reports for the December 17, 2026 market snapshot. The app summarizes their theses and reproduces their figures without independent market verification. Open a company to follow its original T3 threads (access may be required) and available company or filing links. Only market prices and chart history update. The original research stays fixed. Research only — not financial advice.

- [Gemini cybersecurity](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3A60cf6e9a-08e3-4b9b-9335-000180718d2d) and [Astra cybersecurity](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3Af6a68917-b989-4b63-9828-d313d010ff9a)
- [Gemini all-sector](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3Afbe45b28-7da8-453a-83d3-c622a4be570c) and [Astra all-sector](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3Af636e1b9-806c-4a9b-ae13-5429ec8d5ab4)

The cybersecurity table prioritizes Astra’s cited Finnhub closes and retains Gemini’s divergent estimates. NET, NTSK and SAIL only have approximate ranges and no direct filing links in the supplied report. OKTA has no reported market cap. Gemini mentions SentinelOne in passing, so only Astra receives pick credit.

Quarterly growth compares the latest reported quarter to the prior-year quarter. Trailing growth appears separately. Multiples vary by fiscal year, denominator and accounting basis. Rocket Lab sales multiples exclude Iridium. Sector groups consolidate similar report categories for comparison. Model filters include shared picks. The Top 3 filter includes any ranked stock.

Edit the snapshot, bilingual notes, rankings and thread identifiers in [app/data.ts](app/data.ts). Update the test expectations when changing the research universe.
