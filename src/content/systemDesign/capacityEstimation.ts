import type { Topic } from '@/types/content';

export const capacityEstimation: Topic = {
  slug: 'capacity-estimation',
  title: 'Capacity Estimation',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'intermediate',
  estimatedReadMinutes: 14,
  tags: ['system-design', 'estimation', 'back-of-envelope'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Every system design interview opens with capacity estimation — not because the exact numbers
matter, but because it forces you to reason about scale before designing, and reveals whether you understand
the relationship between traffic, storage, and bandwidth. Getting the process right matters far more than
getting the exact numbers right.`,

  theory: `**The estimation process**: Start from stated or reasonable assumptions (daily active users,
requests per user per day), derive requests per second (average AND peak — peak is typically 2-5x average
for consumer traffic with daily usage patterns), then derive storage (data per record x records per day x
retention period) and bandwidth (data size x requests per second).

**Key numbers worth memorizing** (orders of magnitude, not exact): 1 day ≈ 86,400 seconds (~100k for quick
mental math); reading 1MB sequentially from disk ≈ 1ms, from memory ≈ negligible; a round trip within a data
center ≈ 0.5ms, cross-region ≈ 100-150ms; a typical small JSON payload ≈ 1KB; compressed image ≈ 100KB-1MB.

**Read-heavy vs write-heavy**: Identify the read:write ratio early — it drives fundamental architecture
decisions (a 100:1 read:write system justifies aggressive caching and read replicas; a write-heavy system
needs to focus on write throughput, partitioning, and possibly relaxing consistency).

**Peak vs average load**: Average requests/second understates real capacity needs — provisioning for
average load alone means the system falls over during actual peak traffic (which is when it matters most,
e.g. a sale event or viral moment). A common rule of thumb: peak = 2-5x average for typical daily-cycle
consumer traffic, higher for flash-sale-style systems.

**Storage growth over time**: Estimate not just current storage but growth rate (data per day x 365 x
retention years) since that determines whether you need a scaling strategy (sharding, tiered storage,
archival) baked into the design from day one, or whether it's a "worry about it in 3 years" problem.`,

  diagram: `flowchart LR
    DAU["Daily Active Users"] --> RPS["Requests/day\\n= DAU x actions/user"]
    RPS --> Avg["Avg RPS\\n= requests/day / 86400"]
    Avg --> Peak["Peak RPS\\n= Avg x 2-5"]
    RPS --> Storage["Storage/day\\n= records/day x size/record"]
    Storage --> Total["Total storage\\n= Storage/day x retention"]`,

  examples: [
    {
      title: 'Worked estimation: a URL shortener',
      language: 'text',
      code: `Assumptions: 100M new URLs shortened per month, 10:1 read:write ratio

Writes/day = 100M / 30 ≈ 3.3M writes/day
Writes/sec (avg) = 3.3M / 86400 ≈ 40 writes/sec
Reads/sec (avg) = 40 x 10 = 400 reads/sec
Peak reads/sec ≈ 400 x 3 = 1200 reads/sec (assume 3x average peak factor)

Storage: each record ≈ 500 bytes (short URL, long URL, metadata)
Storage/day = 3.3M x 500 bytes ≈ 1.65 GB/day
5-year storage = 1.65 GB x 365 x 5 ≈ 3 TB

Conclusion: read-heavy (400:1 → cache aggressively), 3TB over 5 years is
comfortably within a single well-indexed database's capacity — no need for
premature sharding, but caching (Redis) for hot URLs is clearly justified.`,
    },
  ],

  productionExample: `A real capacity conversation before building an internal meeting-booking system:
estimating peak concurrent booking attempts (a few hundred relationship managers, each checking availability
a handful of times per hour) showed the system was nowhere near needing horizontal write-scaling — the
actual hard problem was concurrency correctness (double-booking) at a modest scale, not raw throughput,
which correctly redirected design effort toward locking/consistency instead of premature scaling
infrastructure.`,

  commonMistakes: [
    'Skipping capacity estimation and jumping straight to a complex, "web-scale" architecture the actual numbers don\'t justify.',
    'Estimating only average load and not accounting for peak-to-average ratio, under-provisioning for real traffic patterns.',
    'Not identifying the read:write ratio early, missing an obvious caching opportunity or write-scaling need.',
    'Getting lost in decimal-point precision instead of focusing on the right order of magnitude.',
  ],

  bestPractices: [
    'Always estimate both average and peak load, using a reasonable peak multiplier for the traffic pattern described.',
    'Identify read:write ratio early — it should directly influence your architecture decisions (caching, replication, partitioning).',
    'Round aggressively to nearby powers of 10 — the goal is order-of-magnitude reasoning, not decimal precision.',
    'Estimate storage growth over the relevant retention period, not just current-day storage.',
  ],

  tradeoffs: [
    'Over-engineering for hypothetical extreme scale (wasted complexity, slower to build) vs under-provisioning for realistic peak load (system falls over when it matters most).',
  ],

  interviewQuestions: [
    {
      question: 'Walk me through how you\'d estimate the required infrastructure for a system with 50M daily active users, each making an average of 20 requests per day.',
      answer: `Total requests/day = 50M x 20 = 1B requests/day. Average RPS = 1B / 86,400 ≈ ~11,600
requests/sec. Peak RPS, assuming a typical 3x peak-to-average ratio for consumer traffic with daily usage
cycles, would be roughly 35,000 requests/sec. From there I\'d break down the read:write ratio (if, say, 95%
of these are reads), which would push me toward heavy caching and read replicas rather than optimizing for
write throughput. I\'d also estimate per-request payload size to derive bandwidth needs, and storage growth
if requests correspond to persisted records, to know whether the design needs partitioning/sharding from day
one or can start simpler and scale later.`,
      followUps: [
        'How would your architecture recommendation change if the read:write ratio were closer to 1:1 instead of 95:5?',
        'What would you do differently for a system with a known, extreme burst pattern (e.g. a ticket sale) instead of steady daily traffic?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Avg RPS = requests/day / 86,400. Peak RPS ≈ Avg x 2-5 (higher for flash-sale-style traffic).
- Storage = records/day x size/record x retention period.
- Identify read:write ratio early — drives caching/replication/partitioning decisions.
- Round to powers of 10 — order of magnitude matters, not decimal precision.`,

  flashcards: [
    { front: 'Roughly how many seconds are in a day?', back: '86,400 (~100,000 for quick mental math).' },
    { front: 'Typical peak-to-average ratio for consumer daily-cycle traffic?', back: 'Roughly 2-5x average, higher for flash-sale-style bursty traffic.' },
    { front: 'Why estimate read:write ratio early?', back: 'It directly drives architecture decisions — read-heavy justifies caching/replicas, write-heavy justifies partitioning/throughput focus.' },
  ],

  quiz: [
    {
      question: 'A system averages 1000 requests/sec. Using a typical peak multiplier, what should you provision for?',
      options: ['1000 req/sec', '10,000-50,000 req/sec', '2,000-5,000 req/sec', 'Exactly 1000 req/sec is always sufficient'],
      correctIndex: 2,
      explanation: 'A typical 2-5x peak-to-average ratio suggests provisioning for roughly 2,000-5,000 req/sec.',
    },
  ],

  revisionSummary: `Estimate average AND peak RPS (peak ≈ 2-5x average). Derive storage from
records/day x size x retention. Identify read:write ratio early to drive architecture decisions. Round to
orders of magnitude — precision doesn't matter, direction does.`,

  relatedTopics: ['caching-strategies', 'sharding-and-replication', 'scalability'],

  externalResources: [
    {
      title: 'Latency Numbers Every Programmer Should Know',
      url: 'https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know',
      source: 'GitHub',
      description: 'The classic reference table (disk vs memory vs network) for back-of-envelope math.',
    },
  ],
};
