import type { Topic } from '@/types/content';

export const eventDrivenArchitecture: Topic = {
  slug: 'event-driven-architecture',
  title: 'Event-Driven Architecture',
  category: 'microservices-distributed',
  subcategory: 'Microservices & Distributed Systems',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['event-driven', 'kafka', 'cqrs', 'event-sourcing'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Event-driven architecture (EDA) inverts the typical request-response mental model: instead of
services calling each other and waiting for a response, services emit facts about things that already
happened ("events"), and other services react independently. This buys decoupling and resilience but
introduces eventual consistency and new debugging challenges — interview questions here test whether you
understand that trade-off deeply, not just "Kafka is event-driven."`,

  theory: `**Event notification vs event-carried state transfer vs event sourcing**: Event notification
sends a minimal signal ("OrderPlaced, id=123") and expects consumers to call back for details if needed —
simple, but adds a round trip. Event-carried state transfer includes the full relevant data in the event
itself ("OrderPlaced, id=123, items=[...], total=...") — consumers don't need to call back, at the cost of
larger events and potential duplication of data across services. Event sourcing goes further: instead of
storing current state directly, you store the full sequence of events that led to it, and derive current
state by replaying them — giving you a complete audit trail and the ability to reconstruct state as of any
point in time, at the cost of significant complexity (snapshotting for performance, event schema evolution).

**CQRS (Command Query Responsibility Segregation)**: Separates the write model (commands, optimized for
transactional correctness) from the read model (queries, optimized for the actual read patterns, often
denormalized and eventually consistent, updated asynchronously from the write model's events). Frequently
paired with event sourcing, but usable independently — e.g. a write path that emits events, and a
read-optimized materialized view built by consuming those events.

**Idempotent consumers**: Since most practical event-driven systems use at-least-once delivery (see
[[kafka-deep-dive]]), consumers must be idempotent — processing the same event twice should have the same
effect as processing it once, typically via deduplication on a unique event ID.

**Eventual consistency and its UX/design implications**: Between an event being published and all
consumers reacting to it, the system is briefly inconsistent (e.g. an order shows "placed" before inventory
has actually been decremented downstream). This is often fine, but needs explicit design: what does the
user see during that window, and what happens if a downstream consumer fails permanently (dead-letter
handling, alerting, manual reconciliation)?

**Outbox pattern**: A classic dual-write problem: if a service needs to both update its own database AND
publish an event, doing these as two separate operations risks one succeeding and the other failing (e.g.
DB commit succeeds, but the process crashes before publishing the event — the event is lost forever). The
Outbox pattern writes the event to an "outbox" table in the SAME local transaction as the business data
change, then a separate process (polling or CDC/Change Data Capture) reliably publishes outbox rows to
Kafka — turning a distributed dual-write problem into a single local transaction plus a reliable
at-least-once relay.`,

  diagram: `flowchart TB
    Service["Order Service"] -->|"1. Same local transaction"| DB[("Order DB\\n+ Outbox table")]
    Relay["Outbox Relay\\n(polling / CDC)"] -->|"2. reads outbox rows"| DB
    Relay -->|"3. publish"| Kafka[("Kafka")]
    Kafka --> InventorySvc["Inventory Service\\n(consumer)"]
    Kafka --> NotificationSvc["Notification Service\\n(consumer)"]
    Kafka --> ReadModel["Read Model\\n(CQRS materialized view)"]`,

  examples: [
    {
      title: 'Outbox pattern — solving the dual-write problem',
      language: 'java',
      code: `@Transactional
public void placeOrder(OrderRequest request) {
    Order order = orderRepository.save(new Order(request));

    // Written in the SAME transaction as the order itself — either both commit or neither does.
    outboxRepository.save(new OutboxEvent(
        "OrderPlaced",
        order.getId(),
        toJson(new OrderPlacedPayload(order))
    ));
}

// Separate process (scheduled or CDC-driven), reliably relays outbox rows to Kafka
// and marks them published — retries on failure, never loses an event silently.
void relayOutboxEvents() {
    List<OutboxEvent> pending = outboxRepository.findUnpublished();
    for (OutboxEvent event : pending) {
        kafkaTemplate.send("order-events", event.getAggregateId(), event.getPayload());
        outboxRepository.markPublished(event.getId());
    }
}`,
      explanation:
        'Without the outbox table, a crash between the DB commit and the Kafka publish would silently lose the event — with it, the event is durably recorded and guaranteed to eventually be relayed.',
    },
  ],

  productionExample: `A rule-based assignment engine emitted "RM assigned" events consumed by both a
notification service (alerting the RM) and a reporting/analytics pipeline — decoupling the assignment
logic from anything downstream needing to know about it. Adding new consumers later (e.g. a new analytics
dashboard) required zero changes to the assignment service itself, which is the core structural benefit
EDA provides over direct service-to-service calls that would need to be added for every new consumer.`,

  commonMistakes: [
    'The dual-write problem: updating a database and publishing an event as two separate, non-atomic operations.',
    'Building event consumers that aren\'t idempotent, causing duplicate side effects under at-least-once delivery.',
    'Treating events as if they arrive in strict global order across different producers/topics.',
    'Not planning for a "poison" event that a consumer can never successfully process — without dead-letter handling, this can block an entire partition\'s progress.',
    'Using event sourcing everywhere by default, even for simple CRUD domains where it adds unjustified complexity.',
  ],

  bestPractices: [
    'Use the Outbox pattern (or CDC) to solve the dual-write problem instead of publishing events outside the originating transaction.',
    'Make every consumer idempotent via a dedup mechanism keyed on a unique event ID.',
    'Route unprocessable events to a dead-letter topic/queue instead of blocking or silently dropping them.',
    'Reserve event sourcing/CQRS for domains where the audit trail, temporal queries, or read/write scaling mismatch genuinely justify the added complexity.',
  ],

  tradeoffs: [
    'Event notification (lightweight, requires callback for details) vs event-carried state transfer (self-contained, larger payloads, data duplication).',
    'Event sourcing (full audit trail, replayable, complex) vs storing current state directly (simple, no history).',
    'EDA overall (decoupled, resilient to downstream slowness) vs direct synchronous calls (simpler to trace end-to-end, but tightly coupled and cascading-failure-prone).',
  ],

  interviewQuestions: [
    {
      question: 'What is the dual-write problem, and how does the Outbox pattern solve it?',
      answer: `If a service needs to update its own database and publish an event about that change as
two separate operations, there's a window where one can succeed and the other fail — e.g. the DB commit
succeeds but the process crashes before the Kafka publish, permanently losing that event with no
retry path. The Outbox pattern avoids this by writing the event (as a row in an "outbox" table) in the SAME
local database transaction as the actual business data change — so either both persist or neither does,
guaranteed by the database's own transactional atomicity. A separate relay process (polling the outbox
table, or using Change Data Capture on it) then reliably publishes those rows to Kafka and marks them
published, retrying on failure without ever silently dropping an event.`,
      followUps: [
        'What are the trade-offs between a polling-based outbox relay and a CDC-based one (e.g. Debezium)?',
        'How would a consumer detect and handle a duplicate delivery of the same outbox event after a relay retry?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
      difficulty: 'hard',
    },
    {
      question: 'When would you NOT use event-driven architecture, even in a microservices system?',
      answer: `When a caller genuinely needs an immediate, synchronous answer to proceed (e.g. "is this
payment authorized right now") — forcing that into an async event flow adds complexity and latency for no
benefit, since the caller can't do anything useful until it gets a response anyway. Also for simple,
low-scale domains where eventual consistency's added complexity (idempotent consumers, dead-letter
handling, harder end-to-end debugging) isn't justified by any real decoupling or resilience benefit — a
direct REST call between two services is often simpler and perfectly adequate.`,
      companyTags: ['Amazon', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Dual-write problem: DB write + event publish as separate ops can diverge on crash. Fix: Outbox pattern (same transaction, reliable relay).
- Idempotent consumers are mandatory under at-least-once delivery — dedup by unique event ID.
- CQRS: separate write model (transactional) from read model (denormalized, eventually consistent).
- Event sourcing: store the event log, derive state by replay — full audit trail, but real complexity cost.
- Route unprocessable events to a dead-letter topic instead of blocking a partition.`,

  flashcards: [
    { front: 'What is the dual-write problem?', back: 'Updating a DB and publishing an event as two separate non-atomic operations, risking one succeeding without the other on a crash.' },
    { front: 'How does the Outbox pattern fix it?', back: 'Write the event to an outbox table in the SAME local transaction as the business data change, then reliably relay it separately.' },
    { front: 'What is CQRS?', back: 'Separating the write model (transactional commands) from the read model (denormalized, eventually-consistent queries).' },
  ],

  quiz: [
    {
      question: 'A service commits a database write, then crashes before publishing the corresponding event. What pattern prevents this event from being lost forever?',
      options: ['Event sourcing', 'CQRS', 'The Outbox pattern', 'Consumer groups'],
      correctIndex: 2,
      explanation: 'The Outbox pattern writes the event in the same local transaction as the data change, so a reliable relay process can publish it later even after a crash.',
    },
  ],

  revisionSummary: `EDA decouples services via events at the cost of eventual consistency. Solve the
dual-write problem with the Outbox pattern. Consumers must be idempotent under at-least-once delivery.
Reserve event sourcing/CQRS for domains that genuinely need the audit trail or read/write scaling split.`,

  relatedTopics: ['kafka-deep-dive', 'microservices-fundamentals', 'message-queues'],

  externalResources: [
    {
      title: 'Transactional Outbox Pattern',
      url: 'https://microservices.io/patterns/data/transactional-outbox.html',
      source: 'microservices.io',
      description: "Chris Richardson's pattern catalog entry with the full problem/solution breakdown.",
    },
  ],
};
