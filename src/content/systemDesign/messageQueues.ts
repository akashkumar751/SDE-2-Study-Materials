import type { Topic } from '@/types/content';

export const messageQueues: Topic = {
  slug: 'message-queues',
  title: 'Message Queues',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['system-design', 'message-queues', 'kafka', 'rabbitmq'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Message queues decouple producers from consumers in time and load, and are the backbone of
nearly every asynchronous, resilient backend architecture. This topic covers the general concepts (queue
vs pub-sub vs log) as a complement to the Kafka-specific mechanics in [[kafka-deep-dive]].`,

  theory: `**Queue vs Pub-Sub vs Log**: A traditional queue (e.g. RabbitMQ, SQS) delivers each message to
exactly one consumer, typically removing it once acknowledged — good for distributing work items among a
pool of workers. Pub-Sub broadcasts each message to all subscribers independently. A log-based system
(Kafka) retains messages for a configurable period regardless of consumption, letting multiple independent
consumer groups replay the same stream at their own pace — a fundamentally different retention model than
"delete on consume."

**Why use a queue at all**: Decoupling (producer doesn't need the consumer to be available/fast right
now), load leveling (absorb a burst of requests into the queue, let consumers process at a sustainable
rate instead of being overwhelmed), and reliability (a message survives in the queue even if a consumer is
temporarily down, rather than being lost).

**Backpressure**: When producers generate messages faster than consumers can process them, a bounded
queue provides natural backpressure (producers slow down or get rejected once the queue is full) —
preferable to an unbounded queue, which just defers the problem into an ever-growing memory/disk footprint
until something else breaks.

**Dead-letter queues (DLQ)**: Messages that repeatedly fail processing (a "poison message") shouldn't
block the rest of the queue indefinitely — routing them to a separate dead-letter queue after N failed
attempts lets the main queue keep flowing while the problematic message is investigated separately.

**Priority queues**: Some systems need certain messages processed ahead of others (e.g. a
premium-customer request ahead of a background batch job) — implemented via separate queues per priority
level (consumers check higher-priority queues first) rather than a single queue with in-place reordering,
which most queue implementations don't support efficiently.

**At-least-once vs exactly-once semantics**: Most practical message queue systems provide at-least-once
delivery by default (a message might be redelivered after a consumer crash before acknowledging) — true
exactly-once delivery is rare and complex to achieve end-to-end, so idempotent consumer design (see
[[kafka-deep-dive]]) is the standard practical solution rather than chasing exactly-once guarantees.`,

  diagram: `flowchart LR
    Producer["Producers"] --> Queue["Bounded Queue"]
    Queue --> Worker1["Consumer 1"]
    Queue --> Worker2["Consumer 2"]
    Worker1 -.repeated failure.-> DLQ["Dead-Letter Queue"]`,

  examples: [
    {
      title: 'Dead-letter queue configuration pattern',
      language: 'java',
      code: `@RabbitListener(queues = "order-processing")
public void processOrder(Order order, Channel channel, @Header(AmqpHeaders.DELIVERY_TAG) long tag)
        throws IOException {
    try {
        orderService.process(order);
        channel.basicAck(tag, false);
    } catch (Exception e) {
        int retryCount = getRetryCount(order);
        if (retryCount >= 3) {
            deadLetterPublisher.publish(order); // stop retrying, route for investigation
            channel.basicAck(tag, false); // remove from main queue
        } else {
            channel.basicNack(tag, false, true); // requeue for another attempt
        }
    }
}`,
    },
  ],

  productionExample: `A batch data-seeding pipeline used a bounded queue between the data-generation
producer and the DB-writing consumers specifically so a slow downstream DB write couldn't cause unbounded
memory growth on the producer side — the bounded queue applied natural backpressure, and the pipeline's
throughput was simply gated by consumer processing speed rather than risking an OOM from unbounded
buffering.`,

  commonMistakes: [
    'Using an unbounded queue, deferring a backpressure problem into an unbounded memory footprint instead of handling it explicitly.',
    'Not having a dead-letter queue, letting one poison message block an entire queue\'s progress indefinitely.',
    'Assuming exactly-once delivery without building idempotent consumer logic to actually back that assumption up.',
    'Using a single queue with manual priority sorting instead of separate priority-tiered queues.',
  ],

  bestPractices: [
    'Always bound queues and define an explicit backpressure/rejection policy.',
    'Route repeatedly-failing messages to a dead-letter queue after a defined retry limit.',
    'Design consumers to be idempotent rather than relying on exactly-once delivery guarantees.',
    'Use separate queues per priority tier when strict ordering-by-priority matters.',
  ],

  tradeoffs: [
    'Traditional queue (delete-on-consume, simple work distribution) vs log-based (Kafka-style, retains messages for replay by multiple independent consumer groups).',
    'Bounded queue (backpressure, protects downstream, but can reject/block producers under sustained overload) vs unbounded (never blocks producers, but risks unbounded resource growth).',
  ],

  interviewQuestions: [
    {
      question: 'What is a dead-letter queue and why is it necessary?',
      answer: `A dead-letter queue is a separate destination for messages that repeatedly fail processing
after a defined number of retry attempts. Without one, a single "poison" message — one that fails
processing for any reason (malformed data, a bug triggered only by that specific payload) — can block the
rest of the main queue if consumers keep retrying it before moving on, or get silently dropped if retries
aren\'t handled carefully. Routing it to a DLQ after N failures lets the main queue keep processing healthy
messages while the problematic one is investigated and reprocessed separately, without losing it.`,
      followUps: ['How would you decide the right retry count before dead-lettering a message?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Queue: one consumer per message, delete-on-consume. Pub-Sub: broadcast to all subscribers. Log (Kafka): retained, replayable by independent consumer groups.
- Bounded queues provide backpressure; unbounded queues defer the problem into unbounded resource growth.
- Dead-letter queue: isolates repeatedly-failing messages after N retries so they don\'t block the main queue.
- Design for at-least-once + idempotent consumers rather than chasing exactly-once.`,

  flashcards: [
    { front: 'Queue vs log-based messaging (Kafka)?', back: 'Queue: delete-on-consume, one consumer per message. Log: retained, replayable independently by multiple consumer groups.' },
    { front: 'Why bound a queue?', back: 'Provides natural backpressure — protects against unbounded memory growth when producers outpace consumers.' },
    { front: 'What is a dead-letter queue for?', back: 'Isolating messages that repeatedly fail processing so they don\'t block the main queue\'s progress.' },
  ],

  quiz: [
    {
      question: 'What happens without a dead-letter queue when a single message repeatedly fails processing?',
      options: [
        'Nothing — it\'s automatically discarded',
        'It can block the rest of the queue\'s progress if retried indefinitely before others are processed',
        'The queue automatically scales up consumers',
        'It gets converted to a different message type',
      ],
      correctIndex: 1,
      explanation: 'Without isolating failing messages to a DLQ, a poison message can hold up processing of the queue depending on retry/ordering behavior.',
    },
  ],

  revisionSummary: `Queues decouple producers/consumers and provide backpressure when bounded. Log-based
systems (Kafka) differ by retaining messages for independent replay. Use dead-letter queues for poison
messages, and design idempotent consumers rather than relying on exactly-once delivery.`,

  relatedTopics: ['kafka-deep-dive', 'event-driven-architecture', 'rate-limiter'],

  externalResources: [
    {
      title: 'System Design Primer — Communication',
      url: 'https://github.com/donnemartin/system-design-primer#asynchronism',
      source: 'GitHub',
      description: 'Covers message queues, task queues, and back pressure with diagrams.',
    },
  ],
};
