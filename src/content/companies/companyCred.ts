import type { Topic } from '@/types/content';

export const companyCred: Topic = {
  slug: 'company-cred',
  title: 'CRED',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'cred', 'fintech'],
  companies: ['CRED'],

  overview: `CRED's SDE-2 process is known for a high engineering-quality bar — strong DSA, careful system
design with genuine attention to detail, and a cultural emphasis on craftsmanship/polish that extends from
their product design philosophy into how they evaluate engineering rigor in interviews.`,

  theory: `**Process shape**: Online assessment or DSA phone screen, onsite/virtual loop of 4-5 rounds:
2 DSA/coding rounds (often with an emphasis on clean, production-quality code, not just a working solution),
1-2 system design rounds, and a behavioral/culture round.

**System design emphasis**: Given CRED's domain (credit card bill payments, rewards, and increasingly
broader fintech products), expect system design questions touching reward/points systems (a good fit for
practicing rate-limiter and sharding concepts, since a points ledger has similar consistency requirements to
a financial ledger), payment reconciliation, and read-heavy dashboard/analytics design (see
[[caching-strategies]]).

**Code quality bar**: CRED is known for weighting code cleanliness/craftsmanship in coding rounds more
than some peers — variable naming, structure, and handling edge cases cleanly (not just correctness) are
explicitly part of the evaluation, consistent with their broader product-quality-focused culture.

**Prep strategy**: Beyond standard DSA/system design prep, practice writing genuinely clean code under
time pressure (not just correct code) — this is a distinct skill from solving the algorithmic problem
itself, and worth deliberately practicing given CRED's specific emphasis on it.`,

  diagram: `flowchart LR
    Screen["DSA Screen"] --> Onsite["Onsite: 2 DSA (code quality emphasis) + 1-2 System Design + Behavioral"]`,

  examples: [],

  productionExample: `A reward-points ledger system shares the exact same "net balance + settlement"
correctness requirements as [[design-splitwise]]'s debt-simplification problem — validating that
credits/debits reconcile correctly and using the same greedy/ledger-consistency reasoning is a directly
reusable talking point for CRED-style system design questions.`,

  commonMistakes: [
    'Submitting a working-but-messy solution in coding rounds, underestimating how much code cleanliness is weighted here specifically.',
    'Not considering ledger/points-consistency requirements with the same rigor as a financial transaction system.',
  ],

  bestPractices: [
    'Practice writing clean, well-structured code under time pressure, not just correct code.',
    'Treat reward/points systems with the same consistency rigor as financial ledgers in system design answers.',
    'Draw on caching and read-heavy dashboard design experience for analytics-style questions.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Design a rewards points system where users earn and redeem points, ensuring the ledger always stays consistent.',
      answer: `Treat this with the same rigor as a financial ledger, not a casual counter: every earn/
redeem operation should be an atomic, auditable transaction (not a simple increment/decrement on a mutable
balance field) recording the operation, amount, and reason, so the current balance can always be
recomputed/audited from the transaction log if needed (similar in spirit to event sourcing, see
[[event-driven-architecture]]). Redemption specifically needs a concurrency-safe check-and-deduct (optimistic
locking with a version check, or a DB constraint preventing balance from going negative) to prevent two
concurrent redemptions from both succeeding against insufficient points — the same category of concurrency
problem as [[design-bookmyshow]]'s seat booking, applied to a points balance instead of inventory.`,
      companyTags: ['CRED', 'PhonePe', 'Razorpay'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- System design: rewards/points ledgers (treat with financial-ledger rigor), payment reconciliation, dashboards.
- Code quality bar is explicitly high — clean, well-structured code weighted alongside correctness.
- Points redemption needs the same concurrency-safety rigor as inventory/seat booking.`,

  flashcards: [
    { front: 'What is distinctive about CRED\'s coding round evaluation?', back: 'Explicit weight on code cleanliness/craftsmanship, not just correctness — consistent with their product-quality-focused culture.' },
    { front: 'How should a rewards points system be designed for consistency?', back: 'Like a financial ledger — atomic, auditable transactions and concurrency-safe redemption, not a simple mutable counter.' },
  ],

  quiz: [
    {
      question: 'What does CRED\'s coding round evaluation weight more heavily than some peer companies?',
      options: ['Only correctness, nothing else', 'Code cleanliness and craftsmanship alongside correctness', 'Speed of typing', 'Number of test cases written'],
      correctIndex: 1,
      explanation: 'CRED is known for explicitly valuing clean, well-structured code as part of the evaluation, not just a working solution.',
    },
  ],

  revisionSummary: `CRED weighs code quality/craftsmanship explicitly in coding rounds. Treat
points/rewards systems with financial-ledger-level consistency rigor in system design. Practice writing
clean code under time pressure specifically.`,

  relatedTopics: ['design-splitwise', 'event-driven-architecture', 'design-bookmyshow'],

  externalResources: [
    { title: 'The System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', source: 'GitHub', description: 'A strong general system-design refresher for fintech-style HLD rounds like CRED\'s.' },
  ],
};
