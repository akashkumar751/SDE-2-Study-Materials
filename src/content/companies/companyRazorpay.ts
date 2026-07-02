import type { Topic } from '@/types/content';

export const companyRazorpay: Topic = {
  slug: 'company-razorpay',
  title: 'Razorpay',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'razorpay', 'fintech'],
  companies: ['Razorpay'],

  overview: `Razorpay's SDE-2 process combines strong DSA/system design fundamentals with deep
payments-infrastructure specific probing — as a payment gateway serving thousands of businesses, their bar
for correctness under failure, security, and API design quality is especially high, and interviewers dig
into real production trade-offs more than abstract theory.`,

  theory: `**Process shape**: Online assessment or DSA phone screen, onsite/virtual loop of 4-5 rounds:
2 DSA/coding rounds, 1-2 system design rounds with heavy payments/API-design emphasis, and a
hiring-manager/behavioral round.

**System design emphasis**: Expect deep dives into payment gateway architecture (routing a payment across
multiple bank/payment-processor rails with failover), webhook delivery reliability (Razorpay's own product
sends webhooks to merchants — expect questions on guaranteed, at-least-once delivery with retries and
signature verification), and idempotent API design (see [[rest-api-design]]) given they literally build
payment APIs as their core product.

**API design bar**: Given Razorpay's business is literally building APIs other engineers integrate against,
expect genuine scrutiny of your API design instincts specifically — status codes, idempotency,
versioning, and error response design (see [[rest-api-design]]) are more likely to be probed in depth here
than at a typical product company.

**Security emphasis**: Given the fintech/PCI-adjacent domain, expect security-aware system design
discussion — webhook signature verification, secrets management, and the OWASP-style concerns covered in
[[security]] are fair game even in a "system design" round, not confined to a dedicated security round.

**Prep strategy**: This is a strong match for Akash's own background — Redis caching, idempotent investment
APIs, concurrency-safe booking are directly relevant. Lean into API design depth and payment-flow
correctness specifically, since these map to Razorpay's actual product.`,

  diagram: `flowchart LR
    Screen["DSA Screen"] --> Onsite["Onsite: 2 DSA + 1-2 System Design\\n(payments/API-design focus)\\n+ Behavioral"]`,

  examples: [],

  productionExample: `Framing your investment-action API work (idempotency keys, 10+ third-party API
integration, see [[earn-sip-platform]]) as directly analogous to what Razorpay itself builds — reliable,
idempotent payment/money-movement APIs — is a strong, authentic talking point for this company specifically.`,

  commonMistakes: [
    'Treating a Razorpay system design question as generic without addressing payment-specific correctness (idempotency, webhook reliability).',
    'Not being able to discuss API design choices (status codes, versioning, idempotency) with real depth, given this is their core product domain.',
    'Neglecting security considerations (webhook signature verification, secrets handling) in system design discussions.',
  ],

  bestPractices: [
    'Prepare deep, specific API design talking points — idempotency, versioning, status codes, error response design.',
    'Practice discussing webhook delivery reliability (at-least-once, retries, signature verification) explicitly.',
    'Weave security considerations into system design answers, not just a dedicated security round.',
    'Draw on your own real idempotent-API and payment-adjacent experience as concrete examples.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Design a webhook delivery system for notifying merchants about payment status changes. How do you guarantee reliable delivery?',
      answer: `Webhooks need at-least-once delivery semantics with retries and backoff, since the
merchant's endpoint can be temporarily down or slow — the sending system should queue webhook events
durably (not just fire-and-forget HTTP calls) and retry with exponential backoff on failure, eventually
dead-lettering after a max retry count for manual investigation. Each webhook payload should include a
signature (HMAC using a shared secret) so the merchant can verify the webhook genuinely came from Razorpay
and wasn't spoofed. Merchants should also be expected to handle duplicate deliveries idempotently (via a
unique event ID in the payload), since guaranteeing exactly-once delivery in a distributed system is far
harder than at-least-once plus idempotent consumers.`,
      followUps: ['How would you let merchants verify they haven\'t missed any webhook events, in case of a delivery failure that exhausts all retries?'],
      companyTags: ['Razorpay', 'PhonePe', 'CRED'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- System design: payment gateway architecture, webhook reliability, deep API design scrutiny.
- Webhooks: at-least-once delivery, retries+backoff, signature verification, dead-letter on exhaustion.
- API design bar is especially high — idempotency, versioning, status codes, error responses.
- Security woven into system design discussions, not confined to a dedicated round.`,

  flashcards: [
    { front: 'What should a webhook delivery system guarantee, and how?', back: 'At-least-once delivery via durable queuing, retries with backoff, and signature verification — merchants handle duplicates idempotently.' },
    { front: 'Why does Razorpay probe API design especially deeply?', back: 'Building reliable APIs is literally their core product — they scrutinize idempotency, versioning, status codes, and error design closely.' },
  ],

  quiz: [
    {
      question: 'What delivery guarantee is standard for webhook systems, given the difficulty of exactly-once delivery in distributed systems?',
      options: ['At-most-once', 'At-least-once with idempotent consumers', 'Exactly-once, always achievable', 'No guarantee is typically provided'],
      correctIndex: 1,
      explanation: 'At-least-once delivery with retries, combined with idempotent consumer handling, is the standard practical approach.',
    },
  ],

  revisionSummary: `Razorpay probes payment-flow correctness, webhook reliability, and API design depth
especially closely, given it's their core product. Weave security into system design answers. Draw on your
own idempotent-API experience directly.`,

  relatedTopics: ['rest-api-design', 'security', 'earn-sip-platform'],

  externalResources: [
    { title: 'Razorpay-Tagged Problems', url: 'https://leetcode.com/company/razorpay/', source: 'LeetCode', description: "Curated practice set of Razorpay's most frequently asked coding questions." },
  ],
};
