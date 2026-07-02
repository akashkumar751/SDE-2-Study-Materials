import type { ProjectDeepDive } from '@/types/content';

export const rmWebPortal: ProjectDeepDive = {
  slug: 'rm-web-portal',
  title: 'RM Web Portal',
  role: 'Backend Owner & Lead Developer',
  company: 'ET Money',
  period: 'Jun 2022 – Present',
  tagline: 'Internal relationship-manager platform behind ET Money\'s top revenue product',
  summary: `The RM Web Portal is the internal platform relationship managers (RMs) use to manage
investor relationships end-to-end: recommending portfolio actions, booking meetings, sending
investment recommendations, and keeping a bidirectional sync with the company's CRM (Zoho). As
backend owner, the core engineering challenges were concurrency (many RMs booking meeting slots
simultaneously), data consistency across two systems of record (internal DB and Zoho CRM), and
reliability at scale (on-call for a system processing ₹10Cr+ with 99.9%+ uptime).`,

  techStack: [
    'Java', 'Spring Boot', 'Spring Data JPA', 'Hibernate', 'MySQL', 'Redis',
    'REST APIs', 'Microservices', 'Zoho CRM API', 'Multithreading', 'Batch Processing',
    'Grafana', 'Kibana',
  ],

  keyResults: [
    '₹10 Cr+ processed through the system',
    '60% faster API response time (Redis caching on slot-availability queries)',
    '80% fewer double-booking incidents (configurable meeting-booking engine)',
    '70% fewer data-inconsistency incidents (bidirectional Zoho CRM sync)',
    '45% less manual effort (rule-based RM auto-assignment engine)',
    '56% faster onboarding (automated Java data-seeding pipelines)',
    '99.9%+ uptime as on-call engineer',
  ],

  architectureDiagram: `flowchart TB
    subgraph Client["RM Web Portal (Frontend)"]
        UI[RM Dashboard UI]
    end

    subgraph Backend["Java / Spring Boot Microservices"]
        RMService["RMService\\n(portfolio recommendations)"]
        BookingEngine["Meeting-Booking Engine\\n(concurrent slot mgmt)"]
        InvestmentAPI["Investment Action API\\n(create/update investment)"]
        AssignEngine["Rule-Based Assignment Engine\\n(RM ↔ user matching)"]
        SyncService["Zoho Sync Service\\n(bidirectional)"]
    end

    Redis[("Redis\\nslot-availability cache")]
    MySQL[("MySQL\\nRMs, meetings, investments, users")]
    Zoho[("Zoho CRM\\ngoals · meetings · actions · investments")]
    ETMoneyApp["ET Money App\\n(~5k active users)"]

    UI --> RMService
    UI --> BookingEngine
    UI --> InvestmentAPI
    RMService --> MySQL
    BookingEngine --> Redis
    BookingEngine --> MySQL
    InvestmentAPI --> MySQL
    InvestmentAPI --> ETMoneyApp
    AssignEngine --> MySQL
    SyncService <--> Zoho
    SyncService <--> MySQL`,

  deepDiveSections: [
    {
      title: 'Meeting-Booking Engine — Concurrency Design',
      content: `Multiple relationship managers book meeting slots concurrently, and naive
"check availability, then book" logic is a classic TOCTOU (time-of-check to time-of-use) race:
two RMs can both read "slot open" and both write a booking before either sees the other's write.

The fix combines three things: (1) a database-level uniqueness constraint on (RM, date, slot)
as the ultimate source of truth — the last line of defense even if application logic has a bug;
(2) Redis-backed slot-availability caching for fast reads, invalidated synchronously in the same
transaction as a successful booking write (not after the fact); (3) making the booking engine
**configurable** — slot duration, buffer time, per-RM working hours — as data rather than hardcoded
logic, so product changes didn't require redeploys. This combination cut double-booking incidents
by 80%.`,
      diagram: `sequenceDiagram
    participant RM_A
    participant RM_B
    participant API as Booking API
    participant Cache as Redis
    participant DB as MySQL (unique constraint)

    RM_A->>API: Book slot T on 2026-07-05
    RM_B->>API: Book slot T on 2026-07-05 (concurrent)
    API->>Cache: Check availability(T)
    API->>DB: INSERT booking (unique on RM/date/slot)
    DB-->>API: RM_A: success
    API->>Cache: Invalidate slot T (same tx)
    API-->>RM_A: 200 Booked
    Note over DB: RM_B's INSERT hits unique constraint
    DB-->>API: RM_B: constraint violation
    API-->>RM_B: 409 Slot no longer available`,
    },
    {
      title: 'Redis Caching Strategy',
      content: `Slot-availability queries were hit on every dashboard load and every booking
attempt, and were expensive to compute directly against MySQL under concurrent load (aggregating
across an RM's existing bookings, working hours, and blocked time). Cache-aside pattern: read
cache first, populate on miss, and — critically — invalidate synchronously on every successful
booking write so the cache can never show a slot as available after it's been taken. This alone
delivered a 60% reduction in API response time. See [[caching-strategies]] for the general pattern
this is an instance of.`,
    },
    {
      title: 'Bidirectional Zoho CRM Sync',
      content: `RMService is the internal system of record for goals, meetings, actions, and
investments, but Zoho CRM is what RMs and managers actually work in day-to-day for relationship
tracking — so the two had to stay in sync in both directions without either becoming the sole
source of truth. Conflicts (e.g. a meeting rescheduled in Zoho while also being modified
internally) are the central hard problem in any bidirectional sync. The approach: field-level
last-write-wins with timestamps for low-stakes fields, plus an explicit conflict-resolution path
for high-stakes fields (investment actions), and idempotent sync operations so a retried sync
message never double-applies a change. This cut data-inconsistency incidents by 70%.`,
    },
    {
      title: 'Rule-Based RM Auto-Assignment Engine',
      content: `Previously RMs were assigned to users manually. The rule-based engine evaluates
criteria (portfolio size, geography, RM capacity/load, specialization) to auto-assign a matching
RM to each user, reducing manual assignment effort by 45% and improving load balance across the
RM team. Designed as a rules table (not hardcoded conditionals) so business/product could tune
assignment criteria without an engineering change.`,
    },
    {
      title: 'On-Call & Reliability (₹10 Cr+ system, 99.9%+ uptime)',
      content: `Being on-call for a system processing ₹10Cr+ in recommended/actioned investments
meant reliability work was as important as feature work: Grafana dashboards and Kibana log
aggregation for observability, automated Java data-seeding pipelines to make environment/onboarding
setup repeatable (cutting onboarding time by 56%), and treating the investment-action API and
booking engine as the highest-criticality paths for alerting given their direct revenue impact.`,
    },
  ],

  tradeoffs: [
    'DB unique constraint as the ultimate correctness guard vs relying purely on cache/application-level locking — the constraint is slower per-write but is the only thing that\'s correct even if a bug exists upstream.',
    'Field-level last-write-wins (simple, works for low-stakes fields) vs explicit conflict resolution (slower to build, necessary for high-stakes fields like investment actions) in the Zoho sync.',
    'Configurable rule-based assignment (flexible, more upfront design) vs hardcoded assignment logic (faster to ship, brittle to change).',
  ],

  possibleImprovements: [
    'Move slot-booking conflict handling fully event-driven (publish booking events, have availability views rebuild from the event log) to make the read model easier to scale independently.',
    'Add a formal reconciliation job comparing RMService and Zoho state periodically, to catch sync drift proactively rather than only on next-write conflict.',
    'Introduce distributed tracing (e.g. OpenTelemetry) across RMService, Booking Engine, and Zoho Sync to make cross-service latency/failure attribution faster during on-call.',
  ],

  interviewQuestions: [
    {
      question: 'Tell me about a system you owned end-to-end. What was the hardest concurrency problem you solved?',
      answer: `The RM Web Portal's meeting-booking engine: multiple relationship managers could
attempt to book the same slot concurrently, and a naive check-then-book flow is a TOCTOU race. The
fix layered three defenses — a DB-level unique constraint as the ultimate guard, Redis caching for
fast availability reads invalidated synchronously on every successful booking (same transaction,
not after the fact), and making the engine's rules (slot duration, buffers, working hours)
configurable data rather than hardcoded logic. This cut double-booking incidents by 80% while also
delivering a 60% API latency improvement from the caching layer.`,
      followUps: [
        'Why put a unique constraint at the DB level instead of relying on the cache invalidation alone?',
        'What HTTP status/response would you return to the RM who loses the race, and how should the frontend handle it?',
        'How would this design change if RMs were distributed across multiple regions with regional DB replicas?',
      ],
      crossQuestions: [
        'If Redis went down entirely, does the system remain correct (even if slower)?',
        'What monitoring would tell you this system was starting to regress before double-bookings actually happened?',
      ],
      companyTags: ['Razorpay', 'PhonePe', 'CRED', 'Flipkart', 'Amazon'],
      difficulty: 'hard',
    },
    {
      question: 'How did you design the bidirectional sync between your service and Zoho CRM? How do you handle conflicts?',
      answer: `Two systems can independently modify the same logical entity (a meeting, a goal), so
naive one-directional "last sync wins" isn't safe. The approach used field-level last-write-wins
with timestamps for lower-stakes fields, and explicit conflict resolution for high-stakes fields
like investment actions — plus making every sync operation idempotent (keyed by an operation ID)
so a retried webhook/poll never double-applies a change. This cut data-inconsistency incidents by
70%. The remaining risk is silent drift, which is why a periodic reconciliation job comparing both
systems' state is a natural next improvement.`,
      followUps: [
        'What happens if Zoho is unreachable when your service tries to sync a change — how do you avoid losing it?',
        'How would you detect sync drift that neither side\'s write path caught?',
      ],
      companyTags: ['Amazon', 'Uber', 'Atlassian'],
      difficulty: 'hard',
    },
    {
      question: 'Describe the rule-based RM-assignment engine. Why build a rules engine instead of hardcoding the logic?',
      answer: `The assignment engine matches RMs to users based on criteria like portfolio size,
geography, and RM capacity. Building it as a configurable rules table rather than hardcoded
conditionals meant product/business could tune assignment criteria without needing an engineering
release for every policy tweak — important because assignment policy changes far more often than
the underlying matching mechanism. It reduced manual assignment effort by 45% and improved
cross-team load balance.`,
      followUps: [
        'How would you evolve this from a rules table to a scored/weighted matching model?',
        'How do you handle the cold-start problem for a brand-new RM with no historical load data?',
      ],
      companyTags: ['Google', 'Microsoft', 'PhonePe'],
      difficulty: 'medium',
    },
    {
      question: 'You were on-call for a system processing ₹10Cr+. What did that responsibility actually involve day to day, and what would you improve?',
      answer: `On-call meant treating observability as a first-class part of the system, not an
afterthought: Grafana for metrics dashboards and Kibana for log aggregation across the
investment-action API and booking engine, since those were the highest revenue-criticality paths.
Automated Java data-seeding pipelines also reduced onboarding/environment-setup time by 56%,
indirectly reducing on-call load by making environments reproducible instead of manually configured.
The clearest next improvement would be distributed tracing across the RMService / Booking Engine /
Zoho Sync boundary, since today's biggest on-call time sink is attributing a latency spike or error
to the right service quickly across that chain.`,
      followUps: [
        'Walk me through what you\'d check first when paged for a spike in booking-API latency.',
        'How do you decide what\'s worth paging for vs what can wait for business hours?',
      ],
      companyTags: ['Amazon', 'Uber', 'Atlassian', 'CRED'],
      difficulty: 'medium',
    },
  ],

  externalResources: [
    { title: 'Transactional Outbox Pattern', url: 'https://microservices.io/patterns/data/transactional-outbox.html', source: 'microservices.io', description: 'The pattern most relevant to keeping this project\'s internal DB and Zoho CRM reliably in sync.' },
  ],
};
