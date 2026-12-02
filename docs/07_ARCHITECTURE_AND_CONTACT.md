# Astro 7.4 architecture and contact behavior

## Selected application architecture

Build with **Astro 7.4, TypeScript and the official `@astrojs/cloudflare` adapter on Cloudflare Workers**. Preserve the existing service URLs, root-level location helper and content records while implementing Astro file-based routes.

The checked baseline on 2 December 2026 is `astro@7.4.14` and `@astrojs/cloudflare@14.4.10`. The adapter declares Astro `^7.4.0` and Wrangler `^4.125.0` as peers. Use Node **22.23.4 or a newer version satisfying the installed Astro package's engines**, with npm 9.6.5 or later, for build tooling. Record exact resolved versions and commit the lockfile. Recheck engines and peer dependencies before installing a later compatible 7.4 patch. Worker requests run in Cloudflare's runtime. Sources: [Astro package metadata](https://registry.npmjs.org/astro/latest), [adapter package metadata](https://registry.npmjs.org/@astrojs%2fcloudflare/latest), [Astro upgrade guide](https://docs.astro.build/en/upgrade-astro/).

### Minimal Astro configuration

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://www.gofizo.com',
  output: 'server',
  trailingSlash: 'always',
  adapter: cloudflare({
    imageService: 'compile',
  }),
  session: false,
});
```

Routes render on demand by default. Add `export const prerender = true` to finite core pages that should produce static HTML. The image setting keeps build-time image processing for pre-rendered pages; prepare appropriately sized static assets for on-demand city pages. The initial public site does not need sessions. This configuration avoids automatic session KV and runtime Images bindings. See the [official adapter configuration](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) and [Astro configuration reference](https://docs.astro.build/en/reference/configuration-reference/).

A starting Workers configuration is:

```jsonc
// wrangler.jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "gofizo",
  "main": "@astrojs/cloudflare/entrypoints/server",
  "compatibility_date": "2026-12-02",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS"
  },
  "vars": {
    "SITE_ENV": "preview",
    "MAIL_PROVIDER": "",
    "CONTACT_FROM_EMAIL": ""
  }
}
```

Keep the tested compatibility date in version control. Check the installed adapter's output and Wrangler configuration before deployment. Older guides may show `dist/_worker.js/index.js`; the current adapter documents the package entrypoint above. Do not mix adapter generations. Use Cloudflare Workers for this implementation. The `nodejs_compat` flag does not establish compatibility for every Node library. Sources: [adapter entrypoint migration](https://docs.astro.build/en/guides/integrations-guide/cloudflare/#changed-wrangler-entrypoint-configuration), [Cloudflare Astro guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/).

Create local, build-ready files first. Scaffolding tools can offer deployment; skip that step until deployment is authorized. Do not provision paid bindings or assume an account plan, allowance or cost.

## Source layout and server boundaries

Keep `lib/locations.ts` at the project root beside `data/`, preserving its relative dataset import. Use it only from Astro frontmatter, server modules and endpoints. Never import the full dataset into a browser script or hydrated island. Preserve this boundary through the import graph and browser-bundle inspection; no framework-specific `server-only` package is needed.

Configure the root-library alias in `tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist"],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@gofizo/*": ["lib/*"]
    }
  }
}
```

Then use `import { getCity } from '@gofizo/locations';` in Astro frontmatter. Store original editorial content by GeoNames ID. Normalize content schema differences: primary service records use `existing_service_urls` and `proposed_route`; original service records use `existing_url`; AI children use `source_url`, `brief` and `scope`.

| Path | Responsibility and rendering |
|---|---|
| `src/layouts/BaseLayout.astro` | Global shell, fonts, navigation and footer |
| `src/components/Seo.astro` | HTML metadata, canonical, robots, social tags and accurate JSON-LD |
| `src/pages/index.astro` | Homepage; pre-render |
| `src/pages/services/index.astro` | Service catalogue; pre-render |
| `src/pages/services/[service].astro` | Main services; pre-render with finite `getStaticPaths()` |
| `src/pages/services/ai-automation/[subservice].astro` | Eight preserved AI pages; pre-render with finite `getStaticPaths()` |
| `src/pages/locations/index.astro` | Directory entry; on demand if it reads query/search values |
| `src/pages/locations/[country]/index.astro` | Static country landing with region links, or on demand if query-driven |
| `src/pages/locations/[country]/[region]/index.astro` | On-demand region directory with query pagination |
| `src/pages/locations/[country]/[region]/[city].astro` | On-demand city route using canonical helper lookup |
| `src/pages/contact.astro` | Proposed contact page; reconcile legacy route before migration |
| `src/pages/api/contact.ts` | On-demand `POST` inquiry endpoint |
| `src/pages/api/locations.ts` | Optional small, paginated search response |
| `src/pages/404.astro` | Branded error page with genuine 404 status |
| `src/pages/robots.txt.ts` | Environment-aware crawler rules |
| `src/pages/sitemap-index.xml.ts` | Sitemap index if using project-owned XML endpoints |
| `src/components/` | Services, inquiry form, directory controls, small utilities |
| `lib/locations.ts` | Supplied location records, canonical URLs and lookup functions |
| `lib/services.ts` | Normalized service records and route lookups |
| `lib/seo.ts` | Metadata and index-eligibility rules |
| `data/cities.json` | Supplied compact geographic dataset |
| `content/locations/` | Reviewed editorial records keyed by GeoNames ID |
| `scripts/` | Data refresh, integrity checks and optional XML generation |

Render metadata using ordinary HTML elements in the Astro layout/component. Create real anchor links. Hydrate only controls that benefit from interaction, such as the meeting-time converter. A native form with a small enhancement script is enough for inquiries.

## Rendering and valid location routes

Pre-render the homepage, service catalogue, 12 main service pages, eight AI pages and informational pages. Pre-render country hubs only when their contents do not vary by request. Finite dynamic routes need `getStaticPaths()` when pre-rendered. Sources: [Astro routing](https://docs.astro.build/en/guides/routing/), [on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/).

Render city routes on demand so every valid dataset record resolves without generating the entire directory during a build. Read `Astro.params`, use `getCity()` and retain the helper's exact `city.url`. Preserve `usa`, `uk`, `canada` country slugs, region segments and ID suffixes on collision groups.

```astro
---
// src/pages/locations/[country]/[region]/[city].astro
import { getCity } from '@gofizo/locations';

