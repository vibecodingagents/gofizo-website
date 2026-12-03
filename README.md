# GoFizo website

A responsive GoFizo website built with **Astro 7.4.14, TypeScript and Cloudflare Workers**. This is the application source code, ready to put in a GitHub repository. Receiving or uploading this package does not replace the existing live website.

![GoFizo homepage with the supplied logo](docs/screenshots/homepage-desktop.jpg)

**Using GitHub with Cloudflare? Start with [Cloudflare GitHub setup](CLOUDFLARE_GITHUB_START_HERE.md).** It explains the native repository connection, production build variables and exact deployment settings.

## Start here

1. **Extract the ZIP.** Open the folder that contains `package.json`.
2. **Upload that folder's contents to GitHub.** `package.json`, `package-lock.json`, `src/`, `lib/`, `data/`, `docs/` and `.github/` must be at the repository root, not inside another enclosing folder. Include `.github/` so the workflows are available.
3. **Run a local preview** using the commands below, or give this repository to your developer/coding assistant.
4. **Connect GitHub to Cloudflare Workers** using the setup guide above. The manual GitHub Actions deployment workflow is an alternative.

For detailed GitHub upload, account configuration and deployment steps, use [GitHub and Cloudflare setup](docs/GITHUB_CLOUDFLARE_SETUP.md).

## What is included

- Homepage, service catalogue, **12 main service pages** and **eight preserved AI subservice pages**.
- Company and team pages, a resource library with three original guides, contact page and source-preserved company policies.
- Separate server-rendered URLs for **28,807 supplied locations**: 21,024 in the USA, 5,704 in the UK and 2,079 in Canada. Country and regional directories include search, pagination, breadcrumbs and nearby-place links.
- City meeting-time comparisons using the location's time zone and the visitor's browser time zone.
- Inquiry forms with a working email-draft/copy fallback and a provider-connected submission path when configured.
- Metadata, canonical URLs, structured data, XML sitemaps, robots rules, error pages and legacy redirects.
- Consent-controlled GTM/GA4 integration, automated verification and a **manual-only** Cloudflare deployment workflow.

The geographic snapshot contains qualifying cities, towns and administrative locations from GeoNames. It is **not every legally defined city or settlement** in the three countries. Attribution and scope are explained at `/data-sources/` and in `data/city-data-notes.json`.

## Run on your computer

Install **Node.js 24.22.3**, the version recorded in `.node-version`. In a terminal opened in the project folder, run:

```bash
npm ci
npm run cf:types
npm run dev
```

Open the local URL printed in the terminal. `npm ci` uses the supplied lockfile; `cf:types` generates declarations for the Cloudflare bindings. No Cloudflare login, mail key or analytics login is needed to review the default local website.

For local settings, copy `.env.example` to `.env`. Keep `.env` and `.dev.vars` private; only their example files belong in GitHub. Do not upload `node_modules/`, build output or raw download caches.

### Check and preview a build

```bash
npm run verify
npm run preview
```

`verify` runs Astro/type checks, focused tests, the location-data check and the build. You can also run `npm run check`, `npm test`, `npm run test:locations` or `npm run build` separately. Inspect the resulting preview before launch. These commands do not deploy the website.

The project targets the official Cloudflare adapter, not a static GitHub Pages host. Static marketing pages are prerendered in Node; on-demand pages and the contact API run in Cloudflare Workers. `wrangler.jsonc` currently pins compatibility date **2026-11-30** to match the available Worker runtime.

## Preview and production are different builds

| Setting | Preview — default | Production |
|---|---|---|
| `SITE_ENV` | `preview` | `production` |
| Search indexing | Preview noindex; empty sitemap index | Eligible core pages may be indexed; city review rules still apply |
| Analytics | Disabled unless the explicit preview override is enabled | Loads only after the visitor allows analytics |
| Canonical site | Configured with `SITE_URL` | Intended origin: `https://www.gofizo.com` |

Rebuild after changing these settings. Changing a Worker variable later does not rewrite prebuilt HTML. Ordinary previews should keep `PUBLIC_ENABLE_ANALYTICS_IN_PREVIEW=false`.

### City pages and search ranking

All valid location records have their own routes. **Initially, every city page is `noindex` and excluded from the XML sitemap**, because `content/locations/editorial.json` contains no approved city records.

Add useful, original city content and complete an actual review before making that individual page indexable. The shared gate checks the editorial state, reviewer, date, introduction and content modules. Do not approve thousands of name-swapped pages merely to increase page count. See [Search ranking plan](docs/10_SEARCH_RANKING_PLAN.md) and [Technical SEO](docs/06_TECHNICAL_SEO.md). A working page or sitemap does not guarantee indexing, rankings or leads.

## Contact forms

Every inquiry is directed to **support@gofizo.com**.

**Default behavior:** “Prepare email” creates a draft the visitor can open in an email app or copy. The visitor must send it there. The site does not claim the draft was submitted.

