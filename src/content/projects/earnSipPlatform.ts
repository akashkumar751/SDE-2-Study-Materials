import type { ProjectDeepDive } from '@/types/content';

export const earnSipPlatform: ProjectDeepDive = {
  slug: 'earn-sip-platform',
  title: 'Earn — SIP Platform',
  role: 'Backend Developer',
  company: 'ET Money',
  period: 'Jun 2022 – Present',
  tagline: 'Investment & SIP platform integrating 10+ third-party APIs, with multithreaded portfolio updates',
  summary: `The Earn microservice handles ET Money's investment and SIP (Systematic Investment Plan)
functionality — integrating 10+ third-party APIs (Dashboard, CreateInvestor, AddMoney, WithdrawMoney) across
Java microservices, optimizing the core portfolio-update job via multithreading, and building internal CRM
pages that materially reduced operations team query resolution time.`,

  techStack: [
    'Java', 'Spring Boot', 'Microservices', 'Multithreading', 'REST APIs',
    'Third-Party API Integration', 'MySQL', 'Batch Processing',
  ],

  keyResults: [
    '45% improvement in investment processing efficiency (10+ API integration)',
    '65% reduction in portfolio update time (multithreading optimization)',
    '15% increase in user engagement from SIP feature',
    '25% growth in module revenue',
    '35% reduction in ops team query resolution time (internal CRM pages)',
  ],

  architectureDiagram: `flowchart TB
    subgraph Earn["Earn Microservice"]
        InvestorSvc["Investor Management\\n(CreateInvestor)"]
        MoneySvc["Money Movement\\n(AddMoney / WithdrawMoney)"]
        SipSvc["SIP Scheduling Service"]
        UpdateJob["UpdateHoldingsAndPortfolio Job\\n(multithreaded)"]
        CrmPages["Internal CRM Pages"]
    end
    ThirdParty["10+ Third-Party APIs\\n(Dashboard, CreateInvestor, AddMoney, WithdrawMoney)"]
    MySQL[("MySQL\\nInvestors, Holdings, SIPs")]
    OpsTeam["Operations Team"]

    InvestorSvc <--> ThirdParty
    MoneySvc <--> ThirdParty
    SipSvc --> UpdateJob
    UpdateJob --> MySQL
    CrmPages --> MySQL
    OpsTeam --> CrmPages`,

  deepDiveSections: [
    {
      title: 'Integrating 10+ Third-Party APIs Reliably',
      content: `Each third-party API (Dashboard, CreateInvestor, AddMoney, WithdrawMoney) represents a
distinct external dependency with its own contract, failure modes, and latency characteristics. Achieving a
45% improvement in investment processing efficiency required more than just calling these APIs — it meant
designing consistent error handling and retry behavior across all of them (since real money movement
operations can't silently fail or duplicate), and standardizing how each integration's response mapped into
Earn's internal domain model, following the same Adapter-based isolation principle used across ET Money's
other integrations (see [[smallcase-integration]] and [[rm-web-portal]]'s Zoho sync).`,
    },
    {
      title: 'UpdateHoldingsAndPortfolio — The Multithreading Optimization',
      content: `This job recalculates holdings and portfolio state, originally running sequentially
across all investors — a clear candidate for parallelization since each investor's update is independent of
every other's. Submitting per-investor (or per-batch) work to a properly-sized thread pool (sized for the
I/O-bound nature of the work — waiting on DB reads/writes per investor rather than heavy computation) cut
runtime by 65%. See [[multithreading-and-concurrency]] for the general pattern and thread-pool-sizing
reasoning this optimization is a direct real-world instance of.`,
    },
    {
      title: 'SIP Feature — Engagement and Revenue Impact',
      content: `Delivering SIP (recurring, scheduled investment) functionality inside the Earn
microservice required reliable scheduling (ensuring a SIP fires on its due date, exactly once, even if the
service restarts or a scheduled run fails partway) and idempotent execution (a retried SIP execution must
never double-invest). The feature drove a 15% increase in user engagement and 25% growth in module revenue
— SIPs being a recurring commitment mechanism that keeps users actively engaged with the platform
month over month, unlike one-off lump-sum investments.`,
    },
    {
      title: 'Internal CRM Pages — Reducing Operations Overhead',
      content: `Beyond the user-facing platform, internal CRM pages were built to give the operations team
direct visibility into investor/SIP/transaction state without needing to file a query to engineering for
every investigation — cutting query resolution time by 35%. This reflects a common but easily overlooked
lever for engineering impact: internal tooling that reduces a support/operations team's dependency on
engineering for routine investigations frees both teams to focus on higher-value work.`,
    },
  ],

  tradeoffs: [
    'Multithreaded portfolio updates (65% faster, requires careful thread-pool sizing and independence between investor updates) vs sequential processing (simpler, but far slower at scale).',
    'Building internal CRM tooling (upfront engineering investment) vs handling every ops query as an ad-hoc engineering request (no upfront cost, but ongoing engineering time drain and slower resolution).',
  ],

  possibleImprovements: [
    'Move SIP execution to an event-driven model (see [[event-driven-architecture]]) with the Outbox pattern for guaranteed-exactly-once-effect scheduling, rather than a purely time-triggered batch job.',
    'Add circuit breakers around each of the 10+ third-party API integrations so a single degraded external dependency doesn\'t cascade into broader Earn service slowness.',
  ],

  interviewQuestions: [
    {
      question: 'Walk me through the multithreading optimization that cut the portfolio update job\'s runtime by 65%. What made this safe to parallelize?',
      answer: `The UpdateHoldingsAndPortfolio job recalculates each investor's holdings/portfolio state
independently — investor A's update has no dependency on investor B's, which is exactly the property that
makes a workload safely parallelizable without needing extra synchronization between units of work. The
job was rewritten to submit per-investor (or per-batch) updates to a fixed thread pool sized for the
workload's actual nature — since each unit of work is mostly waiting on database reads/writes rather than
heavy CPU computation, the pool was sized above the core count (I/O-bound sizing), keeping the CPU
productive while other threads waited on I/O. This delivered the 65% runtime reduction. The key
correctness consideration was confirming there was truly no shared mutable state being written across
different investors' updates — if there had been, additional locking would\'ve been needed, potentially
eating into the parallelization gains.`,
      followUps: [
        'How would you verify there\'s no shared mutable state between investor updates before parallelizing this job?',
        'What would you monitor to confirm this optimization is holding up in production over time as data volume grows?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'hard',
    },
    {
      question: 'How would you ensure a scheduled SIP investment executes exactly once, even if the service crashes mid-execution?',
      answer: `Two complementary mechanisms: reliable scheduling (the SIP due date and execution status
tracked durably in the database, not just an in-memory timer, so a service restart doesn\'t lose track of
which SIPs are due) and idempotent execution (each SIP execution attempt keyed by a unique identifier — e.g.
SIP ID + due date — so if a retry happens after a partial failure, the system can detect "this was already
processed" and avoid double-investing, the same idempotency-key pattern used for safe API retries in
[[rest-api-design]]).`,
      companyTags: ['Amazon', 'PhonePe', 'Razorpay', 'CRED'],
      difficulty: 'medium',
    },
  ],

  externalResources: [
    { title: 'Java Concurrency Utilities', url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html', source: 'Oracle Docs', description: 'Official reference for the multithreading primitives behind the portfolio-update job optimization.' },
  ],
};
