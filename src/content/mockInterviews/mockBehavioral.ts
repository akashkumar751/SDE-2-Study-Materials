import type { Topic } from '@/types/content';

export const mockBehavioral: Topic = {
  slug: 'mock-behavioral',
  title: 'Behavioral Mock',
  category: 'mock-interviews',
  subcategory: 'Mock Interviews',
  difficulty: 'intermediate',
  estimatedReadMinutes: 25,
  tags: ['mock-interview', 'behavioral', 'star-method'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `A 6-question behavioral mock session covering the most commonly asked question categories.
Answer each one out loud using STAR (see [[behavioral-questions]]) before checking the model answer
framework — the goal isn't matching the model answer's content, but confirming your own real story hits the
same structural beats.`,

  theory: `**How to score yourself on this mock**: For each question, check whether your answer (1) used
a real, specific story (not a generalized/hypothetical one), (2) clearly separated Situation/Task from
Action (and didn't rush Action), (3) included a quantified or clearly-stated Result, and (4) stayed
appropriately concise (roughly 1.5-2 minutes per answer, not 5+).`,

  diagram: `flowchart LR
    Q1["Ownership"] --> Q2["Technical Challenge"]
    Q2 --> Q3["Conflict/Disagreement"]
    Q3 --> Q4["Failure/Mistake"]
    Q4 --> Q5["Ambiguity"]
    Q5 --> Q6["Cross-functional Collaboration"]`,

  examples: [],

  productionExample: `Each question below is answerable using real stories from [[rm-web-portal]],
[[earn-sip-platform]], [[portfolio-health]], or [[smallcase-integration]] — practice mapping each of your
own real project stories to more than one of these question categories, since the same story often fits
several angles depending on which part you emphasize.`,

  commonMistakes: [
    'Using a hypothetical or generalized answer instead of one specific real story.',
    'Rushing through Action (what you specifically did) to get to the Result faster.',
    'Going over 3+ minutes per answer, losing the interviewer\'s attention and time budget for follow-ups.',
    'Reusing the exact same story for every question without adapting which details/angle get emphasized.',
  ],

  bestPractices: [
    'Answer out loud with a timer (aim for 1.5-2 minutes per answer).',
    'Use real, specific stories — never hypothetical or generalized ones.',
    'Practice adapting the same strong stories to different question angles rather than needing 6 unique stories.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Q1 (Ownership): Tell me about a project you owned end-to-end.',
      answer: `Model framework: pick a project where you had genuine end-to-end responsibility (not just
a contributor role), and be specific about the scope of your ownership — design decisions, trade-offs made,
and how you handled it through to production. A strong real example: owning the RM Web Portal's backend as
lead developer, from designing the meeting-booking engine's concurrency approach through to its production
impact (80% fewer double-bookings). See [[rm-web-portal]] for the full technical narrative to draw from.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
    },
    {
      question: 'Q2 (Technical Challenge): Describe the most technically challenging problem you\'ve solved.',
      answer: `Model framework: pick a problem with genuine technical depth (not just effort/time spent),
explain why it was hard (what made the naive approach insufficient), and walk through your actual solution
with enough technical specificity that a technical interviewer could follow and probe it. A strong real
example: the meeting-booking concurrency problem — layering a Redis TTL hold with a DB unique constraint to
solve double-booking correctly while keeping the booking flow fast.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Google', 'Microsoft'],
    },
    {
      question: 'Q3 (Conflict/Disagreement): Tell me about a time you disagreed with a technical decision.',
      answer: `Model framework: describe a genuine disagreement, how you advocated for your position with
reasoning/data (not just opinion), and — critically — how you handled the outcome regardless of which way it
went, including genuinely committing to a decision that went against your recommendation if that\'s how it
played out. This tests professional maturity, not whether you were "right."`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Uber'],
    },
    {
      question: 'Q4 (Failure/Mistake): Tell me about a time you made a mistake or something went wrong.',
      answer: `Model framework: choose something genuinely real (not trivial, not catastrophic), own it
directly without excessive self-flagellation, and clearly state what specifically changed in how you work
as a result. Interviewers are testing self-awareness and growth, not looking to judge the mistake itself.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
    },
    {
      question: 'Q5 (Ambiguity): Tell me about a time you had to work with unclear or incomplete requirements.',
      answer: `Model framework: describe the ambiguity specifically, how you gathered enough information
to move forward reasonably (rather than either freezing or guessing blindly), and how the situation
resolved. This tests bias for action combined with good judgment under uncertainty.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Uber', 'Google'],
    },
    {
      question: 'Q6 (Cross-functional Collaboration): Tell me about a time you worked closely with non-engineering teams (product, design, QA, ops).',
      answer: `Model framework: describe the collaboration specifically — what the other team needed from
you, how you communicated technical constraints/trade-offs to a non-technical audience, and the outcome. A
strong real example: coordinating across product, design, and QA throughout the Smallcase integration's
delivery cycle to achieve a zero-defect launch, or building internal CRM pages that reduced the operations
team's dependency on engineering for routine queries.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Flipkart', 'Atlassian'],
    },
  ],

  cheatSheet: `- 6 categories: Ownership, Technical Challenge, Conflict, Failure, Ambiguity, Cross-functional Collaboration.
- Score yourself on: real specific story, Action emphasis, quantified Result, appropriate length (1.5-2 min).
- Adapt your best 5-6 real stories across multiple question categories rather than needing unique stories per question.`,

  flashcards: [
    { front: 'What should you check when self-scoring a mock behavioral answer?', back: 'Real specific story (not hypothetical), clear Action emphasis, quantified Result, appropriate length (~1.5-2 min).' },
  ],

  quiz: [
    {
      question: 'What is the ideal target length for a single behavioral interview answer?',
      options: ['30 seconds', 'Roughly 1.5-2 minutes', '5+ minutes for full detail', 'As long as possible to show thoroughness'],
      correctIndex: 1,
      explanation: 'Roughly 1.5-2 minutes keeps answers focused and leaves room for interviewer follow-ups, without losing their attention.',
    },
  ],

  revisionSummary: `Practice all 6 major behavioral question categories with real, specific stories,
timed to 1.5-2 minutes each, emphasizing Action and a clearly quantified Result. Adapt your strongest
stories across categories rather than needing a unique story per question.`,

  relatedTopics: ['behavioral-questions', 'rm-web-portal'],

  externalResources: [
    { title: 'Situation, Task, Action, Result (STAR)', url: 'https://en.wikipedia.org/wiki/Situation,_task,_action,_result', source: 'Wikipedia', description: 'A concise reference for the STAR structure this mock format practices.' },
  ],
};