export const prerender = false;

const { country, region, city: citySlug } = Astro.params;
const city = getCity(country ?? '', region ?? '', citySlug ?? '');

if (!city) {
  return new Response('Location not found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

const canonical = new URL(city.url, Astro.site).href;
// Render this record, reviewed content and the shared SEO layout below.
---
```

This is the lookup/status contract, not a complete visual page. The finished error state should be branded; it can set `Astro.response.status = 404` while rendering the shared error component. Unknown countries, regions, cities and mismatched path combinations must not become generic 200 pages. Valid directory records may resolve with `noindex,follow` until they satisfy the editorial criteria. See [Astro's render context](https://docs.astro.build/en/reference/api-reference/).

Any country/region directory that reads `?page=2` or a search query must render **on demand**. Pre-rendered HTML cannot vary its server-rendered result list for each query. Validate integer page values, cap page size, handle out-of-range values consistently, and provide crawlable previous/next links. A later purely static directory would need distinct path-based pagination routes and an explicit URL-plan update. Debounce enhanced search and cancel stale requests; retain normal links without JavaScript.

The helper builds maps and sorted arrays at module initialization. Do not recreate the entire dataset per request or send it to every browser. Measure Worker bundle size, startup behavior, memory, request CPU and SSR latency with the real dataset. Cache or precompute expensive nearby-place calculations when measurements justify it. If platform limits require another design, generate a compact index or evaluate D1/another approved store. Do not silently provision a paid service.

Cache only public successful GET/HEAD responses with identical HTML for every visitor. Include relevant URL/query dimensions in cache keys and define freshness/invalidation. Never cache contact POST responses, private inquiries or personalized data. Verify actual cache behavior rather than assuming a header alone enables every Cloudflare cache layer.

Implement legacy redirects, including `/home` to the chosen homepage, through a tested Worker/edge redirect map or an on-demand route returning a real permanent HTTP redirect. A redirect from a pre-rendered Astro page can produce an HTML/meta-refresh artifact; that does not establish the required HTTP 301. Check response headers and status on the deployed serving path.

## SEO implementation within Astro

Render meaningful service/city content, links and metadata into initial HTML. Centralize title, description, canonical, robots and structured-data rules in `Seo.astro`/`lib/seo.ts`. Sitemap inclusion and indexing are explicit editorial states. Preserve real migration redirects and test their status codes.

If using `@astrojs/sitemap`, verify its handling of pre-rendered routes and supplement it with eligible on-demand city URLs. A dynamic pattern does not enumerate every city. Project-owned XML shards are also suitable. Include only canonical, index-eligible 200 URLs and follow sitemap limits; exclude thin/unreviewed records and preview URLs. Avoid competing sitemap sources.

Pre-rendered pages need preview/production indexing settings at **build time**. Runtime Worker variables do not rewrite already-built HTML heads. Use a shared build setting for static robots metadata and runtime settings for dynamic routes. Add preview response headers where the selected asset-serving configuration supports them, and inspect both static pages and SSR pages. Worker-only middleware is insufficient evidence that static assets carry preview protection. Keep preview `noindex` until authorized launch and rebuild for the intended environment.

## Contact flow

The destination is always **support@gofizo.com**. Keep the recipient server-controlled. Never accept an arbitrary destination email from the browser.

Suggested fields:

| Field | Behavior |
|---|---|
| Name | Required, trimmed, reasonable length limit |
| Email | Required, syntactically validated; use as reply-to, not the sender address |
| Company | Optional |
| Service | Required selection from actual service IDs |
| Location | Optional city/region/country; prefill verified location context from the page |
| Project message | Required, useful minimum and a maximum around 5,000 characters |
| Budget range | Optional; do not force it if the owner has not defined ranges |
| Hidden anti-spam field | Accessible implementation that does not trap normal users |

Buttons and states must match what happens:

1. **Provider configured:** “Send inquiry” validates on the server, rate limits, submits through the configured provider and reports its accepted response. Use “Your inquiry has been submitted” only after a successful provider response. Provider acceptance is not proof of inbox delivery.
2. **No provider configured:** make a working “Prepare email” action using `mailto:support@gofizo.com` with a concise encoded subject/body, plus a copy-email/copy-message option. Tell the visitor that the email opens in their own email app and must be sent there. Do not show “sent successfully.”
3. **Provider failure:** keep the user's entered text, display an actionable error and show the direct email alternative. Never silently discard the message or report a successful submission.

Until a backend is configured, do not send message data to an unapproved third-party form service. Avoid long mailto URLs: cap the prepared message or show a copy-text fallback. A frontend-only form must not pretend to have a functioning server inbox.

## Worker email endpoint and secrets

Use an approved email provider's **HTTPS API through `fetch()`** in `src/pages/api/contact.ts`. Use Astro's `APIRoute` type, export an asynchronous `POST` handler, set `prerender = false`, and return a standard `Response` with an accurate status and small JSON payload. Validate input before the provider call. Keep the recipient fixed and use the visitor's email only as reply-to. Select the provider at implementation time and follow its official API documentation. Keep backend mode unconfigured until real credentials and a verified sender exist. A Node SMTP transport is not the default Workers integration. See [Astro endpoints](https://docs.astro.build/en/guides/endpoints/).

Access current runtime bindings directly:

```ts
import { env } from 'cloudflare:workers';

const recipient = 'support@gofizo.com';
const apiKey = env.MAIL_API_KEY;
const fromAddress = env.CONTACT_FROM_EMAIL;
```

Generate matching binding types with `wrangler types` after defining the application's configuration. Store the production API key using Cloudflare secrets. In an authorized environment, `wrangler secret put MAIL_API_KEY` provides interactive setup; do not put a secret value in command text or source control. Use an ignored `.dev.vars` for local secrets. Sources: [Cloudflare secrets](https://developers.cloudflare.com/workers/configuration/secrets/), [adapter environment bindings](https://docs.astro.build/en/guides/integrations-guide/cloudflare/#environment-variables-and-bindings).

Commit a placeholder-only `.dev.vars.example`:

```dotenv
# Proposed application settings, not built-in provider APIs.
SITE_ENV=preview
MAIL_PROVIDER=
CONTACT_FROM_EMAIL=
MAIL_API_KEY=
```

Document build-time static HTML settings separately in `.env.example`:

```dotenv
SITE_URL=https://www.gofizo.com
SITE_ENV=preview
```

Make both examples agree with the implementation. Read build values in Astro configuration/build code, and Worker runtime values through `env`. Never expose mail secrets through public browser variables. The recipient remains `support@gofizo.com`.

Configure a sender on an owner-controlled domain. Use a fixed subject prefix, escape HTML, prevent header injection and verify supplied service/location IDs. Enforce a body-size limit, server validation, same-origin/CSRF checks appropriate to the form mechanism, a honeypot and a Workers-appropriate rate limit. One isolate's in-memory counter is not a reliable global rate limit. Select an approved mechanism and document its scope. Log operational identifiers and errors without full private inquiry text by default.

Test actual delivery only with a configured provider/sender. A code check is not an inbox-delivery test. Report the preview's contact mode. Never expose secret provider diagnostics to visitors; use `Cache-Control: no-store` on contact responses.

## Meeting-time utility

Use the location's IANA time zone and Bengaluru's `Asia/Kolkata`. Let a visitor select a date and time and compare both locations. Convert using a time-zone-aware implementation that handles daylight saving time; do not hard-code an offset such as London always being UTC. Label the result as a proposed meeting time. A request can be included in an inquiry; do not display an appointment as booked without a real scheduling integration.

## Privacy and factual integrity

Collect only the information needed for an inquiry. Link to the owner's reviewed privacy notice when supplied. Do not claim a particular certification or regulatory compliance merely because a form or AI feature exists. Describe AI voice and automation services on the marketing site, but do not place real calls or start automated outreach as part of building it. Any production voice integration needs its own agreed scope, disclosure/consent flow and applicable review.

## Local verification and maintenance

Document local start, type-check, build and preview commands, pinned dependencies, Worker requirements, data refresh commands and build/runtime settings in the README. Verify SSR in the current adapter's local Workers runtime. Check core static pages, a valid city per country, a slug collision, unknown paths, query pagination, static/dynamic preview indexing, real redirect statuses and all three contact modes. Do not mark inbox delivery as passed without checking it using configured credentials.

Keep GeoNames attribution and provenance. On refresh, compare IDs and canonical paths before replacing editorial links, retain necessary redirects and avoid silently changing URLs when a new record creates a collision. Build separately for the selected Cloudflare environment when bindings/settings differ. Deploy to production only when authorized.
