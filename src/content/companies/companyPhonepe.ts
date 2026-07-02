import type { Topic } from '@/types/content';

export const companyPhonepe: Topic = {
  slug: 'company-phonepe',
  title: 'PhonePe',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'phonepe', 'fintech'],
  companies: ['PhonePe'],

  overview: `PhonePe's SDE-2 process, as India's largest UPI payments platform, weights system design
heavily toward payments-specific correctness concerns — idempotency, exactly-once-effect processing, and
consistency under failure are recurring themes, directly relevant given Akash's own fintech background at
ET Money.`,

  theory: `**Process shape**: Online assessment or phone screen (DSA), onsite/virtual loop of 4-5 rounds:
2 DSA/coding rounds, 1-2 system design rounds with a strong payments/fintech bent, and a
hiring-manager/behavioral round.

**System design emphasis**: Expect payment-flow-specific system design questions — designing a payment
gateway or UPI transaction flow, idempotent retry handling (see [[rest-api-design]]'s idempotency-key
pattern), distributed transaction consistency (see [[microservices-fundamentals]]'s Saga pattern), and rate
limiting for fraud/abuse prevention (see [[rate-limiter]]).

**Correctness bar for financial flows**: PhonePe interviewers specifically probe for awareness of
failure modes unique to money movement — what happens if a payment succeeds on the provider side but the
confirmation is lost before reaching your system (the classic "did the money actually move" ambiguity),
and how idempotency keys and reconciliation jobs address this.

**Prep strategy**: Given your own resume background (Redis caching for slot availability, RM booking
concurrency, investment-action APIs), you already have directly relevant real experience — lean into
transaction-safety, idempotency, and concurrency-correctness stories specifically for this company.`,

  diagram: `flowchart LR
    Screen["DSA Screen"] --> Onsite["Onsite: 2 DSA + 1-2 System Design\\n(payments/fintech bent) + Behavioral"]`,

  examples: [],

  productionExample: `Akash's own resume experience — Redis caching for slot availability with
synchronous invalidation, and idempotency-aware API design for investment actions — maps directly onto the
kind of transaction-safety discussion PhonePe interviewers probe for; these are genuine, ready-to-use talking
points, not hypothetical prep.`,

  commonMistakes: [
    'Designing a payment flow without addressing the "did the money actually move" ambiguity after a lost confirmation.',
    'Not mentioning idempotency keys when discussing any payment-initiating API design.',
    'Treating a payments system design question the same as a generic CRUD system design question, missing the correctness-first framing PhonePe specifically probes for.',
  ],

  bestPractices: [
    'Lead with idempotency and reconciliation when designing any payment-initiating flow.',
    'Explicitly address failure modes unique to money movement (lost confirmations, partial failures) rather than assuming happy-path success.',
    'Draw on your own real fintech experience (Redis caching, concurrency-safe booking, investment APIs) as concrete talking points.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Design a payment processing flow that\'s safe under network failures — specifically, what happens if a payment succeeds with the payment provider but your system never receives the confirmation?',
      answer: `This ambiguity ("did the money actually move") is the central correctness challenge in
payment system design. The design needs: an idempotency key generated client-side per payment attempt, so
a retried request (after a timeout, not knowing if the first attempt succeeded) is safely deduplicated
rather than double-charging. On the query side, a reconciliation job that periodically checks the payment
provider's own transaction status API for any payments in an "uncertain/pending" state on your side,
resolving them to their true final state rather than leaving them ambiguous indefinitely. The system should
never assume failure just because a confirmation wasn't received — it should actively verify against the
provider's source of truth.`,
      followUps: ['How would you design the retry/reconciliation job to avoid hammering the payment provider\'s API excessively?'],
      companyTags: ['PhonePe', 'Razorpay', 'CRED'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- System design: payments/fintech bent — idempotency, exactly-once-effect processing, transaction consistency.
- Address the "did the money actually move" ambiguity explicitly for any payment flow design.
- Reconciliation jobs against the provider's source of truth resolve uncertain payment states.
- Draw on real fintech experience (idempotent APIs, concurrency-safe booking) as concrete talking points.`,

  flashcards: [
    { front: 'What is the central correctness challenge in payment system design?', back: 'Handling the ambiguity of a payment succeeding at the provider but the confirmation being lost before reaching your system.' },
    { front: 'What two mechanisms address payment-flow correctness under failure?', back: 'Idempotency keys (safe retries) and reconciliation jobs (resolving uncertain states against the provider\'s source of truth).' },
  ],

  quiz: [
    {
      question: 'What is the standard mechanism to make a payment-initiating API safe to retry after a timeout?',
      options: ['Just retry immediately with no changes', 'An idempotency key deduplicating retried requests', 'Always assume the first attempt failed', 'Disable retries entirely'],
      correctIndex: 1,
      explanation: 'An idempotency key lets the server recognize and safely deduplicate a retried request instead of double-processing it.',
    },
  ],

  revisionSummary: `PhonePe's system design rounds emphasize payment-flow correctness — idempotency,
reconciliation against the provider's source of truth, and explicit handling of the "did the money actually
move" failure mode. Draw directly on your own fintech experience.`,

  relatedTopics: ['rest-api-design', 'microservices-fundamentals', 'rate-limiter'],

  externalResources: [
    { title: 'The System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', source: 'GitHub', description: 'A strong general system-design refresher for fintech-style HLD rounds like PhonePe\'s.' },
  ],
};
