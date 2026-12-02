# Build validation — 2 December 2026

## Completed checks

- Astro diagnostics: 50 files, zero errors, warnings or hints.
- Focused tests: 24 passed covering inquiry validation, provider acceptance/failure, consent-controlled analytics, redirects and sitemap rules. Provider/network calls in these tests were mocked.
- Geographic check: 28,807 unique city URLs, 49 valid timezones, and stable handling of 518 duplicate base-slug groups.
- Preview build and production build completed successfully with Astro 7.4.14 and the official Cloudflare adapter 14.4.10. Static marketing pages use the adapter's supported Node prerender environment; live routes retain Cloudflare Workers.
- Production HTML checks confirmed the main canonical URL, indexable core-page metadata, noindex on the error page, supplied GTM/GA4 IDs, and removal of preview noindex asset headers.
- Cloudflare Wrangler deployment dry run completed successfully. It reported 4,019.77 KiB of Worker modules before compression and 904.86 KiB gzip. This was a packaging check; no deployment was performed.
- Browser review confirmed the desktop homepage, uploaded logo, workflow tabs, London city page, meeting-time conversion and contact email-draft preparation. No email was sent. Desktop and full-page screenshots are included in this folder's screenshots directory.
- The supplied WebP logo is preserved byte-for-byte. Fitted SVG viewports display the logo and its symbol without modifying the uploaded source. The social preview also uses this logo.

## Verification limits and remaining account setup

The actual GitHub Actions workflows, Cloudflare account deployment/custom domain, inbox delivery, GTM container configuration and GA4 receipt have not been exercised in the owner's accounts. Complete the linked setup guides and review the existing policy issues in README before launch. City pages remain noindex until their editorial records are individually reviewed and approved. Mobile breakpoints are implemented; this review captured the desktop browser only.

The Wrangler dry run emitted a non-blocking warning about the adapter-generated top-level `k2` field and still exited successfully. Keep this distinction from live account validation.

The default workerd build-time prerender transport failed in the available environment. The final configuration uses the documented `prerenderEnvironment: 'node'` option because prerendered pages have no Cloudflare-only bindings. No network or proxy settings were changed. [Official adapter documentation](https://docs.astro.build/en/guides/integrations-guide/cloudflare/#prerenderenvironment).
