# 05 — City pages and geographic data

## Build objective and supplied coverage

Build an Astro 7.4 service-area directory on Cloudflare Workers for GoFizo across the United States, United Kingdom, and Canada. Every supplied location must resolve to its own server-rendered URL. Search is an additional way to find a location; it does not replace individual pages or linked navigation. Index eligibility is a separate editorial decision.

The optional snapshot pack includes five reusable implementation files: `data/cities.json`, `data/city-data-notes.json`, `lib/locations.ts`, `scripts/fetch-city-data.py`, and `scripts/check-locations.mjs`. Keep these paths relative to the project root, even though Astro routes live under `src/pages/`. For the standalone Astro Markdown handoff, materialize the embedded helper and scripts at these paths, then run the Python fetcher to generate the two data files. That fresh download may have different counts: derive all displayed totals from its output. The table below describes the supplied December 2 snapshot only. Routes, page components, editorial content, and index controls must be implemented by the receiving builder.

| Coverage in the supplied snapshot | Locations | First-level regions |
|---|---:|---:|
| United States: 50 states and Washington, DC | 21,024 | 51 |
| United Kingdom: England, Scotland, Wales, Northern Ireland | 5,704 | 4 |
| Canada: provinces and territories | 2,079 | 13 |
| **Total** | **28,807** | **68** |

These counts come from the included metadata and validation. The compact JSON is **3,018,782 bytes**. Metadata records processing on **2026-12-02 UTC** and includes source URLs, filters, source hashes, and the normalized file hash. Population values are source attributes, not current verified market estimates.

