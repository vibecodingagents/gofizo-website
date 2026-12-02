# Brand, design and homepage content

## Design direction

Create a confident, modern digital studio website with a deep navy foundation, electric blue highlights and generous white space. Preserve the recognizable blue character of GoFizo while improving hierarchy, readability and interaction. The intended feel is a capable engineering and growth partner, with a clear explanation of what the company can build and how engagement works.

Use a restrained editorial layout: large meaningful headings, short supporting copy, strong alignment, deliberate spacing and a small number of high-quality diagrams or product-style illustrations. Avoid an endless wall of identical cards. Avoid generic stock-photo teams, robot heads, unrelated globe animations and unsupported “trusted by” logo strips.

## Suggested design tokens

| Token | Value or direction |
|---|---|
| Main ink/navy | `#080D20` |
| Secondary navy | `#111A35` |
| Primary blue | `#295BFF` |
| Light canvas | `#F6F8FC` |
| White | `#FFFFFF` |
| Body text on light | `#273249` |
| Muted text | `#59677F`; check contrast for the actual size/background |
| Border | `#DDE3EE` |
| Page width | Around 1200–1280 px for main content |
| Text measure | Approximately 60–75 characters for long reading sections |
| Body type | A readable sans serif, at least 16 px for normal copy |
| Headings | Large but responsive; use fluid sizing with a sensible mobile minimum |
| Spacing | Consistent 8 px-based scale; substantial section separation |
| Corners | Modest rounding, around 12–20 px; not every element needs a pill shape |
| Motion | Subtle transitions; honor reduced-motion preferences |

Use a licensed font available to the environment. Prefer a self-hosted or framework-managed font with a system fallback. Do not let missing external font access block the build. Use the real logo if it can be retrieved clearly and legally from the company website. Otherwise create a clean text wordmark reading GoFizo and mark it as a provisional implementation asset in the handoff, not on every public page.

## Header and navigation

Desktop: logo, Services, Industries/use cases if substantive content is provided, Locations, Company and a prominent “Let's talk” button. Resources may be included when it contains useful content. The Services menu must expose all original categories and new focused pages without relying on hover alone. A compact grouped mega-menu is appropriate.

Mobile: visible menu button with a meaningful accessible name; expandable groups; adequate tap areas; no content underneath a fixed menu that cannot be reached. Close the menu on navigation and return focus appropriately when closing a dialog-style menu. Include a skip-to-content link.

## Homepage section order and ready-to-use copy

### 1. Hero

Eyebrow: **BUILD. AUTOMATE. GROW.**

H1: **Digital solutions that build businesses.**

Supporting copy:

> Bring your website, software, marketing and everyday workflows together. GoFizo helps businesses create useful digital experiences, connect their systems and put practical AI to work.

Primary CTA: **Tell us about your project** → contact flow.

Secondary CTA: **Explore our services** → `/services/`.

Small factual line: **Based in Bengaluru. Working remotely with businesses across the USA, UK and Canada.**

Hero visual: an original, lightweight product/workflow composition showing an inquiry moving through a website, qualification, CRM and a human decision. Use HTML/SVG or CSS. Include a small “Illustrative workflow” label. Show states such as “Inquiry received,” “Details organized,” and “Ready for review.” Do not display fake live revenues, conversion improvements or customer metrics.

### 2. Services overview

H2: **The right expertise for your next step.**

Intro: **Start with one challenge or bring us a connected programme of work. We shape the scope around what your business needs to build, automate or improve.**

Use a prominent feature layout for three pillars rather than a repetitive 12-card grid above the fold:

| Pillar | Short copy | Principal links |
|---|---|---|
| Build | Websites, applications and customer experiences designed around the way your business works. | Web development; Software development; Customer experience; Platform engineering; Enterprise applications |
| Automate | Connect your tools and reduce repetitive work with thoughtfully scoped AI and workflow automation. | AI automation; AI voice agents; AI agents; Data analytics |
| Grow | Connect positioning, campaigns and search visibility with a clearer path from inquiry to follow-up. | Digital consulting; Digital marketing; SEO; AI marketing automation |

Provide a visible link to Cybersecurity and an “All services” link. Preserve full detailed service navigation elsewhere.

### 3. Illustrative use cases

H2: **See what connected work can look like.**

