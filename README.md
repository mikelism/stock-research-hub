# Signal · Multi-Model Stock Research Hub

A bilingual Next.js App Router, TypeScript and Tailwind CSS research dashboard. Compare Gemini 4 Neon and GPT 6.3 Astra across cybersecurity and all-sector shortlists. The interface starts in Norwegian Bokmål. The header switch saves the language locally.

## Local development

Use Node.js 24 or newer and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. Stock links use URL fragments such as [Rubrik](http://localhost:3000/#RBRK). No API keys are required.

## Verification

- `npm test` checks ticker coverage, translations, model membership, rankings and price discrepancies.
- `npm run build` type-checks and generates the production site.
- `npm run smoke` runs against the completed build using locally installed Google Chrome in headless mode at three viewport widths.
- `npm start` serves the production build.

## Research methodology

The sole inputs are four supplied model reports for the December 17, 2026 market snapshot. The app summarizes their theses and reproduces their figures without independent market verification. Open a company to follow its original T3 threads (access may be required) and available company or filing links. Data is static. Research only — not financial advice.

- [Gemini cybersecurity](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3A60cf6e9a-08e3-4b9b-9335-000180718d2d) and [Astra cybersecurity](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3Af6a68917-b989-4b63-9828-d313d010ff9a)
- [Gemini all-sector](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3Afbe45b28-7da8-453a-83d3-c622a4be570c) and [Astra all-sector](https://app.t3.codes/threads/93ae37ef-1eac-4702-892c-0d7cf1c79e7d/mcp%3Af636e1b9-806c-4a9b-ae13-5429ec8d5ab4)

The cybersecurity table prioritizes Astra’s cited Finnhub closes and retains Gemini’s divergent estimates. NET, NTSK and SAIL only have approximate ranges and no direct filing links in the supplied report. Sorting uses the lower bound. OKTA has no reported market cap. Gemini mentions SentinelOne in passing, so only Astra receives pick credit.

Quarterly growth compares the latest reported quarter to the prior-year quarter. Trailing growth appears separately. Multiples vary by fiscal year, denominator and accounting basis. Rocket Lab sales multiples exclude Iridium. Sector groups consolidate similar report categories for comparison. Model filters include shared picks. The Top 3 filter includes any ranked stock.

Edit the snapshot, bilingual notes, rankings and thread identifiers in [app/data.ts](app/data.ts). Update the test expectations when changing the research universe.
