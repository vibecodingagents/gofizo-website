import primaryData from '../data/keyword-map.json';
import originalData from '../data/existing-service-map.json';

export interface ScopeBlock {
  title: string;
  body: string;
  items: string[];
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  url: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  summary: string;
  scopeBlocks: ScopeBlock[];
  faqs: { question: string; answer: string }[];
  group: 'build' | 'automate' | 'grow';
  sourceUrls: string[];
}

interface SourceService {
  slug: string;
  name: string;
  meta_title: string;
  meta_description: string;
  h1: string;
  intro: string;
  scope_blocks: ScopeBlock[];
  faqs: Service['faqs'];
  source_urls: string[];
  proposed_route?: string;
  existing_url?: string;
}

const groupBySlug: Record<string, Service['group']> = {
  'ai-automation': 'automate',
  'ai-receptionist': 'automate',
  'software-development': 'build',
  'web-design-development': 'build',
  'digital-marketing': 'grow',
  seo: 'grow',
  'digital-consulting': 'grow',
  'customer-experience-design': 'build',
  'platform-engineering-it-modernization': 'build',
  'data-science-and-analytics': 'grow',
  'enterprise-applications': 'build',
  cybersecurity: 'build',
};

const summaries: Record<string, string> = {
  'ai-automation': 'Connect your tools, information and approvals in workflows your team can manage.',
  'ai-receptionist': 'Shape incoming calls, caller intake and suitable bookings around your business.',
  'software-development': 'Build customer portals, internal tools and applications around real business needs.',
  'web-design-development': 'Bring structure, thoughtful design and working inquiry paths to your website.',
  'digital-marketing': 'Connect your offer, channels and campaigns to a clear customer journey.',
  seo: 'Improve technical foundations, useful content and visibility for relevant searches.',
  'digital-consulting': 'Turn business goals and technology questions into a practical project direction.',
  'customer-experience-design': 'Make customer journeys easier to understand, navigate and complete.',
  'platform-engineering-it-modernization': 'Plan application, cloud and delivery improvements around your existing systems.',
  'data-science-and-analytics': 'Connect information and reporting to the decisions your team needs to make.',
  'enterprise-applications': 'Connect people, processes and systems through purposeful business applications.',
  cybersecurity: 'Define permissions, data protection and accountability for connected technology.',
};

function normalize(raw: SourceService): Service {
  const path = raw.proposed_route ?? new URL(raw.existing_url!).pathname;
  return {
    id: raw.slug,
    slug: raw.slug,
    name: raw.name,
    url: path.replace(/\/+$/, '') + '/',
    metaTitle: raw.meta_title,
    metaDescription: raw.meta_description,
    h1: raw.h1,
    intro: raw.intro,
    summary: summaries[raw.slug] ?? raw.intro,
    scopeBlocks: raw.scope_blocks,
    faqs: raw.faqs,
    group: groupBySlug[raw.slug] ?? 'build',
    sourceUrls: raw.source_urls,
  };
}

export const services: Service[] = [
  ...primaryData.services,
  ...originalData.services,
].map(normalize);

interface AiEditorial {
  title: string;
  description: string;
  h1: string;
  intro: string;
  blocks: ScopeBlock[];
  faqs: Service['faqs'];
}

