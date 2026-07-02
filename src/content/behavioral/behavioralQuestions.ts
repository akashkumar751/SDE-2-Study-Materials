import type { Topic } from '@/types/content';

export const behavioralQuestions: Topic = {
  slug: 'behavioral-questions',
  title: 'Behavioral Questions',
  category: 'behavioral-hr',
  subcategory: 'Behavioral & HR',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['behavioral', 'star-method', 'interview'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Behavioral interviews at SDE-2 level test whether you can operate with ownership, handle
ambiguity, and work effectively with others — not whether you can recite a perfect story. The highest-value
prep isn't memorizing answers; it's having 5-6 real, detailed stories from your own experience (like the
ones in [[rm-web-portal]] and the other project deep dives) ready to adapt to whatever specific question is
asked.`,

  theory: `**The STAR method**: Situation (brief context), Task (what needed to happen and why),
Action (what YOU specifically did — not "we," be concrete about your individual contribution), Result
(the outcome, ideally quantified). The most common failure mode is spending too long on Situation/Task and
rushing Action/Result, when Action is actually what the interviewer cares about most.

**Amazon's Leadership Principles (and equivalents elsewhere)**: Many companies (Amazon explicitly, others
implicitly) interview against a fixed set of behavioral traits — Ownership, Bias for Action, Dive Deep,
Deliver Results, Disagree and Commit, etc. Having stories that map to multiple principles (a single strong
story often demonstrates 2-3 traits at once) is more efficient prep than trying to have a unique story per
principle.

**Reuse stories across multiple questions**: The same underlying story (e.g. the meeting-booking engine's
concurrency fix) can answer "tell me about a technical challenge," "tell me about a time you owned a
problem end-to-end," and "tell me about a time you had to make a decision with incomplete information" —
depending on which angle of the story you emphasize. You don't need a different story for every possible
question; you need to know your best 5-6 stories deeply enough to adapt them.

**Handling "tell me about a failure/mistake" honestly**: Interviewers specifically probe for genuine
self-awareness here — a fake or trivial "failure" (undersells) or a story with no real learning/change in
behavior (raises concern) both land poorly. A good answer picks a real mistake, owns it without excessive
self-flagellation, and clearly states what changed afterward as a result.

**Conflict and disagreement stories**: "Tell me about a disagreement with a teammate/manager" tests
whether you can advocate for a technical position professionally while still being able to commit to a
team decision once made (Amazon's "Disagree and Commit" principle explicitly, but a universal expectation).`,

  diagram: `flowchart LR
    S["Situation\\n(brief)"] --> T["Task\\n(what needed to happen)"]
    T --> A["Action\\n(what YOU did — most important part)"]
    A --> R["Result\\n(quantified outcome)"]`,

  examples: [
    {
      title: 'STAR-structured answer using a real project story (concurrency fix)',
      language: 'text',
      code: `Question: "Tell me about a time you solved a difficult technical problem."

Situation: Our meeting-booking engine let multiple relationship managers
book the same time slot concurrently, causing double-booking incidents that
frustrated both RMs and clients.

Task: I owned fixing this as the backend lead for the RM Web Portal —
needed a solution that was both correct under concurrency and fast enough
not to hurt the booking UX.

Action: I designed a layered approach: a Redis-based short-TTL lock for
immediate UX feedback, backed by a database-level unique constraint as the
actual correctness guarantee (so even if the lock logic had a bug, a
double-booking still couldn't physically happen). I also added Redis
caching for the slot-availability read path, invalidated synchronously on
every booking write.

Result: Double-booking incidents dropped by 80%, and the caching layer
also delivered a 60% API latency improvement as a side benefit.`,
    },
  ],

  productionExample: `This same RM Web Portal concurrency story (see [[rm-web-portal]] for the full
technical deep dive) is a strong example of a single story that can answer several different behavioral
questions — "technical challenge," "ownership," "a decision with trade-offs" — depending on which part of
the STAR structure gets emphasized for a given question.`,

  commonMistakes: [
    'Spending most of the answer on Situation/Task and rushing through Action and Result, which is backwards — Action is what interviewers care about most.',
    'Using "we" throughout instead of being specific about individual contribution, leaving the interviewer unsure what YOU actually did.',
    'Not quantifying results when quantifiable data is genuinely available.',
    'Preparing only one story and forcing it awkwardly to answer questions it doesn\'t actually fit well.',
    'Giving a fake or trivial answer to "tell me about a failure," which reads as evasive rather than self-aware.',
  ],

  bestPractices: [
    'Prepare 5-6 detailed, real stories from your own experience, and practice adapting each to multiple possible questions.',
    'Be specific about individual contribution ("I designed...", "I decided...") rather than "we" throughout.',
    'Quantify results wherever real data supports it.',
    'For "tell me about a failure," choose something genuinely real, own it honestly, and clearly state what changed afterward.',
    'Practice out loud, not just mentally — timing and delivery matter as much as content.',
  ],

  tradeoffs: [
    'Preparing many shallow stories (broad coverage, less depth per story) vs a few deep stories adapted across questions (less breadth, but far more compelling delivery) — the latter is generally the stronger strategy.',
  ],

  interviewQuestions: [
    {
      question: 'Tell me about a time you had to make a decision with incomplete information.',
      answer: `A strong answer picks a real technical or project decision where genuine uncertainty
existed, explains the reasoning process used to decide anyway (what information was available, what
trade-offs were weighed, why the chosen path was reasonable given what was known at the time), and honestly
addresses the outcome — including what was learned if the decision turned out to be imperfect in hindsight.
Avoid implying you had perfect foresight; the point of this question is evaluating your DECISION-MAKING
PROCESS under uncertainty, not whether you got lucky.`,
      followUps: ['What would you have done differently with more information, in hindsight?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
      difficulty: 'medium',
    },
    {
      question: 'Tell me about a time you disagreed with a technical decision made by your manager or team.',
      answer: `A strong answer demonstrates you can advocate for a position with clear reasoning (not just
opinion), while ultimately being able to commit fully once a decision is made, even if it's not the one you
argued for — this maps directly to principles like Amazon's "Disagree and Commit." Describe the specific
technical disagreement, how you raised and argued your position professionally (with data/reasoning, not
just preference), and how you handled the outcome regardless of which way it went — including genuinely
committing to and executing the team's decision if it went against your recommendation.`,
      companyTags: ['Amazon', 'Uber', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- STAR: Situation (brief), Task, Action (most important — be specific, "I" not "we"), Result (quantify).
- Prepare 5-6 deep, real stories; adapt each to multiple question angles rather than needing a unique story per question.
- "Tell me about a failure": pick something real, own it, state what changed afterward.
- Practice out loud, not just mentally.`,

  flashcards: [
    { front: 'What part of the STAR method do interviewers care about most?', back: 'Action — what YOU specifically did, not the situation/task setup.' },
    { front: 'How many detailed stories should you prepare for behavioral interviews?', back: '5-6 real, detailed stories, practiced to adapt across multiple possible questions.' },
    { front: 'What makes a "tell me about a failure" answer land poorly?', back: 'Choosing something trivial/fake, or not showing genuine learning/change in behavior afterward.' },
  ],

  quiz: [
    {
      question: 'In the STAR method, which component should typically receive the MOST detail in your answer?',
      options: ['Situation', 'Task', 'Action', 'Result'],
      correctIndex: 2,
      explanation: 'Action — what you specifically did — is what interviewers are most trying to evaluate.',
    },
  ],

  revisionSummary: `Use STAR with Action as the primary focus. Prepare 5-6 deep, real stories rather
than many shallow ones, and practice adapting them across different question angles. Be specific about
individual contribution and quantify results.`,

  relatedTopics: ['hr-round', 'resume-review', 'rm-web-portal'],

  externalResources: [
    { title: 'Situation, Task, Action, Result (STAR)', url: 'https://en.wikipedia.org/wiki/Situation,_task,_action,_result', source: 'Wikipedia', description: 'Concise reference for the STAR structure underlying strong behavioral answers.' },
  ],
};
