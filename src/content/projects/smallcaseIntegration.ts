import type { ProjectDeepDive } from '@/types/content';

export const smallcaseIntegration: ProjectDeepDive = {
  slug: 'smallcase-integration',
  title: 'Smallcase Integration',
  role: 'Star Manager',
  company: 'ET Money',
  period: 'Jun 2022 – Present',
  tagline: 'Full third-party API integration opening a new revenue stream, launched with zero production defects',
  summary: `Led the complete integration of the Smallcase API across ET Money's Java microservices —
covering portfolio ingestion, performance tracking, and insight generation for users investing via
Smallcase's curated stock portfolios. This was a cross-functional delivery (product, design, QA) requiring
careful third-party API contract management, since Smallcase's API was an external dependency ET Money's
team didn't control, and any integration bug would surface directly in a paying user's portfolio view.`,

  techStack: [
    'Java', 'Spring Boot', 'Microservices', 'REST APIs', 'Third-Party API Integration',
    'MySQL', 'Design Patterns (Adapter)', 'Postman', 'Agile/Scrum',
  ],

  keyResults: [
    'Zero production defects at launch',
    'Opened a new revenue stream for ET Money',
    '100% cross-functional delivery coordination (product, design, QA)',
    'Reduced post-release issues by effective upfront integration testing',
  ],

  architectureDiagram: `flowchart TB
    subgraph ETMoney["ET Money Microservices"]
        PortfolioSvc["Portfolio Service"]
        InsightSvc["Insight Generation Service"]
        Adapter["Smallcase Adapter Layer"]
    end
    Smallcase[("Smallcase API\\n(third-party, external)")]
    MySQL[("MySQL\\nIngested portfolio + performance data")]
    UI["ET Money App UI"]

    Adapter <--> Smallcase
    PortfolioSvc --> Adapter
    Adapter --> MySQL
    InsightSvc --> MySQL
    InsightSvc --> UI
    PortfolioSvc --> UI`,

  deepDiveSections: [
    {
      title: 'Adapter Layer — Isolating a Third-Party Dependency',
      content: `Smallcase's API contract (request/response shapes, auth mechanism, rate limits) was
entirely outside ET Money's control — a direct dependency on it throughout the codebase would have meant
any Smallcase API change rippled through every consuming module. The integration was built behind a
dedicated Adapter layer (see [[structural-patterns]]) translating Smallcase's external contract into ET
Money's internal domain model, so the rest of the codebase (portfolio ingestion, insight generation)
depended only on the stable internal interface. This is the same isolation principle used for the Zoho CRM
integration in [[rm-web-portal]] — any third-party dependency ET Money doesn't control gets wrapped, not
depended on directly.`,
    },
    {
      title: 'Portfolio Ingestion — Data Consistency with an External Source of Truth',
      content: `Smallcase remained the source of truth for the actual portfolio composition/weights of a
user's smallcase investment, while ET Money needed to ingest and display that data alongside the user's
other ET Money holdings for a unified portfolio view. This required a periodic/event-driven ingestion
process that pulled or received Smallcase portfolio updates and reconciled them into ET Money's own
portfolio data model — similar in shape to the bidirectional-sync challenge in [[rm-web-portal]], though
here Smallcase was authoritative for its own data (one-directional ingestion, not bidirectional sync).`,
    },
    {
      title: 'Zero-Defect Launch — Cross-Functional Testing Discipline',
      content: `Achieving zero production defects at launch for an integration touching real user
portfolios and money required disciplined testing across the integration boundary specifically — unit
tests for the adapter's translation logic, integration tests against Smallcase's sandbox/staging API where
available, and close QA collaboration to test realistic portfolio scenarios (multiple smallcases, partial
fills, edge-case portfolio compositions) before launch. Coordinating this across product, design, and QA
teams throughout the delivery cycle — not just at the end — reduced post-release issues significantly.`,
    },
  ],

  tradeoffs: [
    'Building a dedicated Adapter layer (more upfront design work) vs directly consuming Smallcase\'s API throughout the codebase (faster initially, but couples every consumer to the third-party contract).',
    'Periodic ingestion of Smallcase portfolio data (simpler, some staleness window) vs real-time sync (fresher data, more integration complexity for a third-party API not designed for that).',
  ],

  possibleImprovements: [
    'Add automated contract testing against Smallcase\'s API to catch breaking changes on their side before they reach production.',
    'Introduce a reconciliation job comparing ET Money\'s ingested portfolio data against Smallcase\'s live data periodically, to catch ingestion drift proactively.',
  ],

  interviewQuestions: [
    {
      question: 'How did you approach integrating a third-party API (Smallcase) where you didn\'t control the contract, and how did you achieve a zero-defect launch?',
      answer: `The integration was built behind a dedicated Adapter layer that translated Smallcase's
external API contract into ET Money's internal domain model — this meant the rest of the codebase (portfolio
display, insight generation) depended only on a stable internal interface, isolating the blast radius of any
future Smallcase API change to just the adapter. For the zero-defect launch specifically, this meant
disciplined testing at the integration boundary: unit tests for the adapter's translation logic, integration
tests against Smallcase's available sandbox environment, and close, continuous QA collaboration throughout
the delivery cycle (not just a final testing phase) to cover realistic portfolio scenarios before launch —
since a bug here would surface directly in a paying user\'s real portfolio view.`,
      followUps: [
        'What would you do differently if Smallcase changed their API contract without much notice?',
        'How would you design a reconciliation process to catch silent data drift between the two systems over time?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'medium',
    },
    {
      question: 'Why isolate a third-party integration behind an Adapter instead of consuming its API directly where needed?',
      answer: `A third-party API's contract can change on their timeline, not yours, and you often have
limited ability to prevent or delay that. If multiple internal consumers depend directly on that external
contract, a breaking change forces updates across every consumer simultaneously, under time pressure. An
Adapter layer isolates this: only the adapter needs to change when Smallcase's contract changes, and every
internal consumer continues working against ET Money's own stable domain model. This is standard practice
for any external dependency outside your control, not specific to Smallcase.`,
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'easy',
    },
  ],

  externalResources: [
    { title: 'REST API Semantics — RFC 9110', url: 'https://datatracker.ietf.org/doc/html/rfc9110', source: 'IETF', description: 'The underlying HTTP semantics spec relevant to any third-party API contract, like this integration\'s.' },
  ],
};