Use three interactive tabs or panels. These are examples of project scopes, not customer stories or operational demos.

**A better inquiry journey:** A visitor sends a request. An integration puts the details in the right place. A person receives the context needed for a useful follow-up.

**A more useful first call:** A voice agent answers agreed questions, collects relevant details and requests a booking or hands the caller to a person. Availability, consent and escalation are defined during implementation.

**Less repetitive admin:** Information moves between approved systems, routine steps are handled consistently and exceptions are brought to a person for review.

Each example should link to the appropriate service page. Do not enable real calls, send real messages or connect a visitor's accounts in a marketing demo.

### 4. Original capabilities

H2: **Built on a broader technology foundation.**

Intro: **Good digital work needs more than a front end. Explore the strategy, design, engineering, data and enterprise capabilities behind our services.**

Compact capability list with links: Digital Consulting; Customer Experience Design; Platform Engineering & IT Modernization; Data Science and Analytics; Enterprise Applications; Cybersecurity. AI & Automation is already highlighted above and remains a primary navigation category.

### 5. Process

H2: **A clear path from idea to delivery.**

1. **Understand:** Discuss the problem, the people involved and the systems already in place.
2. **Shape:** Agree the scope, user experience, integrations, success measures and delivery plan.
3. **Build:** Develop and review the work in practical stages, with testing before release.
4. **Improve:** Review what is working and agree the next improvements and support needs.

Do not state a fixed delivery duration, unlimited revision policy or ongoing support entitlement unless the owner supplies contractual terms.

### 6. Location directory

H2: **Find services for your business location.**

Copy: **Explore our location directory for businesses in the United States, United Kingdom and Canada. Discuss your goals, preferred meeting times and project requirements with our Bengaluru-based team.**

Three country links followed by a compact location search. The homepage should not contain thousands of city names. Directory breadth is a navigation feature, not proof of a physical office or an SEO ranking claim.

### 7. Frequently asked questions

**Can we start with a single project?**

Yes. Tell us the outcome you want to work towards. The initial scope can focus on one website, application, automation or marketing need, with further work discussed separately.

**Do you work with businesses outside India?**

GoFizo is based in Bengaluru and offers remote services for businesses in the USA, UK and Canada. Project scope, communication and delivery arrangements are agreed before work begins.

**Can you connect our existing tools?**

Share the systems you use and what you want them to do together. We assess the available integrations, access requirements and constraints before proposing the implementation.

**How much will the project cost?**

Pricing depends on scope, complexity, integrations and support requirements. Send a brief description of your project so we can discuss the next step. Do not invent a public price list.

### 8. Closing contact section

H2: **What would you like to build next?**

Copy: **Tell us what you are working on, what is getting in the way and what a better outcome would look like.**

CTA: **Start a conversation**.

Alternative: **Email support@gofizo.com**.

## Service-page visual template

Use breadcrumbs, a service-specific hero, concise outcome framing, concrete scope blocks, relevant illustrative use cases, a delivery process, related services, FAQs and a service-prefilled contact CTA. The copy specification supplies the page-specific text. Use one H1 per page. Give long service pages a useful in-page contents navigation on wide screens if it improves reading.

Do not reuse the homepage hero as the entire body of every service page. Keep each offer's topic and deliverables distinct. AI voice agents, AI automation and AI receptionists may link to one another, but should answer different questions where separate pages are used.

## City-page visual template

Use the page specification in the location section. A clear city/region/country breadcrumb, service selection, remote-delivery explanation, meeting time utility, related service links and nearby places should be visible. Local proof or editorial modules must come from reviewed content keyed by the location ID. Do not manufacture local anecdotes to fill the layout.

## Footer

Show GoFizo, the correct email and phone, the real Bengaluru address, a compact service list, links to the country directory and verified policy links. Include the GeoNames attribution where geographic data is used. Use the actual current year. Social icons must link to verified company profiles; omit unknown profiles.

## Interaction and visual quality

Make every visible button work or remove it. Use visible focus styles, meaningful labels, inline validation, clear error states and accessible contrast. Avoid decorative animation that delays content. Page content should remain readable at 200% zoom and on narrow phones. Test at representative widths around 360, 768 and 1440 px. Use actual browser inspection if available; do not treat a successful build as proof of visual quality.
