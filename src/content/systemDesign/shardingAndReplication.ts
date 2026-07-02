import type { Topic } from '@/types/content';

export const shardingAndReplication: Topic = {
  slug: 'sharding-and-replication',
  title: 'Sharding & Replication',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['system-design', 'sharding', 'replication', 'scalability'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `When a single database can no longer handle the read or write load (or the data no longer
fits on one machine), sharding and replication are the two fundamental scaling techniques — and they solve
different problems. Interviewers use this topic to check whether you understand that distinction and can
reason about the real trade-offs (rebalancing cost, cross-shard queries, replication lag) rather than
treating "just shard it" as a magic fix.`,

  theory: `**Replication solves read scaling and availability**: Copying the same data across multiple
nodes (a primary + replicas). Reads can be distributed across replicas; if the primary fails, a replica can
be promoted. It does NOT help write scaling — all writes still go through the primary (or require more
complex multi-primary conflict resolution) — and doesn't help when data volume itself is the bottleneck
(every replica still holds all the data).

**Sharding solves write scaling and data-volume limits**: Splitting data across multiple independent
nodes (shards), each holding a subset of the data — distributing both write load and total storage across
machines. The cost: queries that need data from multiple shards (cross-shard joins/aggregations) become
significantly more expensive or require application-level fan-out and merging.

**Sharding strategies**:
- **Range-based** (e.g. shard by user ID range 1-1M, 1M-2M, ...) — simple, supports efficient range queries,
  but risks hotspots if data/access isn't uniformly distributed across ranges.
- **Hash-based** (shard = hash(key) % N) — distributes load evenly, but makes range queries across shards
  expensive, and resharding (changing N) requires rehashing/moving most data unless you use consistent
  hashing.
- **Consistent hashing** — maps both shards and keys onto a hash ring; adding/removing a shard only requires
  remapping the keys immediately adjacent to that shard on the ring, not the entire dataset — dramatically
  reduces data movement during rebalancing compared to naive hash-mod-N.
- **Directory-based** — an explicit lookup service maps keys to shards, most flexible (can rebalance
  arbitrarily) but adds a lookup indirection and a new potential single point of failure/bottleneck.

**Replication modes**: Synchronous (primary waits for replica acknowledgment before confirming a write —
strong consistency, higher write latency, and reduced availability if a replica is slow/down) vs
asynchronous (primary confirms immediately, replicas catch up independently — lower latency, but replicas
can lag and a primary failure can lose the most recent writes not yet replicated).

**Replication lag**: The delay between a write on the primary and its visibility on a replica. This causes
read-after-write inconsistency if a client reads from a replica immediately after writing to the primary —
solved by "read your own writes" strategies (routing a user's own subsequent reads to the primary
temporarily, or reading from a replica only after confirming it has caught up).

**Rebalancing**: As shards grow unevenly or new shards are added, data must be redistributed —
consistent hashing minimizes this cost, but it's never free; a well-designed sharding scheme anticipates
resharding as a first-class operational concern, not an afterthought.`,

  diagram: `flowchart TB
    subgraph Replication["Replication (same full dataset, multiple copies)"]
        Primary["Primary\\n(all writes)"] -->|async/sync| R1["Replica 1\\n(reads)"]
        Primary --> R2["Replica 2\\n(reads)"]
    end
    subgraph Sharding["Sharding (data split across nodes)"]
        Router["Shard Router\\n(hash or range based)"]
        Router --> S1["Shard 1\\n(users 1-1M)"]
        Router --> S2["Shard 2\\n(users 1M-2M)"]
        Router --> S3["Shard 3\\n(users 2M-3M)"]
    end`,

  examples: [
    {
      title: 'Consistent hashing — why it minimizes rebalancing cost',
      language: 'text',
      code: `Naive hash-mod-N sharding: shard = hash(key) % N
Adding a 4th shard (N: 3 -> 4) changes the result for almost EVERY key,
requiring near-total data movement.

Consistent hashing: shards and keys are placed on a hash ring (0 to 2^32-1).
A key belongs to the next shard clockwise from its position on the ring.
Adding a new shard only remaps the keys between the new shard's position
and the next shard clockwise — a small, bounded fraction of total keys,
not a full reshuffle.`,
    },
  ],

  productionExample: `A mutual fund analytics service computing NAV/XIRR for a growing user base used
read replicas to scale the read-heavy analytics queries away from the primary, which remained dedicated to
transactional writes (investment actions) — since the read:write ratio was heavily skewed toward reads,
replication alone (without sharding) was the right scaling lever at that data volume, illustrating that
sharding shouldn't be reached for before replication has been fully exploited.`,

  commonMistakes: [
    'Reaching for sharding to solve a read-scaling problem that replication alone would solve more simply.',
    'Using naive hash-mod-N sharding without consistent hashing, causing near-total data movement on every resharding event.',
    'Not accounting for replication lag, causing read-after-write inconsistency bugs (a user doesn\'t see their own just-made change).',
    'Choosing a shard key that leads to hot shards (e.g. sharding by signup date when most active users signed up recently, concentrating load on one shard).',
    'Designing queries that require cross-shard joins/aggregations without an application-level strategy for handling them efficiently.',
  ],

  bestPractices: [
    'Exhaust replication (read scaling, availability) before reaching for sharding (write scaling, data volume).',
    'Use consistent hashing for hash-based sharding to minimize data movement during rebalancing.',
    'Choose a shard key that distributes both data volume and access load evenly, not just data volume.',
    'Design for "read your own writes" consistency explicitly wherever replication lag could otherwise cause a confusing user-facing inconsistency.',
    'Treat resharding as a first-class, planned operational capability, not an emergency afterthought.',
  ],

  tradeoffs: [
    'Replication (simple, solves reads/availability) vs sharding (solves writes/volume, but adds cross-shard query complexity).',
    'Synchronous replication (strong consistency, higher latency/lower availability) vs asynchronous (lower latency, risk of lag/data loss on failover).',
    'Range-based sharding (efficient range queries, hotspot risk) vs hash-based (even distribution, expensive range queries).',
  ],

  interviewQuestions: [
    {
      question: 'Your application is read-heavy and a single database is struggling. Would you shard or replicate first, and why?',
      answer: `Replicate first. Sharding solves write-throughput and total-data-volume problems, at the
cost of cross-shard query complexity — an expensive trade-off to pay for a problem you don\'t actually have
if the bottleneck is purely read load. Adding read replicas directly scales read capacity (distribute reads
across replicas) without touching the data model or introducing cross-shard complexity at all. Sharding
only becomes necessary once write throughput or total data volume genuinely exceeds what a single
primary (even with many read replicas) can handle.`,
      followUps: ['What would eventually force you to shard even in a read-heavy system?'],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
    {
      question: 'Why is consistent hashing preferred over naive hash(key) % N sharding?',
      answer: `With naive hash-mod-N, changing the number of shards (N) changes the modulo result for
almost every key, meaning adding or removing even one shard forces near-total data movement to
rebalance. Consistent hashing places shards and keys onto a conceptual ring based on their hash values, and
assigns each key to the nearest shard clockwise on the ring — adding or removing a shard then only affects
the keys in the immediate neighborhood of that change on the ring, a small, bounded fraction of the total
data, rather than requiring a full reshuffle.`,
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Replication: same data, many copies. Solves read scaling + availability. Doesn\'t help write throughput/data volume.
- Sharding: data split across nodes. Solves write scaling + data volume. Adds cross-shard query cost.
- Consistent hashing minimizes data movement on resharding vs naive hash-mod-N.
- Sync replication: strong consistency, higher latency. Async: lower latency, risk of lag/loss on failover.
- Choose shard keys for even load distribution, not just even data distribution.`,

  flashcards: [
    { front: 'What problem does replication solve that sharding doesn\'t?', back: 'Read scaling and availability — sharding solves write scaling and data volume instead.' },
    { front: 'Why is consistent hashing better than hash(key) % N?', back: 'Adding/removing a shard only remaps a small bounded fraction of keys, not nearly all of them.' },
    { front: 'What is replication lag, and what problem does it cause?', back: 'Delay between a primary write and its replica visibility — can cause read-after-write inconsistency if a client reads from a lagging replica.' },
  ],

  quiz: [
    {
      question: 'Which technique directly helps scale WRITE throughput across multiple machines?',
      options: ['Read replication', 'Sharding', 'Both equally', 'Neither'],
      correctIndex: 1,
      explanation: 'Sharding distributes writes across independent nodes; replication\'s writes still all flow through the primary.',
    },
  ],

  revisionSummary: `Replication scales reads/availability; sharding scales writes/data volume — don\'t
reach for sharding before exhausting replication. Use consistent hashing to minimize rebalancing cost.
Watch for replication lag causing read-after-write inconsistency.`,

  relatedTopics: ['capacity-estimation', 'cap-and-pacelc', 'mysql-deep-dive'],

  externalResources: [
    {
      title: 'System Design Primer — Sharding',
      url: 'https://github.com/donnemartin/system-design-primer#sharding',
      source: 'GitHub',
      description: 'Covers sharding strategies and consistent hashing with clear diagrams.',
    },
  ],
};
