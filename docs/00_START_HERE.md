# GoFizo website build pack — start here

Prepared 2 December 2026. The requested stack is Astro 7.4 with Cloudflare Workers hosting. Upload the master file to Claude, ChatGPT or another AI coding assistant with access to a project workspace.

## One-file option

Upload `GOFIZO_ASTRO_CLOUDFLARE_BUILD.md` and send this instruction:

> Build the complete GoFizo website using Astro 7.4 and Cloudflare Workers from the attached Markdown specification. Ranking for relevant searches and generating qualified inquiries are the business goals. Implement the actual responsive application, all service pages, the separate country/region/city routes, technical SEO and the contact flow for support@gofizo.com. Use the embedded scripts to create the geographic dataset if the supporting files are not attached. Work through implementation and verification, then give me a working preview and the source code. Make routine implementation decisions yourself. Tell me about a genuine access or configuration blocker only when it prevents the next step.

The master file contains the complete brief, page copy, keyword map, location specification, source notes and reusable scripts. It does not contain the 28,807-row data snapshot inline; its embedded downloader recreates the directory using public GeoNames data. A fresh download can have different counts as the source changes.

## Full-pack option

Extract `GOFIZO_ASTRO_CLOUDFLARE_BUILD_PACK.zip` in a project workspace. The pack contains the master Markdown file, the individual specifications, the exact geographic snapshot, service-content JSON, the location module and verification scripts. Ask the coding assistant to read the master file and implement the site in this workspace. Preserve the source data and notes while creating the app.

Use the supplied snapshot when reproducibility matters. It has 21,024 United States, 5,704 United Kingdom and 2,079 Canadian records. It represents the filtered GeoNames cities500 dataset, not an exhaustive legal register of every settlement.

## File guide

| File | Purpose |
|---|---|
| `GOFIZO_ASTRO_CLOUDFLARE_BUILD.md` | Complete single-file instructions for the coding assistant |
| `01_BUILD_DIRECTIVE.md` | Scope, priorities, deliverables and implementation sequence |
| `02_BRAND_AND_DESIGN.md` | Visual system, homepage copy and interface behavior |
| `03_SERVICES_AND_PAGE_COPY.md` | Service inventory and usable page copy |
| `04_KEYWORD_AND_CONTENT_MAP.md` | Search-intent targets and content mapping |
| `05_CITY_PAGES_AND_DATA.md` | Individual location routes, dataset and page utility |
| `06_TECHNICAL_SEO.md` | Metadata, indexing, structured data and migration rules |
| `07_ARCHITECTURE_AND_CONTACT.md` | App structure, server rendering, inquiry flow and configuration |
| `08_QA_AND_LAUNCH.md` | Acceptance criteria, validation and launch handoff |
| `09_SOURCES_AND_ASSUMPTIONS.md` | Evidence, factual boundaries and unfinished owner inputs |
| `10_SEARCH_RANKING_PLAN.md` | Search-demand validation, editorial priorities, authority and measurement |
| `data/` | Geographic snapshot and service/keyword content |
| `lib/locations.ts` | Reusable location parsing, routes, lookup and search |
| `scripts/` | Dataset refresh and route-integrity checks |

## What this deliverable is

This is a build specification, original draft copy and reusable supporting data/code. It is not an installed theme, a completed application or a deployed website. A coding environment must execute it. A Markdown upload alone does not modify gofizo.com.

Astro is the website framework, and Cloudflare Workers is the deployment target. This Markdown is a development brief for a coding assistant; it is not a one-click hosting import or a WordPress theme file.

## Access needed only for production features

Local implementation and a preview can proceed immediately. Live form delivery needs a configured mail provider and a verified sender. Replacing the live site needs authorized hosting/domain access. Analytics requires the owner's property identifiers if analytics is desired. Until those inputs are available, use the documented truthful fallback behavior and list the exact remaining configuration.

## Working estimate

Budget approximately 25–40 implementation and testing hours for the specified site, with a first working visual preview around 4–6 hours into implementation. This is a planning estimate, not an elapsed-time commitment or a limit on how long a coding assistant may need. Unique editorial research and review for every location, additional feedback rounds, and waiting for external access are separate work.
