import type { Topic } from '@/types/content';

export const revision30Day: Topic = {
  slug: 'revision-30-day',
  title: '30-Day Revision Plan',
  category: 'revision-hub',
  subcategory: 'Revision Hub',
  difficulty: 'intermediate',
  estimatedReadMinutes: 12,
  tags: ['revision', 'study-plan'],
  companies: [],
  frequentlyAsked: true,

  overview: `A 30-day plan is enough time to genuinely close knowledge gaps (not just review), build real
DSA pattern fluency through repeated practice, and rehearse mock interviews multiple times with visible
improvement between attempts — organized here as 4 weekly themes.`,

  theory: `**Week 1 — Foundations (Core Java, Spring, Databases)**: Work through [[core-java|Core Java]],
[[spring-ecosystem|Spring Ecosystem]], and [[databases|Databases]] sections in full depth — these are the
foundation every other technical discussion builds on, so don't rush this week even if some material feels
familiar.

**Week 2 — Distributed Systems & System Design**: [[microservices-distributed|Microservices &
Distributed Systems]] and [[system-design|System Design]] sections in full, including working through
multiple "Design: X" case studies out loud (not just reading them) — see [[mock-system-design]] for the
practice structure.

**Week 3 — DSA intensive**: Work through this platform's entire [[dsa|DSA]] section pattern by pattern,
but more importantly, supplement with actual problem-solving practice on each pattern (this platform
teaches the pattern; you still need reps solving varied problems within each pattern to build real
fluency) — aim for genuine pattern recognition speed, not memorized solutions.

**Week 4 — Integration: Projects, Company Prep, Mocks, Behavioral**: Deep-dive all your own project pages,
the specific [[company-prep|Company Preparation]] page(s) for your target companies, all 5
[[mock-interviews|Mock Interview]] sessions (run more than once, tracking improvement), and full
[[behavioral-questions]] preparation.

**Throughout all 4 weeks — Daily DSA practice**: Don't front-load all DSA into Week 3 alone; maintaining
even 30-45 minutes of daily DSA practice throughout all 4 weeks (not just Week 3) keeps pattern recognition
sharp and avoids a "DSA cram then forget" cycle.

**Weekly self-check**: At the end of each week, do a quick mock/self-test on that week's material before
moving on — catching a gap in Week 1 is far cheaper to fix than discovering it in Week 4.`,

  diagram: `flowchart TB
    W1["Week 1: Core Java, Spring, Databases"] --> W2["Week 2: Distributed Systems & System Design"]
    W2 --> W3["Week 3: DSA intensive (patterns + practice reps)"]
    W3 --> W4["Week 4: Projects, Company Prep, Mocks, Behavioral"]
    Daily["Daily: 30-45 min DSA practice throughout"] -.spans.-> W1
    Daily -.-> W2
    Daily -.-> W3
    Daily -.-> W4`,

  examples: [],

  productionExample: `The "don't front-load DSA into one week" principle mirrors [[dynamic-programming]]'s
own lesson about avoiding a rushed, cram-based approach to pattern recognition — genuine fluency (like
genuine DP state-identification skill) comes from spaced repetition and varied practice over time, not a
single intensive burst.`,

  commonMistakes: [
    'Front-loading all DSA practice into a single week instead of spacing it across the full 30 days.',
    'Skipping weekly self-checks, only discovering a Week 1 gap during Week 4 mocks when it\'s expensive to fix.',
    'Only reading system design case studies instead of practicing them out loud.',
    'Not running mock interviews more than once — improvement between attempts is a valuable signal.',
  ],

  bestPractices: [
    'Maintain daily DSA practice throughout all 4 weeks, not concentrated in one week.',
    'Do a weekly self-check/mock before moving to the next week\'s material.',
    'Practice system design case studies out loud, not just by reading.',
    'Run mock interviews more than once over the 30 days to track genuine improvement.',
  ],

  tradeoffs: [
    'Spaced practice across all 4 weeks (better long-term retention, requires more sustained discipline) vs concentrated blocks per topic (feels more efficient short-term, weaker retention) — spaced practice wins for genuine fluency.',
  ],

  interviewQuestions: [],

  cheatSheet: `- Week 1: Core Java, Spring, Databases (foundations). Week 2: Distributed Systems & System Design.
- Week 3: DSA intensive — patterns AND practice reps, not just reading.
- Week 4: Projects, Company Prep, Mocks (run multiple times), Behavioral.
- Daily: 30-45 min DSA practice throughout ALL 4 weeks, not just Week 3.
- Weekly self-check/mock before advancing to the next week.`,

  flashcards: [
    { front: 'Why maintain DSA practice throughout all 4 weeks instead of one dedicated week?', back: 'Spaced repetition builds genuine pattern-recognition fluency better than a single concentrated cram burst.' },
    { front: 'What should happen at the end of each week in a 30-day plan?', back: 'A weekly self-check/mock to catch gaps early, before they compound into Week 4.' },
  ],

  quiz: [
    {
      question: 'Why is spacing DSA practice across all 4 weeks better than concentrating it in a single week?',
      options: ['It isn\'t better, concentration is more efficient', 'Spaced repetition builds genuine pattern-recognition fluency more effectively', 'It saves total study time', 'It only matters for beginners'],
      correctIndex: 1,
      explanation: 'Spaced practice over time builds more durable pattern recognition than a single intensive cram period.',
    },
  ],

  revisionSummary: `A 30-day plan: Week 1 foundations, Week 2 distributed systems/design, Week 3 DSA
intensive, Week 4 integration (projects/company/mocks/behavioral) — with daily DSA practice throughout and
weekly self-checks to catch gaps early.`,

  relatedTopics: ['revision-7-day', 'revision-90-day', 'mock-system-design'],

  externalResources: [
    { title: 'The System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', source: 'GitHub', description: 'A comprehensive companion reference for the system design portion of a 30-day plan.' },
  ],
};
