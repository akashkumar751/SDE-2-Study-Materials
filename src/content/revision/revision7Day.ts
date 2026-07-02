import type { Topic } from '@/types/content';

export const revision7Day: Topic = {
  slug: 'revision-7-day',
  title: '7-Day Revision Plan',
  category: 'revision-hub',
  subcategory: 'Revision Hub',
  difficulty: 'beginner',
  estimatedReadMinutes: 10,
  tags: ['revision', 'study-plan'],
  companies: [],
  frequentlyAsked: true,

  overview: `A 7-day plan is enough time for genuine reinforcement (not just review) across every major
area, plus focused practice on your weakest 1-2 areas — but not enough time to learn a fundamentally new
subject area from zero. Structure it as one focus area per day, ending with mocks.`,

  theory: `**Day 1-2 — Core Java & Spring**: Full review of [[multithreading-and-concurrency]],
[[jvm-internals]], [[garbage-collection]], [[spring-boot-core]], [[spring-security]] — these underpin
almost every other technical discussion, so solidify them first.

**Day 3 — System Design**: Review [[caching-strategies]], [[sharding-and-replication]],
[[cap-and-pacelc]], and practice 1-2 of the "Design: X" case studies fully out loud (see
[[mock-system-design]] for the structured practice format).

**Day 4 — DSA focused practice**: Identify your 2-3 weakest patterns from this platform's DSA section and
do focused problem practice specifically there, rather than reviewing patterns you're already comfortable
with.

**Day 5 — Your own projects + Company-specific prep**: Deep review of all 4 project deep-dives
([[rm-web-portal]], [[smallcase-integration]], [[portfolio-health]], [[earn-sip-platform]]), plus the
specific [[company-prep|Company Preparation]] page(s) for your actual upcoming interview(s).

**Day 6 — Full mock interviews**: Run through [[mock-java-spring]], [[mock-dsa]], and
[[mock-behavioral]] as timed, out-loud mocks — this is where gaps in Day 1-5 review actually surface.

**Day 7 — Light review + rest**: Follow the [[revision-1-day]] plan structure — light cheat-sheet review,
your project stories one more time, then rest.`,

  diagram: `flowchart LR
    D1["Day 1-2: Core Java & Spring"] --> D3["Day 3: System Design"]
    D3 --> D4["Day 4: Weakest DSA patterns"]
    D4 --> D5["Day 5: Your projects + company prep"]
    D5 --> D6["Day 6: Full mock interviews"]
    D6 --> D7["Day 7: Light review + rest"]`,

  examples: [],

  productionExample: `Day 4's "focus on weakest patterns, not comfortable ones" principle mirrors good
engineering practice generally — profiling to find the actual gap (see [[performance-optimization]]'s
"profile before optimizing" principle) rather than reviewing what already feels comfortable, which is a
common but low-value instinct under time pressure.`,

  commonMistakes: [
    'Spreading review evenly across all topics regardless of actual weak areas.',
    'Skipping full mock interviews (Day 6) — reading about topics feels productive but doesn\'t surface real gaps the way timed practice does.',
    'Trying to learn a fundamentally new subject area from zero within the 7 days instead of reinforcing existing knowledge.',
    'Not leaving Day 7 as a light-review/rest day, cramming until the very last moment.',
  ],

  bestPractices: [
    'Identify and focus disproportionate time on your actual weakest areas, not comfortable ones.',
    'Include at least one full day of timed, out-loud mock interviews — this surfaces real gaps.',
    'Reserve the final day for light review and rest, not new material.',
    'Prioritize your own project stories and company-specific prep highly — these are the most controllable, highest-ROI areas.',
  ],

  tradeoffs: [
    'Even coverage across all topics (safer against an unexpected question) vs focused practice on weak areas (better use of limited time, assuming you can identify weaknesses accurately) — focused practice generally wins for a 7-day timeline.',
  ],

  interviewQuestions: [],

  cheatSheet: `- Day 1-2: Core Java & Spring fundamentals. Day 3: System Design + 1-2 case studies out loud.
- Day 4: Focused practice on your weakest 2-3 DSA patterns specifically.
- Day 5: Your own project deep dives + company-specific prep.
- Day 6: Full timed mock interviews (Java/Spring, DSA, Behavioral).
- Day 7: Light review + rest, following the 1-Day plan structure.`,

  flashcards: [
    { front: 'What should Day 6 of a 7-day plan focus on?', back: 'Full timed, out-loud mock interviews — this surfaces real gaps that passive review doesn\'t.' },
    { front: 'How should DSA practice time be allocated in a 7-day plan?', back: 'Disproportionately on your weakest 2-3 patterns, not evenly across all patterns.' },
  ],

  quiz: [
    {
      question: 'Why is a full mock interview day valuable in a 7-day revision plan?',
      options: ['It\'s not particularly valuable', 'It surfaces real gaps that passive review doesn\'t reveal', 'It replaces the need for any other study', 'It should be done on Day 1 instead'],
      correctIndex: 1,
      explanation: 'Timed, out-loud practice reveals gaps in articulation and recall that reading alone doesn\'t surface.',
    },
  ],

  revisionSummary: `A 7-day plan: Core Java/Spring, System Design, focused weak-DSA practice, your own
projects + company prep, full mock interviews, then light review and rest. Focus disproportionately on
weak areas and include real timed practice, not just reading.`,

  relatedTopics: ['revision-1-day', 'revision-30-day', 'mock-java-spring'],

  externalResources: [
    { title: 'Pramp — Free Peer Mock Interviews', url: 'https://www.pramp.com/', source: 'Pramp', description: 'Use for the real timed practice sessions this plan recommends, not just reading.' },
  ],
};