const aiEditorial: Record<string, AiEditorial> = {
  'ai-agents-agentic-ai': {
    title: 'AI Agent Development & Agentic AI | GoFizo',
    description: 'Plan AI agents that use approved information and tools, with defined permissions, evaluation and human review for business workflows.',
    h1: 'AI agents with a clear job and clear boundaries',
    intro: 'An agent is most useful when its task is specific. GoFizo helps scope AI agents that can work with business information, use approved tools and move a task through several steps. Begin with the decisions the agent may make, the actions it may take and the moments that need a person.',
    blocks: [
      { title: 'Give the agent a useful role', body: 'Identify a bounded task, the people it supports and what a successful result looks like. A research assistant, support agent and CRM agent need different information, tools and acceptance criteria.', items: ['Task and user requirements', 'Approved knowledge sources', 'Success measures and evaluation cases'] },
      { title: 'Connect tools with appropriate permissions', body: 'Define which systems the agent can read from or change. Separate low-impact information retrieval from actions that need approval, and make tool failures visible to the team responsible for the workflow.', items: ['API and business-tool access', 'Role-based permissions', 'Human approval for sensitive actions'] },
      { title: 'Evaluate the whole workflow', body: 'Test the agent against realistic requests, missing information and incorrect assumptions. Multi-agent coordination belongs in the scope only when separate roles improve the task and can be reviewed reliably.', items: ['Representative task evaluation', 'Action logs and escalation', 'Multi-agent coordination where useful'] },
    ],
    faqs: [
      { question: 'How is an AI agent different from a chatbot?', answer: 'A chatbot primarily handles a conversation. An agent may also choose and use tools to complete steps in a task. The exact distinction depends on the application; the project should define permitted actions explicitly.' },
      { question: 'Can an agent update our business systems?', answer: 'Where the selected system supports an appropriate API and permissions, an agent can be scoped to make defined updates. Important changes can require human approval, and the system needs clear records and failure handling.' },
      { question: 'Do we need several agents?', answer: 'Not necessarily. Start with the simplest arrangement that supports the task. Add separate agents only when their roles and coordination can be explained, tested and maintained.' },
    ],
  },
  'ai-business-automation': {
    title: 'AI Business Automation Services | GoFizo',
    description: 'Find practical automation opportunities across intake, onboarding and reporting. Define responsibilities, exceptions and a focused first rollout.',
    h1: 'Make everyday business processes easier to run',
    intro: 'Repetitive work often sits between tools and teams. GoFizo helps map business processes and identify where automation can support intake, onboarding, scheduling, reporting and routine administration. The aim is a workflow people can understand, with clear responsibility when something needs attention.',
    blocks: [
      { title: 'Find the right starting process', body: 'Review how work arrives, how often it repeats and where people spend time copying, checking or forwarding information. Compare opportunities using business impact, feasibility and the consequences of an error.', items: ['Process discovery', 'Manual handoff review', 'Opportunity prioritization'] },
      { title: 'Define the rules and decisions', body: 'Document the route a normal request follows and the exceptions it may encounter. Fixed rules can handle predictable steps, while AI can help interpret text or documents where the task supports it.', items: ['Intake and onboarding flows', 'Approval and exception rules', 'Data validation and ownership'] },
      { title: 'Roll out with an accountable owner', body: 'Introduce a bounded workflow, review the results with its users and agree how problems will be handled. A process needs an owner as well as a technical implementation.', items: ['Pilot acceptance criteria', 'Team handover and documentation', 'Operational review and improvements'] },
    ],
    faqs: [
      { question: 'Where should a small business start?', answer: 'Choose one recurring process with clear inputs, a recognizable outcome and a team member who can review the results. Inquiry intake or regular reporting may be suitable, depending on your systems and information quality.' },
      { question: 'Does every automated step need AI?', answer: 'No. Use ordinary rules for predictable decisions. AI is useful when interpreting variable information adds value and the result can be checked appropriately.' },
      { question: 'Can we automate a process across departments?', answer: 'Yes, where responsibilities, access and handoffs are agreed. The process review should include the people who send, receive and approve the work.' },
    ],
  },
  'ai-voice-agents': {
    title: 'AI Voice Agent Services | GoFizo',
    description: 'Design voice workflows for business questions, inquiry capture, CRM connections and suitable bookings, with clear routes to a human.',
    h1: 'Voice agents that connect a conversation to the next step',
    intro: 'A useful voice experience combines understandable conversation with dependable business actions. GoFizo scopes voice agents around approved information, the details a caller needs to share and the systems that support the next step. Human transfer and failed-action handling belong in the design from the start.',
    blocks: [
      { title: 'Design the conversation', body: 'Map the reasons people call, the information they need and the questions the agent should ask. Define how it handles interruptions, uncertainty, corrections and requests to speak to your team.', items: ['Call intent and conversation design', 'Approved information and responses', 'Escalation and transfer rules'] },
      { title: 'Connect useful actions', body: 'Review calendar, CRM and notification integrations before promising an action. An appointment request is different from a confirmed booking; the call flow should communicate the actual result.', items: ['CRM inquiry records', 'Booking-system integration review', 'Team notifications and summaries'] },
      { title: 'Review real-world call quality', body: 'Use representative call scenarios and business review to assess both conversation quality and task completion. Agree what information is stored, who can access it and how unresolved requests are followed up.', items: ['Scenario and interruption testing', 'Failed-integration handling', 'Ongoing quality review'] },
    ],
    faqs: [
      { question: 'Is an AI receptionist the same as a voice agent?', answer: 'An AI receptionist is a focused voice-agent use case for front-desk questions, incoming-call intake and routing. A broader voice project may support other defined customer or operational conversations.' },
      { question: 'Can the agent transfer a caller to a person?', answer: 'Transfer options depend on the phone and voice platforms. The project should define supported transfer conditions and a useful fallback when the intended person is unavailable.' },
      { question: 'Does this include outbound calling?', answer: 'The starting scope here is incoming and customer-requested workflows. Outbound activity requires a separately agreed purpose, operating rules, consent arrangements and review before implementation.' },
    ],
  },
  'ai-chatbots-conversational-ai': {
    title: 'AI Chatbots & Conversational AI | GoFizo',
    description: 'Create conversational experiences using approved business information, lead-intake workflows, useful integrations and clear human handoff.',
    h1: 'Helpful conversations, grounded in your business',
    intro: 'Make it easier for visitors to find answers and explain what they need. GoFizo designs AI chatbot experiences around approved information, useful questions and a clear next action. The conversation can connect to your wider customer workflow where the chosen tools support it.',
    blocks: [
      { title: 'Organize the information behind the answers', body: 'Review service information, policies and common questions before connecting a knowledge source. Set boundaries for missing, conflicting or out-of-date information so the assistant can acknowledge uncertainty.', items: ['Knowledge-source review', 'Answer and escalation boundaries', 'Content ownership and updates'] },
      { title: 'Design an accessible conversation', body: 'Decide what the assistant should ask, how it gathers inquiry details and when a conventional form or human conversation is more useful. Keep the experience clear about what the system can do.', items: ['Website and messaging journeys', 'Lead qualification questions', 'Human handoff and alternative contact'] },
      { title: 'Connect the conversation to your team', body: 'A useful chat should preserve the details your team needs. Scope CRM connections, notifications and conversation review around the business process and agreed data-handling rules.', items: ['CRM and inbox connections', 'Request summaries and routing', 'Response quality and task review'] },
    ],
    faqs: [
      { question: 'Can a chatbot answer questions from our documents?', answer: 'It can be designed to retrieve from approved documents and website content. The project needs a process for keeping those sources current and handling questions the information does not answer.' },
      { question: 'Will it replace our contact form?', answer: 'It does not need to. Chat, a conventional form and direct contact can support different visitor preferences. Keep a straightforward route to your team.' },
      { question: 'How should chatbot quality be measured?', answer: 'Review whether answers are supported, requests are routed correctly and users reach an appropriate next step. Conversation volume alone does not show that the assistant is useful.' },
    ],
  },
  'ai-sales-automation': {
    title: 'AI Sales Automation Services | GoFizo',
    description: 'Connect lead intake, qualification, CRM updates and approved follow-up around a clear sales process with defined team handoffs.',
    h1: 'Give every inquiry a clear route through your sales process',
    intro: 'Sales automation works best when the underlying process is clear. GoFizo connects lead intake, qualification, CRM records and approved follow-up so information reaches the right person with useful context. Start with how your team recognizes a relevant inquiry and decides what should happen next.',
    blocks: [
      { title: 'Capture and qualify useful information', body: 'Define the details needed to evaluate an inquiry and how to handle missing information. Keep qualification rules connected to the services, markets and customer needs your business can actually support.', items: ['Lead-source and form review', 'Qualification fields and rules', 'Routing and duplicate handling'] },
      { title: 'Keep the pipeline connected', body: 'Review CRM stages, ownership and the updates that follow each interaction. Automations can create records, assign tasks or prepare summaries where the selected systems provide suitable access.', items: ['CRM record creation and updates', 'Sales ownership and task assignment', 'Appointment and activity workflows'] },
      { title: 'Support appropriate follow-up', body: 'Plan follow-up around the context of the inquiry and the permissions available. Agree when a person reviews a message, when automation stops and how the team assesses the quality of the resulting conversations.', items: ['Approved follow-up journeys', 'Human review and stop conditions', 'Pipeline and inquiry reporting'] },
    ],
    faqs: [
      { question: 'Can this work with our existing CRM?', answer: 'The integration depends on the CRM, available APIs, account permissions and required workflow. Review those constraints before agreeing the implementation.' },
      { question: 'Will the automation send messages automatically?', answer: 'Only if that is explicitly part of the agreed workflow. A project can instead prepare drafts, create tasks or request a salesperson’s approval before sending.' },
      { question: 'Does sales automation guarantee more revenue?', answer: 'No. It can support process consistency and visibility, but sales outcomes also depend on demand, the offer, pricing and the quality of human conversations.' },
    ],
  },
  'ai-marketing-automation': {
    title: 'AI Marketing Automation Services | GoFizo',
    description: 'Connect content, segmentation, approved email journeys and marketing reporting with review points that keep your team in control.',
    h1: 'Connect the work behind your marketing',
    intro: 'Marketing teams move information between content plans, campaigns, customer records and reporting tools. GoFizo scopes AI-assisted workflows that connect these tasks while keeping brand claims, audience decisions and final publishing under appropriate review.',
    blocks: [
      { title: 'Organize content and campaign production', body: 'Map research, drafting, creative review and publishing responsibilities. AI can help prepare material, while the workflow makes factual checks, brand review and approval visible.', items: ['Content preparation workflows', 'Creative and factual review', 'Publishing approvals and ownership'] },
      { title: 'Connect audience and journey information', body: 'Review the customer data available for segmentation and the rules behind each communication. Approved email journeys should reflect the reason a person is hearing from the business and how they can stop those messages.', items: ['Audience and segmentation rules', 'Approved email journeys', 'CRM and campaign-tool connections'] },
      { title: 'Bring reporting into a useful routine', body: 'Connect agreed campaign data to a repeatable reporting process. Define consistent measures and distinguish observed performance from interpretation before deciding what to change.', items: ['Campaign data collection', 'Reporting and review workflows', 'Landing-page and journey feedback'] },
    ],
    faqs: [
      { question: 'How does this differ from digital marketing management?', answer: 'Marketing management sets direction and runs the channel program. Marketing automation connects repeatable production, audience and reporting tasks within that program. The two scopes can be combined where useful.' },
      { question: 'Can AI publish content without review?', answer: 'The workflow should specify what requires approval. Business claims, sensitive topics and important campaign decisions benefit from a defined person reviewing the output before publication.' },
      { question: 'Can we start with reporting automation?', answer: 'Yes. A focused reporting workflow can begin with the tools and metrics you already use, provided data access and definitions are clear.' },
    ],
  },
  'ai-workflow-automation': {
    title: 'AI Workflow Automation & Integrations | GoFizo',
    description: 'Map triggers, business tools, approvals and exception handling into connected workflows using suitable APIs, n8n, Zapier or custom integrations.',
    h1: 'Connect the steps that keep your business moving',
    intro: 'A workflow needs more than a trigger and a final action. GoFizo maps the data, rules, tool connections and review points between them. The implementation can use suitable automation platforms or custom APIs, depending on your access requirements, systems and operating needs.',
    blocks: [
      { title: 'Make the workflow explicit', body: 'Define the trigger, information required at each step and the conditions that change the route. Document retries, duplicate requests and exceptions before connecting the live tools.', items: ['Trigger and process mapping', 'Data fields and validation', 'Branching and exception rules'] },
      { title: 'Choose the right integration approach', body: 'Review platform capabilities, credentials and API limits against the actual task. n8n, Zapier or a custom integration may be suitable; the choice should be maintainable by the team responsible for the process.', items: ['API and connector assessment', 'n8n and Zapier workflow scope', 'Credentials and access boundaries'] },
      { title: 'Make operation visible', body: 'Agree how failures are reported, how a person resumes incomplete work and who owns changes to connected systems. Review the workflow with representative data before expanding its use.', items: ['Error reporting and recovery', 'Human approval and fallback', 'Monitoring and maintenance documentation'] },
    ],
    faqs: [
      { question: 'Should we use n8n, Zapier or custom code?', answer: 'The right choice depends on the connectors, workflow complexity, hosting preferences, required controls and expected usage. Scope the process first, then compare the options against it.' },
      { question: 'What happens if one connected system fails?', answer: 'The design should specify retries, notification, duplicate protection and manual recovery. A failed step must not silently look like a completed business action.' },
      { question: 'Can existing automations be improved?', answer: 'Yes. Review the current configuration, owners, failure history and connected systems before changing the workflow.' },
    ],
  },
  'ai-application-development': {
    title: 'AI Application Development Services | GoFizo',
    description: 'Build purposeful AI applications, knowledge tools and copilots around defined user tasks, approved information and practical evaluation.',
    h1: 'Build an AI application people can use with confidence',
    intro: 'An AI feature needs a clear place in the product experience. GoFizo scopes custom AI applications around real user tasks, relevant business information and testable behavior. Possible projects include knowledge assistants, document tools, internal copilots and connected dashboards.',
    blocks: [
      { title: 'Define the product and its limits', body: 'Identify who uses the application, the task they need to complete and what the AI is responsible for. Plan conventional interfaces and human review alongside the AI capability.', items: ['User and product requirements', 'Prototype and feature priorities', 'AI behavior and fallback design'] },
      { title: 'Connect models, information and tools', body: 'Review source information, model interfaces and application integrations. Permissions and data handling should be part of the architecture, with a clear separation between generated suggestions and approved actions.', items: ['Knowledge and document workflows', 'Model and business-system integrations', 'Accounts, permissions and data flows'] },
      { title: 'Evaluate and prepare for operation', body: 'Test representative tasks and failure cases alongside ordinary application behavior. Plan support, usage visibility and updates as the model, information and business requirements change.', items: ['Functional and AI output evaluation', 'Usage and failure monitoring', 'Deployment, handover and maintenance'] },
    ],
    faqs: [
      { question: 'Do we need to train a custom model?', answer: 'Not necessarily. An application may use an existing model with carefully designed instructions, retrieval and integrations. A custom training scope should follow a demonstrated requirement and suitable data.' },
      { question: 'Can AI be added to an existing application?', answer: 'An architecture and data-access review can identify suitable integration points. The project should preserve a clear user experience and define what happens when the AI cannot complete a task.' },
      { question: 'How is AI output tested?', answer: 'Create representative examples, expected behavior and review criteria for the particular task. Evaluate factual support, usefulness and failure handling alongside application reliability.' },
    ],
  },
};

