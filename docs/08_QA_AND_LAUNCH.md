# Acceptance checks and launch handoff

## Required evidence of completion

Deliver a working preview, the source code and a short report explaining what is implemented, how it was verified and which production settings remain. Run the actual commands available in the workspace. Do not claim a successful build, a passing browser check, a delivered email or a deployment unless it actually happened.

## Functional checks

| Area | Acceptance condition |
|---|---|
| Build | Dependency install, Astro/type checks and the production build complete successfully with the pinned versions |
| Cloudflare runtime | The built app works in the adapter/Workers preview; report Worker bundle/startup/CPU observations and any hosting-plan constraints |
| Navigation | All visible links and buttons resolve correctly; mobile menu and keyboard navigation work |
| Services | 12 main service pages and 8 preserved AI subservice pages render distinct useful content |
| Location coverage | Each record in the supplied/fetched dataset maps to one unique canonical URL |
| Place disambiguation | Same-name locations remain separately addressable and display their correct region/country |
| Routes | Representative city, region and country pages return success; invalid and mismatched routes return 404 |
| Search/pagination | Accent-insensitive city search works; page boundaries and empty results are clear |
| Browser payload | Full city JSON is not sent in the initial homepage or every city page's client bundle |
| Contact | Valid and invalid inputs behave correctly; the configured email destination is support@gofizo.com |
| Delivery honesty | Form success follows a real provider acceptance, or the preview clearly prepares an email in the visitor's app |
| Time zones | Selected dates use correct local conversion, including daylight saving changes |
| Accessibility | Labels, focus, semantic headings, keyboard behavior, contrast and reduced motion are checked |
| Responsive layout | Representative narrow, medium and wide viewports have no unusable clipping or horizontal overflow |

Use the included location integrity check for all IDs and URLs rather than making 28,807 browser requests. Add focused application tests for the highest-risk behavior: unknown slugs, route-parent validation, canonical/indexing logic, form errors and time-zone conversion. Do not produce a large low-value test suite that simply mirrors every component's text.

## SEO checks

- Inspect initial HTML from representative routes for meaningful content, correct headings, title, description, canonical and index directive.
- Check that the deployment mode controls preview noindex behavior.
- Verify city content status controls both robots metadata and sitemap inclusion consistently.
- Parse the sitemap index and representative sitemap parts. Check canonical successful URLs, valid XML and no accidental preview domain.
- Validate structured data against actual visible facts. There must be no invented local offices or ratings.
- Check old service URLs and approved redirects for correct destinations and no loops.
- Confirm internal search/filter URL variants are not accidentally added to sitemaps.
- Review sampled copy for unsupported claims, repeated keyword lists, duplicate paragraphs and location-name-only variations presented as finished editorial work.

A passing technical SEO check does not establish future ranking performance. Report technical coverage, editorial readiness and actual indexing separately.

## Content checks

Confirm all original capabilities are retained, especially Digital Consulting, Customer Experience Design, Platform Engineering & IT Modernization, Data Science and Analytics, Enterprise Applications/SAP and Cybersecurity. Preserve the eight AI subpages. Differentiate verified capabilities from proposed page structures and newly drafted marketing wording.

Confirm the real address/phone/email, remove fake reviews/logos/metrics, label illustrative workflows, and check that the source scope and attribution are readable in the geographic directory. Do not label the dataset “every city in the USA, UK and Canada.”

## Production preparation

The local/private build can be completed before these external inputs are supplied. List only the inputs that are actually outstanding:

- Authorized hosting and domain connection for replacing the live site.
- Verified sender configuration and mail-provider secret for live form delivery.
- Owner-reviewed company policies and any unresolved legacy URL mapping.
- Actual brand assets or client proof if the owner wants them included.
- Analytics/Search Console property access if those integrations are desired.

Before launch, preserve a rollback version of the existing site, apply the verified redirect map, configure the production canonical origin, build for the production Cloudflare environment, test mail delivery and confirm the intended indexing rules. Check paginated directory responses beyond page one and sample both static assets and Worker-rendered pages. Obtain the necessary authorization before replacing the live site or changing DNS. Do not delay the preview for optional analytics or testimonial content.

## Handoff format

Finish with:

1. Preview URL or exact local run command.
2. Source location and a short architecture explanation.
3. Implemented pages and dataset record count used.
4. Validation actually performed and its outcome.
5. Contact mode: provider-connected or email-app fallback.
6. Editorial/indexing state of city pages.
7. Specific remaining configuration or production approvals, if any.

Keep the report clear enough for the owner to distinguish a working preview, a launch-ready implementation and the public production website.
