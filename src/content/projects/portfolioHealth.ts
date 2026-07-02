import type { ProjectDeepDive } from '@/types/content';

export const portfolioHealth: ProjectDeepDive = {
  slug: 'portfolio-health',
  title: 'Portfolio Health Analytics',
  role: 'Backend Developer (Full Lifecycle Owner)',
  company: 'ET Money',
  period: 'Jun 2022 – Present',
  tagline: 'Distributed mutual fund analytics microservice delivering alpha, beta, volatility, and XIRR to 100% of enrolled users',
  summary: `Portfolio Health computes core mutual fund analytics — alpha, beta, volatility, and XIRR —
for every enrolled user's portfolio, alongside a multi-factor scoring model and real-time NAV APIs
guaranteeing sub-second valuations. This project was managed through its full lifecycle independently, from
requirements to production, and is a strong example of computationally-intensive financial calculation
running reliably as a distributed microservice at scale.`,

  techStack: [
    'Java', 'Spring Boot', 'Microservices', 'Distributed Systems', 'Multithreading',
    'MySQL', 'REST APIs', 'Query Optimisation', 'Grafana',
  ],

  keyResults: [
    'Delivered fund analytics to 100% of enrolled users',
    'Sub-second NAV valuations via real-time APIs',
    'Multi-factor scoring model for portfolio quality',
    'Full project lifecycle managed independently with no external delays',
  ],

  architectureDiagram: `flowchart TB
    Scheduler["Scheduled Analytics Job"] --> Calc["Analytics Calculation Service\\n(alpha, beta, volatility, XIRR)"]
    Calc --> HoldingsDB[("Holdings & Transactions DB")]
    Calc --> ScoringModel["Multi-Factor Scoring Model"]
    ScoringModel --> ResultsDB[("Portfolio Health Results\\n(per user)")]
    NavAPI["Real-Time NAV API"] --> ResultsDB
    NavAPI --> UI["ET Money App UI"]
    ResultsDB --> UI`,

  deepDiveSections: [
    {
      title: 'Computing Alpha, Beta, Volatility, and XIRR at Scale',
      content: `Each metric has a genuinely different computational shape: beta requires regressing a
fund's returns against a benchmark index's returns over a historical window; volatility requires computing
the standard deviation of periodic returns; XIRR (Extended Internal Rate of Return) requires solving for the
discount rate that zeroes the net present value of an irregular cash-flow series (SIPs, lump sums,
withdrawals at different dates) — typically via an iterative numerical method (like Newton-Raphson) since
there's no closed-form solution for irregular cash flows. Running these calculations for every enrolled
user's portfolio required batching and parallelizing the work (see [[multithreading-and-concurrency]]) rather
than computing sequentially, since sequential computation across a large user base wouldn't complete in a
reasonable window.`,
    },
    {
      title: 'Real-Time NAV APIs — Sub-Second Valuation Requirement',
      content: `Displaying a portfolio's current value requires the latest NAV (Net Asset Value) for every
fund held, and users expect this near-instantly when opening the app. Achieving sub-second valuations meant
NAV data needed to be pre-fetched/cached (see [[caching-strategies]]) rather than fetched fresh from an
upstream NAV data provider on every single request — an on-demand fetch-and-compute approach would have
introduced unacceptable latency at the exact moment (app open) where responsiveness matters most for user
experience.`,
    },
    {
      title: 'Multi-Factor Scoring Model — Combining Independent Signals',
      content: `Beyond individual metrics, a composite "portfolio health" score combines multiple factors
(risk-adjusted return, diversification, expense ratio, consistency of returns) into a single, digestible
signal for users who aren't expected to interpret raw alpha/beta numbers themselves. Designing this as a
combination of independently-computable factor scores (rather than one monolithic formula) meant individual
factors could be tuned, added, or reweighted independently as the model evolved — the same "avoid a
monolithic hardcoded formula" principle behind [[rm-web-portal]]'s configurable rule-based assignment
engine.`,
    },
  ],

  tradeoffs: [
    'Pre-computing analytics on a schedule (fast reads, some staleness between computation cycles) vs computing on-demand per request (always fresh, but far too slow for sub-second NAV display at request time).',
    'Multi-factor scoring model (interpretable, independently tunable factors) vs a single complex formula (potentially more "accurate" in some abstract sense, but opaque and hard to evolve incrementally).',
  ],

  possibleImprovements: [
    'Introduce incremental/delta recomputation for portfolios that haven\'t changed since the last cycle, instead of always recomputing analytics for every user on every scheduled run.',
    'Add anomaly detection on computed metrics (e.g. an XIRR calculation that fails to converge or produces an implausible value) to catch data-quality issues before they reach users.',
  ],

  interviewQuestions: [
    {
      question: 'How would you design a system to compute fund analytics (like XIRR) for every user\'s portfolio, given that these calculations are computationally non-trivial and need to scale across a large user base?',
      answer: `XIRR specifically requires an iterative numerical method (like Newton-Raphson) to solve
for the rate that zeroes the NPV of an irregular cash-flow series — there's no closed-form solution, so each
portfolio's calculation has real, non-trivial CPU cost. Rather than computing this synchronously per user
request, I\'d run it as a scheduled batch job, parallelized across users\' portfolios (since each user's
calculation is independent) using a properly-sized thread pool for the CPU-bound nature of the work — see
[[multithreading-and-concurrency]] for how thread pool sizing differs between CPU-bound and I/O-bound
workloads. The computed results would be stored and served from a fast read path (cache/DB), decoupling the
expensive computation from the low-latency read users experience when opening the app.`,
      followUps: [
        'Why would you size the thread pool differently for this CPU-bound analytics job compared to an I/O-bound job like calling external APIs?',
        'How would you detect and handle a portfolio whose XIRR calculation fails to converge (e.g. due to unusual cash-flow patterns)?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'hard',
    },
    {
      question: 'How did you achieve sub-second NAV valuations despite NAV data coming from an upstream source?',
      answer: `By decoupling NAV data ingestion from the user-facing read path — NAV values are fetched/
updated on their own schedule (matching how frequently NAV data actually changes, typically once daily for
mutual funds) and cached/stored for fast retrieval, rather than fetched fresh from the upstream provider on
every single user request. This is the same cache-aside principle from [[caching-strategies]] applied to a
data source that updates infrequently relative to how often it's read — since NAV genuinely only changes
once a day, caching it aggressively introduces essentially zero staleness risk while eliminating upstream
API latency from the critical path of a user opening their portfolio view.`,
      companyTags: ['Amazon', 'PhonePe', 'Razorpay'],
      difficulty: 'medium',
    },
  ],

  externalResources: [
    { title: 'Redis Documentation', url: 'https://redis.io/docs/latest/', source: 'Redis Docs', description: 'Reference for the caching layer behind this project\'s sub-second NAV valuation guarantee.' },
  ],
};
