import type { Topic } from '@/types/content';

export const mockResumeBased: Topic = {
  slug: 'mock-resume-based',
  title: 'Resume-Based Mock',
  category: 'mock-interviews',
  subcategory: 'Mock Interviews',
  difficulty: 'advanced',
  estimatedReadMinutes: 25,
  tags: ['mock-interview', 'resume', 'project-deep-dive'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `A resume-deep-dive mock modeled directly on Akash's actual resume — this is the round where
an interviewer picks a bullet point and asks you to go three levels deep on it. Every question here maps to
a real resume claim; if any of these feel hard to answer fluently, that's exactly the gap worth closing
before a real interview.`,

  theory: `**Why this round matters most**: Unlike DSA or generic system design, a resume deep-dive round
cannot be prepared for with generic study — it specifically tests whether YOUR claimed achievements hold up
under real scrutiny. An interviewer who senses a resume bullet doesn't hold up under questioning will
discount everything else on the resume too, making this one of the highest-risk, highest-reward rounds to
prepare deeply for.

**The "three levels deep" test**: Level 1 — what did you build (the resume bullet itself). Level 2 — how
did it actually work technically (architecture, key decisions). Level 3 — why did you make the specific
choices you did, what alternatives did you consider, what would you do differently now. Most candidates can
answer Level 1 fluently; Level 2 separates prepared candidates; Level 3 is where genuine expertise shows.`,

  diagram: `flowchart LR
    L1["Level 1: What did you build?"] --> L2["Level 2: How did it work technically?"]
    L2 --> L3["Level 3: Why those choices?\\nWhat would you change now?"]`,

  examples: [],

  productionExample: `Every question in this mock is answerable in full technical depth using the
project deep-dive pages on this platform — [[rm-web-portal]], [[smallcase-integration]],
[[portfolio-health]], and [[earn-sip-platform]] — since they were built specifically to prepare for exactly
this round.`,

  commonMistakes: [
    'Being able to describe WHAT was built but not HOW it worked technically (stuck at Level 1).',
    'Not being able to explain WHY specific technical choices were made, or what alternatives existed.',
    'Inflating or vaguely describing individual contribution on a team project instead of being precise about your specific role.',
    'Not having a ready answer for "what would you do differently now" — a near-universal follow-up.',
  ],

  bestPractices: [
    'Practice going three levels deep on every single resume bullet, not just the ones you expect to be asked about.',
    'Be precise about individual contribution vs team contribution on every project.',
    'Prepare a genuine "what I\'d do differently now" answer for each major project — this is asked more often than expected.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: '"You mention a configurable meeting-booking engine that reduced double-booking incidents by 80%." Walk me through exactly how you designed and built this.',
      answer: `Level 2/3 answer: The core problem was concurrent slot booking across multiple relationship
managers causing double-booking. The design layered a fast Redis SET-NX-with-TTL lock (giving immediate UX
feedback when a slot was taken) with a database-level unique constraint on (RM, date, slot) as the actual
correctness guarantee — chosen specifically because relying on the lock alone wouldn't be safe against edge
cases like a paused process after TTL expiry. "Configurable" meant slot duration, buffer time, and per-RM
working hours were modeled as data, not hardcoded logic, so product changes didn't require engineering
redeploys. What I\'d do differently now: move to a fully event-driven booking model where availability views
are built from an event log, making the read path easier to scale independently. Full detail in
[[rm-web-portal]].`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
    },
    {
      question: '"You integrated 10+ third-party APIs, improving investment processing efficiency by 45%." What specifically made this hard, and how did you measure the 45%?',
      answer: `Level 2/3 answer: The difficulty wasn\'t any single API integration — it was maintaining
consistent error handling, retry behavior, and domain-model translation across 10+ DIFFERENT external
contracts (Dashboard, CreateInvestor, AddMoney, WithdrawMoney), each with its own failure modes and latency
characteristics, while ensuring real money-movement operations couldn\'t silently fail or duplicate. The 45%
efficiency measurement would typically come from processing time/throughput before vs after the integration
work — being ready to discuss what "processing efficiency" specifically meant in context (fewer manual
steps? faster end-to-end latency? higher successful-transaction rate?) is exactly the kind of follow-up this
question invites. Full detail in [[earn-sip-platform]].`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'PhonePe', 'Razorpay'],
    },
    {
      question: '"You led the Smallcase integration with zero production defects." How did you actually achieve zero defects on a launch this complex?',
      answer: `Level 2/3 answer: Zero-defect launches don\'t happen by accident — they come from disciplined
testing at the integration boundary specifically (since a third-party API you don\'t control is the highest-
risk part of any such integration): unit tests for the Adapter layer\'s translation logic, integration
testing against Smallcase\'s available sandbox, and continuous QA collaboration throughout the delivery cycle
rather than a single testing phase at the end. Also worth mentioning: isolating the integration behind a
dedicated Adapter layer meant a bug in the third-party contract translation would be caught and contained
there, rather than propagating into core portfolio/insight logic. Full detail in
[[smallcase-integration]].`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Flipkart', 'Atlassian'],
    },
  ],

  cheatSheet: `- This round tests whether your resume claims hold up under real scrutiny — prepare accordingly.
- Practice 3 levels deep on every bullet: what you built, how it worked technically, why those specific choices.
- Have a ready "what I'd do differently now" answer for every major project.
- Be precise about individual vs team contribution.`,

  flashcards: [
    { front: 'What are the 3 levels of depth an interviewer probes on a resume bullet?', back: 'What did you build, how did it work technically, and why did you make those specific choices (+ what would you change now).' },
    { front: 'Why is the resume deep-dive round especially high-stakes?', back: 'An interviewer who finds one claim doesn\'t hold up under scrutiny tends to discount everything else on the resume.' },
  ],

  quiz: [
    {
      question: 'What typically separates a well-prepared candidate from an underprepared one in a resume deep-dive round?',
      options: [
        'Being able to restate the resume bullet itself',
        'Being able to explain the technical HOW and WHY behind the achievement, not just what was built',
        'Having a longer resume',
        'Avoiding follow-up questions',
      ],
      correctIndex: 1,
      explanation: 'Most candidates can restate what they built; going deep on how it worked and why specific choices were made is what differentiates strong answers.',
    },
  ],

  revisionSummary: `Every resume bullet is a potential three-levels-deep interview question. Practice
explaining the technical HOW and WHY behind each achievement, not just restating what was built, and always
have a "what I'd do differently now" answer ready.`,

  relatedTopics: ['rm-web-portal', 'resume-review', 'behavioral-questions'],

  externalResources: [
    { title: 'Interviewing.io — Practice With Real Engineers', url: 'https://interviewing.io/', source: 'Interviewing.io', description: 'Anonymous mock interviews with engineers from top companies, including project-deep-dive-style sessions.' },
  ],
};
