# GoFizo deployment audit — 2026-12-02

Source: user-uploaded `GOFIZO_GITHUB_ASTRO_CLOUDFLARE(1).zip`.

## Verdict
The repository has the expected Astro and Cloudflare structure and can be committed to GitHub for staging. **Do not treat this as a certified live deployment**: the full install/build/deploy could not be executed in this audit environment, and account-dependent services still need configuration.

## Verified from source
- `package.json` pins Astro 7.4.14, `@astrojs/cloudflare` 14.4.10 and Wrangler 4.125.0.
- `wrangler.jsonc` uses `@astrojs/cloudflare/entrypoints/server` and `dist` asset directory, in line with official Astro docs.
- `public/favicon.png`, `public/gofizo-logo.webp`, homepage and service route source exist.
- Both GitHub Actions workflows and a Cloudflare GitHub setup guide exist. The production GitHub Actions workflow is manually dispatched; connecting Cloudflare Workers Builds separately may auto-deploy pushes.
- The supplied location checker completed successfully and reports **28,807 unique city URLs**.
- `data/analytics.json` has `GTM-5Q46H8DL` and `G-NBBC31JYR3`; GTM is consent-gated. GA4 tag must also be created/published inside the GTM container.
- Contact API is designed for Resend delivery after Turnstile validation; without runtime secrets and a verified sender it returns a configuration error and the site offers an email-draft fallback.
- `content/locations/editorial.json` is empty (`{}`); all city pages are not indexable and do not appear in the sitemap until approved unique editorial content is added.
- Policy data contains owner-review notes and a literal `[insert contact details]` placeholder; review policies before live launch.
- Confirm the address, phone number and company legal name hardcoded in `lib/site.ts` before using them publicly.

## Test environment limitation
- Local runtime: Node 22.16.0; the project requires Node >=22.23.4 and pins 24.22.3 in `.node-version`.
- `npm ci --offline` failed because required cached packages were missing. A network-based `npm ci` attempt timed out. Therefore `npm run verify` and Wrangler deploy were **not** successfully re-run during this audit.
- The standalone location validator (`node scripts/check-locations.mjs`) passed. The unit-test runner failed to initialize with the unsupported local Node runtime and missing dependencies; this is not proof of an application-test failure.

## Before launch — required actions
1. Commit the **contents of `gofizo-website/`**, not the containing folder, to the GitHub repo root, preserving `.github/` and `.node-version`.
2. In Cloudflare Workers Builds, select the correct GitHub repository and production branch; root `/`; build command `npm run verify`; deploy command `npx --no-install wrangler deploy`.
3. Use Node 24.22.3 or another version meeting the lockfile's requirements. Set **build-time** `SITE_ENV=production`, `SITE_URL=https://www.gofizo.com`; do not accidentally deploy a preview/noindex build.
4. Run a full CI build and inspect its logs. Test `workers.dev` staging before attaching your custom domain.
5. For online contact form: provision Resend, verify a sender domain/address, set Worker secret `MAIL_API_KEY`, set `CONTACT_FROM_EMAIL`, create Turnstile site/secret and pass public site key at build time. Submit a real form and verify actual inbox delivery. Otherwise keep the honest mailto fallback.
6. Inside GTM publish and test the GA4 Google tag with measurement ID `G-NBBC31JYR3`; prevent duplicate GA4 installation and confirm no analytics before consent.
7. Validate Search Console ownership, robots.txt, XML sitemaps, canonical URLs, redirects and production-indexed status.
8. Review privacy, refund and legal policies and the actual company contact details. Replace any owner-approved placeholders.
9. Write genuinely useful city-specific content, verify it, and only then mark each page indexable; do not index the full generic directory automatically.
10. Confirm existing domain content and redirects before switching DNS/custom domain to avoid losing working URLs.

## Supporting sources
- https://docs.astro.build/en/guides/deploy/cloudflare/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
