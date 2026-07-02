import type { Topic } from '@/types/content';

export const mockSystemDesign: Topic = {
  slug: 'mock-system-design',
  title: 'System Design Mock',
  category: 'mock-interviews',
  subcategory: 'Mock Interviews',
  difficulty: 'advanced',
  estimatedReadMinutes: 35,
  tags: ['mock-interview', 'system-design'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `A full 45-minute system design mock session structure, using "Design a meeting-booking
system" as the running example (directly adjacent to your own real [[rm-web-portal]] experience). Practice
running through all 5 phases yourself with a timer before checking the expected discussion points.`,

  theory: `**The 5-phase system design interview structure**: (1) Requirements clarification (5 min) —
functional and non-functional requirements, scale assumptions. (2) Capacity estimation (5 min) — back-of-
envelope numbers for traffic, storage, bandwidth. (3) High-level design (10-15 min) — major components and
how they connect, presented as a diagram. (4) Deep dive (15 min) — the interviewer picks 1-2 components to
go deep on, usually the hardest/most interesting part. (5) Trade-offs and wrap-up (5 min) — what you'd do
differently at 10x scale, what you'd monitor, known limitations.

**Running this mock properly**: Set a 45-minute timer and go through all 5 phases yourself, out loud,
ideally sketching the diagram on paper/whiteboard as you would in a real interview — then compare against
the expected discussion points below. The deep-dive phase is where real interviews differentiate strong
from weak candidates, so don't rush past it.`,

  diagram: `flowchart TB
    P1["1. Requirements (5 min)"] --> P2["2. Capacity Estimation (5 min)"]
    P2 --> P3["3. High-Level Design (10-15 min)"]
    P3 --> P4["4. Deep Dive (15 min)"]
    P4 --> P5["5. Trade-offs & Wrap-up (5 min)"]`,

  examples: [
    {
      title: 'Expected requirements clarification for "Design a meeting-booking system"',
      language: 'text',
      code: `Functional: RMs can view slot availability and book a slot; a slot
can't be double-booked; support cancellation/rescheduling.

Non-functional: Low-latency availability checks (RMs check frequently),
strong consistency for booking (no double-booking, ever), moderate scale
(hundreds of RMs, not millions of users).

Clarifying questions worth asking: Is this multi-timezone? Are there
different meeting durations/buffer times per RM? What happens if two RMs
try to book concurrently — is a clear error acceptable, or does it need
a waitlist?`,
    },
  ],

  productionExample: `This exact system is a lightly-abstracted version of [[rm-web-portal]]'s real
meeting-booking engine — using your own actual production experience as the deep-dive answer (Redis TTL
hold + DB unique constraint, cache invalidation strategy) is both authentic and demonstrates you've actually
solved this problem before, not just studied it.`,

  commonMistakes: [
    'Jumping straight to high-level design without clarifying requirements first.',
    'Spending too long on requirements/capacity estimation and rushing the deep dive, which is where the real signal is.',
    'Giving a generic system design answer instead of using real, specific experience when the topic overlaps with something you\'ve actually built.',
    'Not proactively raising the concurrency/double-booking problem — a strong candidate identifies this as the central hard problem without being prompted.',
  ],

  bestPractices: [
    'Spend proportionate time per phase — don\'t let early phases eat into deep-dive time.',
    'Proactively identify the core hard problem (here: booking concurrency) rather than waiting to be asked.',
    'Use real project experience as the deep-dive answer wherever genuinely applicable.',
    'Sketch the architecture diagram as you talk, don\'t just describe it verbally.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Phase 3 — High-Level Design: What are the core components for a meeting-booking system, and how do they interact?',
      answer: `Core components: a Booking API (handles slot availability queries and booking requests),
a database storing RMs/meetings/availability (with a unique constraint on RM+date+slot as the correctness
backstop), a Redis cache for fast availability reads, and a notification service for booking confirmations.
The Booking API checks the cache first for availability, falls back to the DB on miss, and on a successful
booking write, invalidates the relevant cache entry synchronously in the same transaction — this last detail
is the kind of specific, correct-by-design choice that signals real depth rather than a generic answer.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
    },
    {
      question: 'Phase 4 — Deep Dive: Two RMs try to book the exact same slot at the exact same time. Walk me through exactly what happens in your system.',
      answer: `Both requests hit the Booking API roughly concurrently. Layer 1 (fast path/UX): both may
attempt to acquire a short-TTL Redis lock on that slot; only one succeeds, and the other gets fast negative
feedback. Layer 2 (correctness guarantee): regardless of the lock outcome, the actual booking write goes
through a database INSERT with a unique constraint on (RM, date, slot) — so even if the lock logic had a bug
or a race occurred, only one INSERT can physically succeed; the second fails the constraint and the API
returns a clear "slot no longer available" error. This two-layer design — fast optimistic UX backed by a
real correctness guarantee — is exactly what was used in production (see [[rm-web-portal]]) and cut
double-booking incidents by 80%.`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
    },
    {
      question: 'Phase 5 — Trade-offs: How would this design need to change if the system had to support 100x more RMs across multiple regions?',
      answer: `At that scale, a single database primary might become a write bottleneck for booking
writes specifically — I\'d consider sharding by region or by RM-ID range (see [[sharding-and-replication]]),
since bookings are naturally partitionable by RM (no cross-RM transactional requirement). The Redis
availability cache would need to become a cluster rather than a single instance. I\'d also reconsider
consistency requirements across regions — if RMs in different regions never book each other\'s slots,
regional sharding with independent consistency per region is sufficient and avoids the cost of a
globally-consistent design that isn\'t actually needed here.`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
    },
  ],

  cheatSheet: `- 5 phases: requirements (5min) -> capacity (5min) -> high-level design (10-15min) -> deep dive (15min) -> trade-offs (5min).
- Proactively identify the core hard problem instead of waiting to be asked.
- Deep dive is where real signal is collected — don't shortchange it.
- Use real project experience as the deep-dive answer when genuinely applicable.`,

  flashcards: [
    { front: 'What are the 5 phases of a system design interview?', back: 'Requirements clarification, capacity estimation, high-level design, deep dive, trade-offs/wrap-up.' },
    { front: 'Which phase differentiates strong from weak candidates most?', back: 'The deep dive — going genuinely deep on the hardest 1-2 components, not just listing components.' },
  ],

  quiz: [
    {
      question: 'Which phase of a system design interview typically carries the most weight in differentiating strong candidates?',
      options: ['Requirements clarification', 'Capacity estimation', 'The deep dive', 'The wrap-up'],
      correctIndex: 2,
      explanation: 'The deep dive is where genuine technical depth and problem-solving ability are most clearly demonstrated.',
    },
  ],

  revisionSummary: `Practice the full 5-phase system design structure with a timer. Proactively surface
the core hard problem, spend proportionate time (don't shortchange the deep dive), and use real project
experience wherever it genuinely applies.`,

  relatedTopics: ['rm-web-portal', 'design-bookmyshow', 'capacity-estimation'],

  externalResources: [
    { title: 'The System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', source: 'GitHub', description: 'A comprehensive, free reference to review before a system design mock.' },
  ],
};
