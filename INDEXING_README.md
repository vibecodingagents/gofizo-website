# Google index/follow configuration

The site owner requested that valid public content pages become indexable. The 40 priority-city records are now `indexable`, and `lib/editorial.ts` validates the content fields without asserting a human editorial review occurred. Pages are included in the city sitemap via the existing indexable-city helper.

- Public homepage, services, approved city pages, and directory hubs: `index,follow,max-image-preview:large` in production (`SITE_ENV=production`).
- The other ~28,767 generic city-template URLs remain `noindex,follow` because they lack differentiated editorial content.
- Search/filter variants, missing routes, 404s, previews, and API endpoints retain SEO protections. These should not be indexed.
- `SITE_ENV=production` is required in Cloudflare build variables for production indexability. Never set it on a public staging domain.
- Review the 40 city drafts for factual accuracy, grammar, usefulness, and misleading local-business implications. The indexing flag does not guarantee Google will index or rank a page.
- After deployment, check the actual HTTP response and robots meta of sample city pages. Submit `/sitemap-index.xml` in Google Search Console.