export const aiServices: Service[] = originalData.ai_subservices.map((raw) => {
  const editorial = aiEditorial[raw.slug];
  if (!editorial) throw new Error('Missing AI service content: ' + raw.slug);
  return {
    id: raw.slug,
    slug: raw.slug,
    name: raw.name,
    url: new URL(raw.source_url).pathname.replace(/\/+$/, '') + '/',
    metaTitle: editorial.title,
    metaDescription: editorial.description,
    h1: editorial.h1,
    intro: editorial.intro,
    summary: raw.brief,
    scopeBlocks: editorial.blocks,
    faqs: editorial.faqs,
    group: 'automate',
    sourceUrls: [raw.source_url],
  };
});

const bySlug = new Map(services.map((service) => [service.slug, service]));
const aiBySlug = new Map(aiServices.map((service) => [service.slug, service]));

export const getService = (slug: string): Service | undefined => bySlug.get(slug);
export const getAiService = (slug: string): Service | undefined => aiBySlug.get(slug);
export const serviceOptions = [...services, ...aiServices].map((service) => ({
  value: service.slug,
  label: service.name,
  id: service.slug,
  slug: service.slug,
  name: service.name,
}));

export const serviceGroups = [
  { id: 'build' as const, name: 'Build', heading: 'Make your next digital product work.', description: 'Design, engineering and connected systems shaped around the people using them.' },
  { id: 'automate' as const, name: 'Automate', heading: 'Give repetitive work a better process.', description: 'AI and automation with defined tasks, useful connections and human review.' },
  { id: 'grow' as const, name: 'Grow', heading: 'Connect your expertise to the right audience.', description: 'Strategy, marketing, search and analytics built around meaningful business questions.' },
];

export const projectSteps = [
  { number: '01', title: 'Understand the need', body: 'Start with the goal, current process, people and systems involved.' },
  { number: '02', title: 'Agree the scope', body: 'Define priorities, deliverables, responsibilities and acceptance criteria.' },
  { number: '03', title: 'Build and review', body: 'Work through the agreed scope with useful review points and realistic testing.' },
  { number: '04', title: 'Prepare the handover', body: 'Document operation, ownership and the support or improvements needed next.' },
];
