# GoFizo: 40 priority-city pages

This release adds 40 distinct city editorial drafts across 20 USA, 10 UK, and 10 Canadian locations. Locations were manually curated as major markets, **not ranked by verified keyword volumes**.

## Pages and browsing
- `/locations/top-cities/` provides an accessible directory linking every selected page.
- City pages use existing canonical `/locations/{country}/{region}/{city}/` URLs. Run `npm run dev` to view them.
- Individual copy is stored in `content/locations/editorial.json`. The named list is in `data/priority-cities.json`.
- Existing service, country and region routes remain intact.

## Editorial status and search indexing
All 40 records are `reviewed` *drafts* in the software schema, but **not human-approved** and intentionally remain `noindex` until GoFizo staff verifies facts, legal compliance, accurate service availability and content usefulness. The reviewNote on each record says the same. Do not mark a page indexable merely to increase the number of pages indexed.

For a genuinely reviewed page: set `status` to `indexable`, add `reviewedBy` with the actual editor's identity, and `reviewedAt` with the real review date. Sitemaps automatically include only indexable cities. Do not fabricate reviews, offices, clients or outcome claims.

## Remaining 28,767 directory places
The full geographic directory still offers utility and location search, but non-selected city routes remain `noindex`. They are not treated as priority SEO pages.

## Deployment
`npm ci && npm run verify` on Node 24, then connect the repository to Cloudflare Workers. See README and CLOUDFLARE_GITHUB_START_HERE.md for configuration and email provider requirements.
