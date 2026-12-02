# GoFizo project instructions

This repository implements GoFizo's website in Astro 7.4 with the Cloudflare Workers adapter. Read README.md and docs/GOFIZO_ASTRO_CLOUDFLARE_BUILD.md for the business brief. The executable repository and README describe the current implementation; the longer brief also includes future editorial work.

- Preserve the existing 12 main service pages, 8 nested AI service pages and location hierarchy.
- Treat support@gofizo.com as the fixed inquiry recipient.
- Use real Bengaluru company identity. Never invent city offices, customers, rankings or results.
- Keep all geographic data imports in Astro frontmatter/server modules, not browser scripts.
- All supplied locations have individual URLs. Their SEO index status is controlled by reviewed content in content/locations/editorial.json; do not enable indexing for all generic pages.
- Keep analytics IDs configurable. GTM loads only after analytics consent; configure GA4 within GTM, with no second direct tracking snippet. Never send form names, messages or email addresses to analytics.
- Keep API secrets out of Git and public environment variables.
- Run npm run cf:types after changing Worker bindings. Run npm run verify for relevant implementation changes.
- Deploy workflows require an intentional manual trigger and Cloudflare credentials. Do not change the live domain without authorization.
- The original published legal policies have known wording issues listed in README.md. Preserve their provenance; use owner-approved revisions.
