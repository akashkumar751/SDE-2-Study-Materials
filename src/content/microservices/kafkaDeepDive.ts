import type { Topic } from '@/types/content';

export const kafkaDeepDive: Topic = {
  slug: 'kafka-deep-dive',
  title: 'Kafka Deep Dive',
  category: 'microservices-distributed',
  subcategory: 'Microservices & Distributed Systems',
  difficulty: 'advanced',
  estimatedReadMinutes: 24,
  tags: ['kafka', 'event-driven', 'messaging', 'distributed-systems'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Kafka is the backbone of most modern event-driven architectures, and it appears on almost
every backend SDE-2 job description in fintech and e-commerce. Interview questions here separate people who
have used a KafkaTemplate from people who understand partitioning, consumer groups, and delivery
guarantees well enough to design a system that doesn't lose or duplicate messages under real failure
conditions.`,

  theory: `**Topics, partitions, and ordering**: A topic is a named stream of events, split into
partitions for parallelism. Kafka only guarantees ordering *within* a partition, not across the whole
topic — so if ordering matters for a given key (e.g. all events for one user), you must ensure they're
always routed to the same partition, typically by keying messages on that entity's ID (Kafka hashes the key
to pick a partition deterministically).

**Consumer groups**: Multiple consumers in the same group split a topic's partitions among themselves (each
partition is consumed by exactly one consumer in the group at a time), giving you horizontal scalability —
add more consumers (up to the partition count) to increase throughput. Different consumer groups each get
their own independent view of the full stream (broadcast-style), which is how one topic can feed multiple
downstream systems independently.

**Offsets and delivery guarantees**: Each consumer tracks its offset (position) per partition. At-most-once
(commit offset before processing — risk losing messages if a crash happens after commit but before
processing completes), at-least-once (commit offset after processing — risk reprocessing the same message
if a crash happens after processing but before commit, requiring idempotent consumers), and exactly-once
(Kafka's transactional API coordinates producer + consumer offset commits atomically — the strongest but
most complex and highest-overhead guarantee). At-least-once + idempotent processing is the most common
practical choice.

**Replication and durability**: Each partition is replicated across multiple brokers (leader + followers).
Producers can require acks=all (wait for all in-sync replicas to acknowledge before considering a write
successful) for durability, vs acks=1 (only the leader, faster but a leader crash before replication can
lose the message) or acks=0 (fire-and-forget, fastest, least safe).

**Consumer lag**: The gap between the latest produced offset and a consumer's committed offset — the single
most important operational metric for a Kafka-based system, since growing lag means consumers can't keep up
with production rate, and (depending on retention settings) sufficiently large lag risks the consumer
falling behind data that gets deleted by retention policy before it's ever read.

**Rebalancing**: When a consumer joins/leaves a group (or crashes), partitions are reassigned among the
remaining consumers — this pauses consumption briefly for affected partitions, and poorly-tuned session
timeouts can cause "rebalance storms" where a slow consumer keeps getting kicked out and rejoining
repeatedly.`,

  diagram: `flowchart TB
    Producer["Producer\\n(keyed by userId)"] -->|"hash(key) % partitions"| P0["Partition 0"]
    Producer -->|"hash(key) % partitions"| P1["Partition 1"]
    Producer -->|"hash(key) % partitions"| P2["Partition 2"]
    subgraph ConsumerGroupA["Consumer Group A"]
        C1["Consumer 1"] --- P0
        C2["Consumer 2"] --- P1
        C3["Consumer 3"] --- P2
    end
    subgraph ConsumerGroupB["Consumer Group B (independent)"]
        C4["Consumer 4"] --- P0
        C4 --- P1
        C4 --- P2
    end`,

  examples: [
    {
      title: 'Keying messages for per-entity ordering',
      language: 'java',
      code: `// All events for the same investorId always land on the same partition,
// preserving per-investor event order even though the topic has many partitions.
ProducerRecord<String, InvestmentEvent> record =
    new ProducerRecord<>("investment-events", investorId, event);
kafkaTemplate.send(record);`,
      explanation:
        'Without a key (or with a random/round-robin key), events for the same investor could land on different partitions and be consumed out of order relative to each other.',
    },
    {
      title: 'At-least-once processing with an idempotent consumer',
      language: 'java',
      code: `@KafkaListener(topics = "payment-events", groupId = "settlement-service")
public void handlePaymentEvent(PaymentEvent event) {
    // Idempotent by design: processedEvents is keyed on event.getEventId(),
    // so reprocessing the same message after a crash-before-commit is a safe no-op.
    if (processedEvents.contains(event.getEventId())) {
        return;
    }
    settlementService.settle(event);
    processedEvents.markProcessed(event.getEventId());
    // Offset commit happens after processing (at-least-once) — a crash here
    // means this message gets redelivered, but the idempotency check makes that safe.
}`,
    },
  ],

  productionExample: `A bidirectional sync between an internal service and an external CRM used
