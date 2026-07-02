import type { Topic } from '@/types/content';

export const companyAmazon: Topic = {
  slug: 'company-amazon',
  title: 'Amazon',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 16,
  tags: ['company-prep', 'amazon', 'leadership-principles'],
  companies: ['Amazon'],

  overview: `Amazon's interview process is distinctly built around its 16 Leadership Principles (LPs) —
every single round, including the "technical" ones, weaves in behavioral questions mapped to specific LPs.
Underestimating LP prep relative to DSA prep is the most common mistake candidates make for Amazon
specifically.`,

  theory: `**Process shape**: Online assessment (DSA + work simulation), phone screen (DSA + LP questions),
onsite/virtual loop of 4-5 rounds, each blending a coding problem with 1-2 LP-based behavioral questions —
plus often one "Bar Raiser" round (an interviewer from outside the immediate hiring team, specifically
focused on maintaining a consistently high bar across all Amazon hires) whose assessment carries significant
weight in the final decision.

**Leadership Principles are evaluated in EVERY round**: Unlike companies with a single dedicated behavioral
round, Amazon interviewers routinely ask "tell me about a time..." questions mapped to specific LPs
(Ownership, Bias for Action, Dive Deep, Deliver Results, Disagree and Commit, Customer Obsession, and more)
within otherwise "technical" interview slots — prepare STAR stories (see [[behavioral-questions]]) mapped
explicitly to multiple LPs, since you genuinely cannot skip this prep for Amazon.

**Coding round expectations**: Standard DSA difficulty (medium-heavy), with working, reasonably efficient
solutions expected — the bar is somewhat more forgiving on absolute optimality than Google's, but LP
questions woven into the same round mean time management across both halves matters.

**System design expectations**: For SDE-2 (L5-equivalent), expect a moderately-scoped system design
problem with emphasis on trade-off reasoning and the ability to go deep on a component when pushed, plus LP
alignment (e.g. how you'd handle ambiguous requirements — Bias for Action, Dive Deep).

**Prep strategy**: Have at least 2-3 stories mapped to EACH major LP (Ownership, Dive Deep, Deliver
Results, Customer Obsession, Disagree and Commit are the most frequently probed) — reusing strong stories
across multiple LPs (see [[behavioral-questions]]) is efficient prep, since the same story often
demonstrates several principles depending on which angle is emphasized.`,

  diagram: `flowchart LR
    OA["Online Assessment"] --> Phone["Phone Screen\\n(DSA + LP)"]
    Phone --> Onsite["Onsite Loop (4-5 rounds)\\nCoding + LP woven into every round"]
    Onsite --> BarRaiser["Bar Raiser assessment\\n(significant weight)"]`,

  examples: [],

  productionExample: `A candidate with strong, specific LP-mapped stories drawn from real project
ownership (e.g. owning a system's concurrency redesign end-to-end — Ownership and Dive Deep; making a
caching design trade-off under time pressure — Bias for Action) consistently outperforms a candidate with
only strong DSA skills at Amazon specifically, since LP signal is collected across every round, not
isolated to one.`,

  commonMistakes: [
    'Underpreparing Leadership Principle stories relative to DSA prep.',
    'Having only one or two behavioral stories, forcing awkward reuse when multiple different LPs come up.',
    'Not explicitly naming or connecting your answer to the LP being probed when it\'s clearly relevant.',
    'Treating the Bar Raiser round as "just another interviewer" rather than recognizing its outsized weight in the final decision.',
  ],

  bestPractices: [
    'Prepare 2-3 stories mapped to each major Leadership Principle, reusing strong stories across multiple LPs where they genuinely fit.',
    'Expect LP-based behavioral questions in EVERY round, not just a dedicated behavioral slot.',
    'Practice time management for rounds blending coding and behavioral questions.',
    'Research Amazon\'s full list of 16 Leadership Principles specifically, not just the most commonly cited ones.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'How is Amazon\'s interview process structurally different from most other companies, and how should you prepare differently as a result?',
      answer: `Leadership Principles are evaluated in EVERY round, not confined to a single dedicated
behavioral interview — a "technical" coding round at Amazon routinely includes 1-2 "tell me about a time..."
questions mapped to specific LPs woven in alongside the coding problem. This means LP story prep needs to be
as deliberate and thorough as DSA prep, not an afterthought — I\'d prepare 2-3 detailed stories for each of
the most commonly probed LPs (Ownership, Dive Deep, Deliver Results, Customer Obsession, Bias for Action,
Disagree and Commit), practiced enough to adapt them to whichever specific LP a given question is fishing
for. Additionally, the Bar Raiser round carries outsized weight in the final hiring decision, so it
shouldn\'t be treated as "just another round."`,
      companyTags: ['Amazon'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- 16 Leadership Principles evaluated in EVERY round, not just a dedicated behavioral slot.
- Process: OA -> phone screen -> onsite loop (4-5 rounds, coding + LP blended) -> Bar Raiser (outsized weight).
- Prepare 2-3 stories per major LP: Ownership, Dive Deep, Deliver Results, Customer Obsession, Bias for Action, Disagree and Commit.
- DSA bar: solid, working, reasonably efficient solutions — somewhat more forgiving on absolute optimality than Google.`,

  flashcards: [
    { front: 'What makes Amazon\'s process structurally distinct?', back: 'Leadership Principles are evaluated in EVERY round via woven-in behavioral questions, not just a dedicated slot.' },
    { front: 'What is a Bar Raiser round?', back: 'A round conducted by an interviewer outside the immediate hiring team, focused on maintaining consistent hiring bar — carries significant weight in the final decision.' },
  ],

  quiz: [
    {
      question: 'How are Amazon\'s Leadership Principles typically evaluated during the interview process?',
      options: ['Only in one dedicated behavioral round', 'Woven into every round, including "technical" ones', 'Only during the recruiter screen', 'They are not actually evaluated in interviews'],
      correctIndex: 1,
      explanation: 'Amazon interviewers routinely ask LP-mapped behavioral questions within otherwise technical interview slots throughout the process.',
    },
  ],

  revisionSummary: `Amazon evaluates Leadership Principles in every round via woven-in behavioral
questions — prepare 2-3 stories per major LP. The Bar Raiser round carries outsized weight. DSA bar is
solid but somewhat more forgiving on absolute optimality than Google's.`,

  relatedTopics: ['behavioral-questions', 'rm-web-portal'],

  externalResources: [
    { title: 'Amazon-Tagged Problems', url: 'https://leetcode.com/company/amazon/', source: 'LeetCode', description: "Curated practice set of Amazon's most frequently asked coding questions." },
  ],
};