The upstream [GeoNames cities500 extract](https://download.geonames.org/export/dump/readme.txt) covers populated places above 500 population or qualifying administrative seats. Our filter keeps feature class `P` and codes `PPL`, `PPLA`, `PPLA2`, `PPLA3`, `PPLA4`, `PPLA5`, and `PPLC`. It excludes neighborhood/section code `PPLX`, historical or abandoned records, other excluded feature types, US territories outside the stated scope, and GB-coded areas outside the four UK constituent countries. This is **not an exhaustive legal register of every city, town, or village**.

Use this public coverage wording: “Browse 28,807 cities, towns, and administrative locations across the United States, United Kingdom, and Canada.” Derive the number at runtime after future updates.

GeoNames data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Display this attribution with links on the directory and a permanent data-credits page:

> Geographic data: GeoNames, licensed under CC BY 4.0. Filtered and reformatted for this directory.

Link “GeoNames” to [geonames.org](https://www.geonames.org/) and the license name to its license page. Preserve the included provenance notes when redistributing the data.

## Data contract and geographic meaning

`cities.json` is an array of compact rows, with this exact position order:

```ts
[
  id, country, name, ascii, admin1Code, admin1,
  latitude, longitude, timezone, population, featureCode
]
```

`id` is the numeric GeoNames identifier. Source countries are `US`, `GB`, and `CA`. Region codes are source identifiers, not uniformly postal abbreviations; Ontario is `08`. Coordinates use decimal degrees, WGS84. Timezones are IANA identifiers. A point identifies a place; it does not describe municipal boundaries or a GoFizo office.

The helper exports normalized `City` objects containing:

```ts
{
  id, name, ascii, country, countryName,
  regionCode, region, regionSlug, slug,
  lat, lon, timezone, population, url
}
```

Normalized country slugs are `usa`, `uk`, and `canada`. `COUNTRIES` supplies `{slug,name,code,currency,locale,count}` with USD/en-US, GBP/en-GB, and CAD/en-CA defaults. Currency defaults do not establish actual prices or supported payment terms.

Keep business content in a separate record keyed by GeoNames ID. Suggested fields are `status`, `reviewedAt`, `reviewer`, `serviceAvailability`, `localEvidence`, `caseStudyIds`, `deliveryNotes`, `faq`, and `sources`. Geographic existence does not establish service availability, client history, or a physical presence.

## Canonical routes and collision handling

Use this hierarchy:

| Level | Route pattern |
|---|---|
| Directory | `/locations/` |
| Country | `/locations/{country}/` |
| Region | `/locations/{country}/{regionSlug}/` |
| City | `/locations/{country}/{regionSlug}/{citySlug}/` |

Use `city.url` directly. `slugify` normalizes accents, lowercases, removes apostrophes, changes ampersands to “and,” and converts remaining separators to hyphens. City slugs use the supplied ASCII name. When multiple places share a normalized slug within one country and region, **every member** receives `-{id}`. The snapshot contains 518 such groups, involving 1,078 records; all 28,807 URLs are unique.

These are verified paths from the supplied helper, not claims that production pages already exist:

| Place / GeoNames ID | Path |
|---|---|
| New York City / 5128581 | `/locations/usa/new-york/new-york-city/` |
| London / 2643743 | `/locations/uk/england/london/` |
| Toronto / 6167865 | `/locations/canada/ontario/toronto/` |
| Mountain View, California / 5375480 | `/locations/usa/california/mountain-view-5375480/` |
| Mountain View, California / 5375478 | `/locations/usa/california/mountain-view-5375478/` |

Distinguish the Mountain View entries with verified geographic context in the interface; their coordinates differ. Do not merge them by name. After any refresh, compare old and new URLs by ID and maintain redirects for changed slugs. Country aliases accepted by lookup functions should redirect to the canonical country slug at the route layer. Unknown paths should return a real 404.

## Astro integration and dependencies

Import the helper only from `.astro` frontmatter or Astro server endpoints. For example, the frontmatter of `src/pages/locations/[country]/[region]/[city].astro` can resolve the route:

```astro
---
import {
  COUNTRIES, regionsFor, citiesFor, getCity,
  nearbyCities, searchCities, LOCATION_DATA_SCOPE,
  LOCATION_DATA_SOURCE, type City,
} from "@gofizo/locations";

export const prerender = false;
const { country, region, city: citySlug } = Astro.params;
const city = getCity(country ?? "", region ?? "", citySlug ?? "");
const listing = searchCities({
  country: "usa", region: "california", page: 2, perPage: 24,
});
---
```

Handle a missing `city` with a real 404 response and error template before dereferencing it. The `listing` line illustrates a region/search handler and need not run on a city page.

Extend Astro's TypeScript configuration and add `"paths": { "@gofizo/*": ["./lib/*"] }` under `compilerOptions`, with `resolveJsonModule: true`. Keep `lib/locations.ts` at the project root so its `../data/cities.json` import resolves unchanged. The checked `astro@7.4.14` package requires Node.js **>=22.23.4**; use a supported Node LTS release meeting the installed package engine requirements. See [published Astro package metadata](https://registry.npmjs.org/astro/latest). The data harness was validated with TypeScript **5.9.3**. The helper needs no React, Next.js, server-boundary marker package, or geospatial library. Its server confinement depends on where it is imported, not a package-level guard.

`regionsFor` returns alphabetical regions and counts. `citiesFor` and `searchCities` rank by population descending, then name and stable tie-breakers. Search is accent insensitive and matches city, region, region code, and country. Pagination defaults to 24, caps at 100, and clamps invalid page values. An empty result reports page 1 of 1. `getCity` returns `undefined` for a miss. `nearbyCities` returns six geographically nearest locations by default, excludes self, and can cross country borders; it does not establish a travel time or service radius.

Never import the module into a browser `<script>` or hydrated island. Send only displayed results to the browser. The full data, lookup maps, and search index belong on the server. The QA script locally transpiles TypeScript and runs the resulting module without any framework-specific import stub; it is a data check, not the production runtime.

## Crawlable navigation and scale

Render country links on the directory; region links on each country page; and paginated city links on each region page. Add breadcrumbs and relevant nearby-location links to city pages. Keep the complete browse path usable without submitting a search form or running client JavaScript.

Use real `<a href>` links and distinct URLs such as `/locations/usa/california/?page=2`. Provide previous, next, first-page, and useful page-number links. Each valid pagination page should have its own canonical URL. Normalize `?page=1` to the clean region path and redirect clamped/out-of-range parameters to their resolved page. Search-query and alternative-sort variants should stay out of sitemaps and normally receive `noindex`. These decisions follow Google's [crawlable-link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and [pagination guidance](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading).

Use Astro's [on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/) and the official [Cloudflare adapter](https://docs.astro.build/en/guides/integrations-guide/cloudflare/):

```js
// astro.config.mjs — merge with the main project configuration
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";

export default defineConfig({
  output: "server",
  adapter: cloudflare(),
  trailingSlash: "always",
});
```

Render city and query-driven region pages on demand. Mark static core pages such as home, services, about, and policies with `export const prerender = true` in their frontmatter. The adapter targets **Cloudflare Workers**; its current documentation no longer supports deployment to Cloudflare Pages. Configure caching deliberately and verify the returned headers and invalidation behavior.

Initial HTML must contain the title, substantive body, navigation, canonical, and robots directives. Do not blindly prebuild 28,807 pages or a service-by-city Cartesian product. Benchmark deployment size, cold-start time, and memory: the 3 MB JSON expands into several in-memory structures. The helper bundles JSON and uses standard JavaScript; it does not read a local filesystem at request time. If broader coverage exceeds Worker limits, move lookups into indexed storage while preserving the API and routes.

## A useful GoFizo city template

Present GoFizo as a remote delivery partner where that accurately describes its service. A useful page should explain:

1. **Fit:** who can hire GoFizo from this location and which services are available.
2. **Delivery:** discovery, milestones, handover, support, and verified meeting availability in the visitor's timezone. Never infer support hours from geographic data.
3. **Relevant evidence:** permissioned client work or sourced local business context connected to the actual service. Label examples honestly when they are not local client work.
4. **Commercial clarity:** the real scoping process, pricing basis, payment currency, and dependencies.
5. **Next step:** an accessible inquiry form carrying the city ID and selected service, plus substantive answers to buyer questions.

Use a truthful heading such as “Web development and automation for businesses in Toronto.” Avoid fabricated offices, local phone numbers, testimonials, or “number one” claims. Coordinates, population, and generic city trivia do not make a service page useful. Any structured data must match visible, verified content; never turn a city centroid into a business address.

Make unreviewed city pages usable but `noindex,follow`, and exclude them from XML sitemaps. Promote a page only after a named reviewer verifies service availability, meaningful original buyer information, accurate local claims, working conversion paths, and a distinct reason to exist. Record that decision by city ID. This is a recommended editorial gate, not a Google-mandated score or word count. Name-swapping and bulk paraphrasing do not qualify. Google's [spam policies](https://developers.google.com/search/docs/essentials/spam-policies) address doorway pages and scaled low-value content. Eligibility never guarantees indexing or rankings.

## Rebuild, QA, and extension toward broader coverage

The fetcher requires Python 3 and its standard library only. From the application root:

```bash
python3 scripts/fetch-city-data.py --cache .cache/geonames --output data
python3 scripts/fetch-city-data.py --cache .cache/geonames --output data --refresh
```

Run the first command to reuse/download the cache; use the second when intentionally refreshing upstream sources. The copied script defaults to project-relative `.cache/geonames` and `data`, so it has no workspace-specific path. Keep raw downloads out of version control. Cached processing rewrites the metadata timestamp; it is not proof of a new download. Source hashes identify the actual inputs.

With TypeScript installed in the project, run:

```bash
node scripts/check-locations.mjs
```

The Astro project's development dependencies must include TypeScript. The harness resolves it relative to root `lib/locations.ts`; no global `tsc`, `tsx`, Python packages, or network access is required for QA. The supplied snapshot passes unique-ID/URL, route round-trip, counts, geographic range, all 49 timezones, collision, search, pagination, and nearby-location checks. Also run the project's Astro typecheck/build and a Cloudflare runtime preview; inspect real server HTML, 404 responses, canonical/robots output, pagination reachability, and the client bundle before release.

To move beyond cities500, adapt the fetcher to official [US.zip](https://download.geonames.org/export/dump/US.zip), [GB.zip](https://download.geonames.org/export/dump/GB.zip), and [CA.zip](https://download.geonames.org/export/dump/CA.zip) extracts. The present script does not accept a source-switch argument. Preserve IDs and filters, audit settlement classifications, and reconcile licensed official national or regional registers if legal city status matters. Add alternate names and lower-level administrative context where needed. Document what “all” includes, validate merged coverage, generate redirect diffs, and keep the same editorial index gate. A larger gazetteer alone does not establish exhaustive legal coverage or justify indexing every generated page.


## Query-based pagination must render on demand

A pure country landing page may be prerendered. Any country/region/search route whose output depends on `?page=` or `?q=` must render on demand, because a prerendered response cannot vary its HTML by the requested query. If choosing static pagination, generate explicit path pages instead. Test page two separately in the Workers preview. Use the installed package engine requirements when choosing Node; the 7.4.14 baseline requires >=22.23.4, which supersedes the lower 7.4.0 release minimum.