**To enable online submission:** configure a verified Resend sender, a matching Turnstile widget and these settings:

| Setting | Where it belongs |
|---|---|
| `MAIL_API_KEY` | Cloudflare Worker secret |
| `CONTACT_FROM_EMAIL` | Verified sender in `wrangler.jsonc` runtime variables; local testing can use `.dev.vars` |
| `TURNSTILE_SECRET_KEY` | Cloudflare Worker secret |
| `PUBLIC_TURNSTILE_SITE_KEY` | Public build variable; the widget action is `contact` |
| `CONTACT_RATE_LIMIT` | Optional Cloudflare rate-limit binding |

The server validates the request and Turnstile token. Missing required configuration returns an honest `503 / not_configured`; successful submission is reported only after the provider accepts it. Provider acceptance is separate from checking the actual inbox. Tests use mocked provider requests and do not send messages externally. Full setup is in [GitHub and Cloudflare setup](docs/GITHUB_CLOUDFLARE_SETUP.md#5-configure-the-inquiry-provider-separately).

## Google Tag Manager and GA4

The owner's confirmed public IDs are already included in `data/analytics.json`:

| Service | ID |
|---|---|
| Google Tag Manager | **GTM-5Q46H8DL** |
| Google Analytics 4 | **G-NBBC31JYR3** |

The production workflow uses these defaults; optional repository variables can override them. These IDs are not secrets.

**You still need to configure and publish the GA4 Google tag, consent template and event tags inside GTM**, then verify the real account with Tag Assistant and GA4 DebugView. The repository does not automatically perform that account-side setup. Do not install a second standalone Google Analytics script.

The website blocks the GTM loader until analytics consent. `generate_lead` is emitted only after accepted form submission; email clicks, phone clicks and prepared drafts are separate interactions. Personal inquiry fields are excluded from the event payload. Follow [Analytics setup](docs/ANALYTICS_SETUP.md), including the supplied [GTM consent-template code](docs/GTM_CONSENT_TEMPLATE_CODE.js).

## Deploy from GitHub to Cloudflare

The **Verify website** workflow runs on pushes and pull requests. It does not deploy.

For production, add these GitHub Actions secrets to the repository or its `production` environment:

- `CLOUDFLARE_API_TOKEN` — a deployment token scoped to the intended account/resources.
- `CLOUDFLARE_ACCOUNT_ID` — the destination account.

Review the Worker name and verified sender in `wrangler.jsonc`. Add `PUBLIC_TURNSTILE_SITE_KEY` as an Actions variable if enabling online submission. Optional `PUBLIC_GTM_ID` and `PUBLIC_GA4_MEASUREMENT_ID` variables override the included public IDs.

In GitHub, open **Actions → Deploy to Cloudflare → Run workflow** and select the reviewed branch. It verifies and builds production output before deploying. Domain connection and any replacement of the existing public site must be handled deliberately; the workflow contains no automatic DNS migration.

## Existing policy content needs owner review

The existing public policy wording is preserved in `data/policies.json`, with source information and `reviewNotes`. It has known source issues:

- The Privacy Policy retains its **1 January 2023** effective date and needs review against actual hosting, email, analytics, consent and data handling.
- The Terms include an unfinished severability sentence and mixed India/USA jurisdiction wording.
- The Cancellation & Refund Policy keeps its published no-refund terms. Its `[insert contact details]` placeholder was replaced with **support@gofizo.com** on owner instruction (3 December 2026). It still describes products that may not match the rebuilt service business.

Review and approve the applicable text before production. The rebuild has not silently invented replacement legal terms.

Validation performed for this package is recorded in [Build validation](docs/BUILD_VALIDATION.md).

## Brand assets

The supplied GoFizo logo is included unchanged at `public/gofizo-logo.webp`. The shared `Logo.astro` component displays it in the header, footer and homepage illustration, using a fitted viewport to account for the transparent padding in the source image. The favicon uses the same original symbol.

## Where to make changes

| Location | Purpose |
|---|---|
| `src/pages/`, `src/components/`, `src/styles/` | Pages, shared interface and styling |
| `lib/services.ts`, `lib/resources.ts` | Service and resource content |
| `lib/site.ts` | Company identity and contact details |
| `data/analytics.json` | Public analytics defaults |
| `data/cities.json`, `lib/locations.ts` | Geographic snapshot and collision-safe routes |
| `content/locations/editorial.json` | Reviewed city content and index eligibility |
| `data/policies.json` | Preserved policy text and review notes |
| `tests/` | Focused contact, SEO and analytics checks |
| `scripts/check-locations.mjs` | Geographic data and route-integrity checks |
| `docs/` | Design brief, search plan and account setup guides |

Use this README and the current package/configuration for run commands. The numbered specification documents retain the broader design and implementation brief. Live deployment, inbox delivery and Google account verification must be checked in the owner's actual accounts; source files alone do not establish those outcomes.