Kafka-backed events for the sync's "internal change happened" side, keyed by entity ID to guarantee a
user's sequence of changes (goal update, then meeting update) was processed in order downstream — critical
since processing them out of order could have applied a stale state update after a newer one. Consumer lag
on this topic was monitored as a leading indicator of sync delay, directly correlated with the
data-inconsistency incident rate the sync was built to reduce.`,

  commonMistakes: [
    'Assuming Kafka guarantees global ordering across an entire topic — it only guarantees ordering within a single partition.',
    'Not keying messages by the entity whose order matters, causing related events to land on different partitions and be processed out of order.',
    'Using at-most-once delivery (commit-before-process) for anything where losing a message is unacceptable.',
    'Building at-least-once consumers without making the processing logic idempotent, causing duplicate side effects on redelivery.',
    'Ignoring consumer lag until it becomes a production incident instead of monitoring it continuously.',
  ],

  bestPractices: [
    'Key messages by the entity whose relative order matters (e.g. userId, accountId).',
    'Default to at-least-once delivery with idempotent consumer logic (tracked by a unique event/message ID) rather than chasing exactly-once semantics unless truly necessary.',
    'Monitor consumer lag as a first-class production metric with alerting thresholds.',
    'Set acks=all for producers where message loss is unacceptable (e.g. financial events), accepting the latency trade-off.',
    'Size partition count with future consumer scaling in mind — you can\'t easily reduce partitions later, and consumer count within a group can\'t exceed partition count for parallelism.',
  ],

  tradeoffs: [
    'acks=all (durable, safe against leader loss, higher latency) vs acks=1 (faster, but a leader crash before replication can lose the message).',
    'At-least-once + idempotent consumer (simpler, most common) vs exactly-once transactional API (strongest guarantee, but higher complexity and overhead).',
    'More partitions (more consumer parallelism) vs fewer (simpler operations, less per-broker overhead, but caps consumer group parallelism).',
  ],

  debugging: `Monitor consumer lag per partition (via Kafka's own metrics or tools like Burrow/Kafka
Manager). A sudden lag spike usually means either a slow/stuck consumer or a production-rate surge. Check
for frequent rebalances (visible in consumer group logs) as a sign of session-timeout misconfiguration or
consumers taking too long between poll() calls.`,

  interviewQuestions: [
    {
      question: 'Does Kafka guarantee message ordering? Under what conditions, and what breaks it?',
      answer: `Kafka guarantees ordering only within a single partition, not across an entire topic.
Messages are ordered globally only if the topic has exactly one partition (which caps throughput/
parallelism) or if you don\'t need cross-entity ordering, only per-entity ordering — achieved by keying
messages on the entity ID so all of that entity\'s events consistently hash to the same partition. If you
send related events without a consistent key, they can land on different partitions and be consumed out of
relative order, even though each partition individually stays ordered.`,
      followUps: [
        'How would you redesign a producer that currently sends events with no key, once you discover ordering matters?',
        'What happens to ordering guarantees during a partition rebalance?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'Razorpay'],
      difficulty: 'hard',
    },
    {
      question: 'Explain at-most-once vs at-least-once vs exactly-once delivery, and which you\'d choose for a payment settlement consumer.',
      answer: `At-most-once commits the consumer offset before processing — safe against duplicate
processing but risks silently losing a message if the consumer crashes after committing but before finishing
the work. At-least-once commits after processing — guarantees the message is eventually processed at least
once, but a crash after processing and before the commit causes redelivery, so the consumer logic must be
idempotent. Exactly-once uses Kafka\'s transactional API to atomically tie the consumer's offset commit to
the producer's downstream writes — the strongest guarantee, but adds real complexity and overhead. For
payment settlement, I\'d choose at-least-once with an idempotent consumer (dedup by a unique event ID)
rather than exactly-once, since it\'s simpler to reason about and operate while still preventing duplicate
settlement.`,
      companyTags: ['Razorpay', 'PhonePe', 'CRED', 'Amazon'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Ordering guaranteed only within a partition — key messages by entity ID for per-entity ordering.
- Consumer groups: partitions split across consumers in the same group; different groups get independent full streams.
- Delivery: at-most-once (commit before process, can lose), at-least-once (commit after, needs idempotent consumer), exactly-once (transactional, complex).
- acks=all (durable, slower) vs acks=1 (faster, riskier) vs acks=0 (fire-and-forget).
- Consumer lag = key operational health metric.`,

  flashcards: [
    { front: 'Does Kafka guarantee ordering across a whole topic?', back: 'No — only within a single partition. Key messages by entity ID for per-entity ordering.' },
    { front: 'What must an at-least-once consumer do to be safe?', back: 'Be idempotent — dedup by a unique event/message ID, since redelivery is possible after a crash before the offset commit.' },
    { front: 'What is consumer lag?', back: 'The gap between the latest produced offset and a consumer\'s committed offset — the key metric for whether consumers are keeping up.' },
  ],

  quiz: [
    {
      question: 'Two related events for the same user need to be processed in order downstream. What should the producer do?',
      options: [
        'Nothing — Kafka guarantees global topic ordering automatically',
        'Send both events with the same key (e.g. userId) so they land on the same partition',
        'Use a separate topic per event type',
        'Set acks=0 for faster delivery',
      ],
      correctIndex: 1,
      explanation: 'Kafka only orders messages within a partition, so keying by the entity whose order matters ensures related events land on the same partition.',
    },
  ],

  revisionSummary: `Kafka orders within a partition only — key by entity ID for per-entity ordering.
Consumer groups split partitions for parallelism. Prefer at-least-once + idempotent consumers over chasing
exactly-once. Monitor consumer lag continuously as the primary health signal.`,

  relatedTopics: ['microservices-fundamentals', 'event-driven-architecture', 'message-queues'],

  externalResources: [
    {
      title: 'Kafka Documentation',
      url: 'https://kafka.apache.org/documentation/',
      source: 'Apache Kafka',
      description: 'Official docs — the design section explains partitioning and replication in depth.',
    },
    {
      title: 'The Log: What every software engineer should know about real-time data\'s unifying abstraction',
      url: 'https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying',
      source: 'LinkedIn Engineering',
      description: "Jay Kreps' famous essay on the log abstraction underlying Kafka's design, written before Kafka left LinkedIn.",
    },
  ],
};
