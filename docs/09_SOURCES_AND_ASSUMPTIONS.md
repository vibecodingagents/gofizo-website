# Sources, provenance and assumptions

Prepared 2 December 2026. Live website copy and public datasets can change. The packaged geographic notes include the download timestamp, source hashes, filters and normalized-file checksum.

## Company and services

- [GoFizo homepage](https://www.gofizo.com/home): brand, positioning, public contact information and broad services.
- [GoFizo services](https://www.gofizo.com/services): original service families.
- [AI & Automation](https://www.gofizo.com/services/ai-automation): AI agents, voice agents, chatbots, sales/marketing/workflow automation and AI application development.
- [Digital Consulting](https://www.gofizo.com/services/digital-consulting): consulting plus supported implementation capabilities including web/software work, SEO and paid advertising.
- [Customer Experience Design](https://www.gofizo.com/services/customer-experience-design).
- [Platform Engineering & IT Modernization](https://www.gofizo.com/services/platform-engineering-it-modernization).
- [Data Science and Analytics](https://www.gofizo.com/services/data-science-and-analytics).
- [Enterprise Applications](https://www.gofizo.com/services/enterprise-applications).
- [Cybersecurity](https://www.gofizo.com/services/cybersecurity): cybersecurity, AI/agent security and governance scope.
- [Team](https://www.gofizo.com/team): supported disciplines; no invented member identities are supplied in this pack.

The supplied page text is newly drafted implementation content. A verified capability does not mean every sentence is verbatim existing copy, an agreed contract or a guaranteed service outcome. Proposed landing-page URLs are distinguished from preserved source routes. Retain only actual policies or owner-reviewed replacements at launch.

## Geography

- [GeoNames export](https://www.geonames.org/export/).
- [cities500 download](https://download.geonames.org/export/dump/cities500.zip).
- [Administrative names](https://download.geonames.org/export/dump/admin1CodesASCII.txt).
- [Dataset README](https://download.geonames.org/export/dump/readme.txt).
- [Feature codes](https://www.geonames.org/export/codes.html).
- [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/).

Attribution: **Geographic data: GeoNames, licensed under CC BY 4.0. Filtered and reformatted for this directory.** Link the source and license in the implementation. The snapshot count is a measured property of the included file; it is not a statutory count of all legally designated cities. Fresh downloads may change.

## SEO implementation references

- [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies).
- [Sitemap construction](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
- [Canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).
- [Regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).
- [AI features and website guidance](https://developers.google.com/search/docs/appearance/ai-features).

Keyword recommendations are based on service terminology and commercial search intent. This pack does not contain measured search volumes, keyword difficulty, CPC, a verified “top keywords” ranking, ranking guarantees or revenue forecasts. Do not invent those metrics. Consult the owner's actual search data when available.

## Framework and hosting references

- [Astro 7.4 release](https://astro.build/blog/astro-740/).
- [Astro upgrade guidance](https://docs.astro.build/en/upgrade-astro/).
- [Published Astro package metadata](https://registry.npmjs.org/astro/latest).
- [Published Cloudflare adapter metadata](https://registry.npmjs.org/@astrojs%2fcloudflare/latest).
- [Astro Cloudflare adapter reference](https://docs.astro.build/en/guides/integrations-guide/cloudflare/).
- [Astro on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/).
- [Astro Cloudflare deployment](https://docs.astro.build/en/guides/deploy/cloudflare/).
- [Cloudflare Workers Astro guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/).
- [Workers platform limits](https://developers.cloudflare.com/workers/platform/limits/).

The registry-checked baseline on 2 December 2026 is Astro 7.4.14, @astrojs/cloudflare 14.4.10 and a compatible Wrangler satisfying the adapter's ^4.125.0 peer range. Astro 7.4.14's published engine requires Node >=22.23.4. Check the actual installed package metadata when building. Some general deployment examples lag the version-specific adapter: use the current adapter's entrypoint and runtime bindings rather than mixing old and new configurations.

The embedded location module is plain TypeScript. Keep it in server-rendering code; it does not import a React/Next server-only marker. The integrity harness requires TypeScript in the consuming project. The fetcher uses the Python standard library. No paid platform subscription, API secret or provider account is embedded in this pack.

## Explicit assumptions

The owner's clarified target is **Astro 7.4 on Cloudflare**. Cloudflare Workers is the implementation target for on-demand routes. The file is intended for an AI coding assistant such as Claude or ChatGPT; it is not itself an executable hosting import. GoFizo remains Bengaluru-based, while target-market location pages describe remote services. Unknown brand assets, client results, contractual response times and legal commitments are not fabricated.
