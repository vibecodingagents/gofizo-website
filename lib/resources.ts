export interface ResourceSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface Resource {
  slug: string;
  url: string;
  title: string;
  description: string;
  category: string;
  intro: string;
  sections: ResourceSection[];
  takeaway: string;
  relatedServiceSlugs: string[];
  sources: { label: string; url: string }[];
  readingMinutes: number;
}

const records: Omit<Resource, 'url' | 'readingMinutes'>[] = [
  {
    slug: 'choose-your-first-ai-automation-project',
    title: 'How to choose your first AI automation project',
    description: 'A practical way to assess repetitive work, choose a bounded pilot, plan exceptions and understand the cost of operating an automation.',
    category: 'AI & automation',
    intro: 'Start with a recurring business task that your team understands. A good first automation has a clear input, a useful outcome and someone who can tell whether it worked. Use this framework to turn a broad AI idea into a project you can evaluate.',
    sections: [
      {
        id: 'start-with-the-work',
        title: '1. Describe the work before choosing a tool',
        paragraphs: ['Write down what happens today, using one real example from beginning to end. Identify who receives the request, which information they check, which systems they use and what they produce. This often reveals that the main problem is a missing connection or unclear responsibility.', 'For an illustrative inquiry workflow, a form submission might need validation, a CRM record, routing to a team member and an acknowledgement. Some steps are predictable rules. Others may involve interpreting a free-text project description.'],
        bullets: ['What starts the task?', 'What does a completed task look like?', 'Which steps repeat, and which need judgment?', 'Who owns the result?'],
      },
      {
        id: 'understand-the-baseline',
        title: '2. Understand the current effort and consequences',
        paragraphs: ['Measure a small, representative sample of the current process. Note how frequently it happens, the approximate time per task and the reasons work needs to be repeated. Record variation rather than treating one easy example as typical.', 'A rough planning estimate is task frequency multiplied by average handling time. That is a starting point for comparison, not a promised saving: automated processes still need review, exception handling, maintenance and tool subscriptions.'],
        bullets: ['Frequency and seasonal variation', 'Time spent processing, checking and correcting', 'Cost of a missed or incorrect action', 'Information the team already collects'],
      },
      {
        id: 'check-the-inputs',
        title: '3. Check the information and system access',
        paragraphs: ['An automation cannot reliably use information that the process does not provide. Review required fields, source documents, duplicates and access to the relevant systems. Confirm that the business owns or is allowed to use the information involved.', 'Check whether each tool offers the required integration, API or export. Include the person who manages credentials and permissions. A missing connector can change the scope more than the choice of AI model.'],
      },
      {
        id: 'choose-where-ai-helps',
        title: '4. Use AI for the part that benefits from interpretation',
        paragraphs: ['Rules are often enough for known conditions, calculations and field mappings. AI may help with classifying a written request, extracting details from a document or preparing a draft summary. Define the output and how it will be checked.', 'Avoid asking an early pilot to make open-ended decisions across the whole business. Separate a generated suggestion from an approved action. For example, an assistant could suggest a routing category while uncertain cases go to a person.'],
      },
      {
        id: 'design-the-exceptions',
        title: '5. Plan what happens when the normal path fails',
        paragraphs: ['Write down the predictable failures before launch: a required field is missing, a tool is unavailable, the same request arrives twice, or the AI is unsure. Decide who is notified and how the work can resume.', 'The user-facing result must match what actually happened. A workflow should not report a booking as confirmed when it only created a request, or mark a message as sent when the provider rejected it.'],
        bullets: ['Human approval for consequential actions', 'Duplicate protection and appropriate retries', 'Visible errors with a named owner', 'A manual route that preserves the original request'],
      },
      {
        id: 'run-a-bounded-pilot',
        title: '6. Agree the pilot and its acceptance criteria',
        paragraphs: ['Choose a limited workflow and representative test cases. Include ordinary examples, incomplete inputs and the exceptions the team regularly sees. Have the people who use the process review the results.', 'Agree what would justify wider use: correctly routed requests, acceptable output quality, useful time savings after review, and a manageable exception rate. Keep a record of the baseline and the pilot conditions so the comparison is meaningful.'],
      },
      {
        id: 'plan-the-operating-cost',
        title: '7. Budget for operation as well as implementation',
        paragraphs: ['Ask the proposal to separate discovery and setup, platform subscriptions, model or call usage, monitoring and ongoing changes. Volume, the number of connected systems and support expectations affect the total.', 'The best first project is one your team can run, review and improve. A smaller workflow with clear ownership can provide better information for the next decision than a broad launch with uncertain responsibilities.'],
      },
    ],
    takeaway: 'Bring one process example, the tools involved, a few representative inputs and the person responsible for the outcome to the first discussion.',
    relatedServiceSlugs: ['ai-automation', 'digital-consulting', 'data-science-and-analytics'],
    sources: [],
  },
  {
    slug: 'write-a-business-website-brief',
    title: 'What to include in a business website brief',
    description: 'Turn a website idea into a useful brief with clear goals, audiences, page requirements, content ownership, integrations and launch criteria.',
    category: 'Web & software',
    intro: 'A website brief does not need to prescribe every design decision. It needs to explain the business, the people the website serves and what a successful visit should make possible. These seven areas give a design and development team useful information to work with.',
    sections: [
      {
        id: 'define-the-goal',
        title: '1. Define the business goal and visitor action',
        paragraphs: ['Describe why the project is happening now. You might need to explain a changed offer, make services easier to compare, improve inquiry quality or give an existing site a structure the team can maintain.', 'Name the main action visitors should take. For a service business, that might be submitting a qualified project inquiry. Define what makes an inquiry useful instead of treating every form submission as equally valuable.'],
        bullets: ['The business problem the site should address', 'Primary and secondary visitor actions', 'How the team will review whether the site is helping'],
      },
      {
        id: 'describe-the-audience',
        title: '2. Explain who is making the decision',
        paragraphs: ['Identify the people who use the site and the questions they need answered. A founder evaluating an agency may need a clear service scope; a technical buyer may need integration details; a procurement team may need company information.', 'Collect real questions from sales conversations and support requests. They are often more useful for page planning than a generic list of features. Keep assumptions separate from information you have observed.'],
      },
      {
        id: 'map-pages-and-content',
        title: '3. Map the core pages and their purpose',
        paragraphs: ['List the pages needed to explain the business and support the visitor journey. Give each one a job: introduce the company, explain a service, answer a decision question or enable contact. Use clear navigation labels that visitors can understand.', 'Identify who will supply and approve the copy, photographs, diagrams and other content. Keep published claims tied to material the business can support. If a case study or testimonial is not available, plan useful process and scope content instead.'],
        bullets: ['Homepage and service catalogue', 'Detailed pages for distinct service needs', 'Company and appropriate team information', 'Contact and any owner-reviewed policy pages', 'Resources that answer useful customer questions'],
      },
      {
        id: 'protect-existing-assets',
        title: '4. Review the current website before replacing it',
        paragraphs: ['Provide access to the current sitemap, important URLs, available search data and the systems behind the site. Identify pages that still serve a purpose, useful content worth keeping and integrations that must continue working.', 'Prepare an explicit migration map for URLs that change. A redesign should include testing redirects and key customer journeys, not just comparing the appearance of the new pages.'],
      },
      {
        id: 'specify-integrations',
        title: '5. Explain what happens after an action',
        paragraphs: ['A form is only one part of an inquiry process. State where messages should go, which fields the team needs, whether a CRM record is required and how a failed submission should be handled. Confirm who controls the receiving email account and connected tools.', 'If the site includes scheduling, payments, accounts or a customer portal, describe the underlying business rules. Distinguish a request from a confirmed transaction or booking. Include third-party subscriptions in the scope discussion.'],
        bullets: ['Email recipient and approved sender setup', 'CRM, calendar or booking integrations', 'Data fields, ownership and access', 'Success, failure and manual fallback behavior'],
      },
      {
        id: 'set-practical-requirements',
        title: '6. Agree design and operating requirements',
        paragraphs: ['Share your existing brand materials and a few examples of design choices you like, explaining why. Define the content the business must be able to edit and who will maintain it.', 'Include mobile use, readable content, keyboard access, responsive images and sensible performance in the acceptance discussion. Clarify hosting, domain ownership, deployment responsibilities, analytics and the handover materials needed.'],
      },
      {
        id: 'define-ready-to-launch',
        title: '7. Decide what ready to launch means',
        paragraphs: ['Create a short acceptance list that reflects real use: approved copy, working navigation, accurate metadata, accessible form labels, tested submissions, preserved URLs and appropriate indexing settings.', 'Agree who can approve launch and who owns issues afterwards. Separate the initial build from ongoing content, SEO, advertising and maintenance so expectations and budgets remain clear.'],
      },
    ],
    takeaway: 'A useful brief connects a business goal to a visitor need, a page structure and a working process after the visitor takes action.',
    relatedServiceSlugs: ['web-design-development', 'customer-experience-design', 'software-development'],
    sources: [],
  },
  {
    slug: 'plan-useful-location-pages',
    title: 'A practical plan for useful location pages',
    description: 'Plan a location directory that helps people navigate services, communicates remote delivery honestly and publishes useful market-specific content.',
    category: 'SEO & content',
    intro: 'A business can serve customers beyond its office location. The website should explain that coverage clearly while giving each location page a purpose. Start with accurate company information and a useful directory, then decide which places need a deeper editorial page.',
    sections: [
      {
        id: 'separate-office-and-coverage',
        title: '1. Separate where you are based from where you work',
        paragraphs: ['State the real office location and explain remote delivery where that is the service model. A country or city page should not imply a local office, local team or local customer history that the business cannot verify.', 'For GoFizo, the company location is Bengaluru, India. Pages aimed at businesses in the USA, UK and Canada should describe the remote project process and agreed communication arrangements.'],
        bullets: ['Keep the business address accurate', 'Use truthful service-area language', 'Avoid invented local phone numbers or staff', 'Distinguish proposed availability from confirmed appointments'],
      },
      {
        id: 'make-the-directory-useful',
        title: '2. Give visitors a navigable directory',
        paragraphs: ['Organize places by country and region, with clear links to individual records. Keep a consistent canonical URL for each city and use stable identifiers when places share a name. Make search an enhancement to ordinary crawlable navigation.', 'Document the geographic dataset and its scope. A dataset is a useful navigation foundation; it is not evidence of a local office, existing customers or expertise in every listed market.'],
      },
      {
        id: 'define-the-local-value',
        title: '3. Decide what each page adds',
        paragraphs: ['Ask what a prospective customer would learn on this page that is not already answered by the general service page. Useful additions can include verified project logistics, local scheduling information, a relevant service focus or original answers to questions from that market.', 'Label illustrative workflows as examples. Do not present a hypothetical business scenario as a completed client project. Avoid unsupported statements about local demand, regulations or industry composition.'],
        bullets: ['A clear reason for the page to exist', 'Accurate place and time-zone information', 'Useful remote collaboration details', 'Relevant links to full service descriptions', 'Original, reviewed market context where available'],
      },
      {
        id: 'avoid-city-swaps',
        title: '4. Treat a city name as context, not a content strategy',
        paragraphs: ['Replacing the place name in otherwise identical sales copy does not give the reader much new information. Google describes doorway abuse and scaled content abuse in its spam policies. The practical response is to build pages for visitors with distinct, useful purposes.', 'Country hubs, region navigation and deeper city pages can play different roles. A browsable record may remain available to visitors without being selected for indexing until it contains enough useful editorial material.'],
      },
      {
        id: 'publish-in-stages',
        title: '5. Publish and review in stages',
        paragraphs: ['Start with clear service pages and country hubs. Add the directory and prioritize deeper location content based on business focus, actual questions and the material available to support the page.', 'Keep indexing and sitemap inclusion explicit. Review page content, canonical URLs, redirects and status codes before submitting eligible URLs. Technical availability alone does not establish that a page deserves search visibility.'],
      },
      {
        id: 'measure-and-maintain',
        title: '6. Measure the experience after publication',
        paragraphs: ['Review search visibility alongside useful inquiries and the questions people ask. Look for pages with unclear purpose, overlapping intent or little engagement, and improve, consolidate or retire them as appropriate.', 'When geographic data changes, compare stable IDs and URLs before publishing a refresh. Retain necessary redirects and update place information without silently losing editorial content attached to the original record.'],
      },
    ],
    takeaway: 'A strong location structure combines truthful coverage, useful navigation and original page content. The directory and the editorial publishing plan should work together.',
    relatedServiceSlugs: ['seo', 'web-design-development', 'digital-marketing'],
    sources: [
      { label: 'Google Search spam policies', url: 'https://developers.google.com/search/docs/essentials/spam-policies' },
      { label: 'Google guidance for multi-regional sites', url: 'https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites' },
    ],
  },
];

export const resources: Resource[] = records.map((record) => {
  const words = [record.title, record.intro, record.takeaway, ...record.sections.flatMap((section) => [section.title, ...section.paragraphs, ...(section.bullets ?? [])])].join(' ').trim().split(/\s+/).length;
  return { ...record, url: '/resources/' + record.slug + '/', readingMinutes: Math.max(1, Math.ceil(words / 220)) };
});

export const getResource = (slug: string): Resource | undefined => resources.find((resource) => resource.slug === slug);
