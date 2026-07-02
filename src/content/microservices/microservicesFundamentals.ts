import type { Topic } from '@/types/content';

export const microservicesFundamentals: Topic = {
  slug: 'microservices-fundamentals',
  title: 'Microservices Fundamentals',
  category: 'microservices-distributed',
  subcategory: 'Microservices & Distributed Systems',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['microservices', 'distributed-systems', 'architecture'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Microservices trade a monolith's simplicity for independent scalability, deployability, and
team autonomy — at the cost of a whole new category of distributed-systems problems that don't exist inside
a single process. Interviewers use this topic to check whether you understand it's a trade-off, not a
strictly-better architecture, and whether you've actually worked through the hard parts (data consistency
across services, failure handling, service boundaries) rather than just knowing the buzzwords.`,

  theory: `**Why split a monolith at all**: Independent deployability (ship one service without
redeploying everything), independent scalability (scale only the bottleneck service), team autonomy (teams
own services end-to-end without coordinating every release), and technology flexibility (different services
can use different stacks where it genuinely helps). None of these are free — they're bought with
operational complexity.

**Service boundaries**: The hardest design decision in microservices. Bound services around business
capabilities/domains (Domain-Driven Design's "bounded contexts"), not technical layers (never split
"the database service" from "the business logic service" as if that were the boundary) — a good boundary
means most changes stay within one service, and cross-service calls represent genuine business-level
interactions, not implementation-detail chatter.

**Data consistency without a shared database**: Each microservice should own its own data store (no shared
database — that recreates monolith-level coupling through the back door). Since you can't rely on a single
ACID transaction spanning multiple services, consistency across services requires patterns like the Saga
pattern (a sequence of local transactions with compensating actions on failure) or eventual consistency via
events (a service publishes a domain event; other services react asynchronously and update their own
state).

**Synchronous vs asynchronous communication**: Synchronous (REST/gRPC request-response) is simple to reason
about but creates temporal coupling — the caller blocks on the callee's availability and latency, and
failures cascade. Asynchronous (message queues/event streams like Kafka) decouples services in time (the
callee doesn't need to be up when the message is sent) but adds complexity: eventual consistency, message
ordering, and duplicate delivery handling.

**Service discovery and API gateways**: In a dynamic environment (containers/pods scaling up and down),
services need a way to find each other (service discovery, e.g. via DNS or a registry) rather than hardcoded
addresses. An API gateway centralizes cross-cutting concerns (auth, rate limiting, request routing) at the
edge instead of duplicating them in every service.

**The Saga pattern**: For a business transaction spanning multiple services (e.g. "place order" touching
Order, Inventory, and Payment services), a Saga executes each step as a local transaction and defines a
compensating action for each step to undo it if a later step fails — e.g. if payment fails after inventory
was reserved, a compensating "release inventory" action runs. Choreography (each service reacts to events
independently) vs orchestration (a central coordinator directs each step) are the two ways to implement it.`,

  diagram: `flowchart TB
    Gateway["API Gateway"] --> OrderSvc["Order Service"]
    OrderSvc -->|"1. Reserve inventory"| InventorySvc["Inventory Service"]
    OrderSvc -->|"2. Charge payment"| PaymentSvc["Payment Service"]
    PaymentSvc -.->|"failure: compensate"| InventorySvc
    OrderSvc --> OrderDB[("Order DB")]
    InventorySvc --> InvDB[("Inventory DB")]
    PaymentSvc --> PayDB[("Payment DB")]
    OrderSvc -.->|publish OrderPlaced event| Kafka[("Event Bus / Kafka")]
    Kafka -.-> NotificationSvc["Notification Service"]`,

  examples: [
    {
      title: 'Saga (orchestration-style) for a multi-service order flow',
      language: 'java',
      code: `class PlaceOrderSaga {
    void execute(OrderRequest request) {
        String reservationId = inventoryClient.reserve(request.getItems());
        try {
            String paymentId = paymentClient.charge(request.getAmount());
            orderRepository.save(new Order(request, reservationId, paymentId, CONFIRMED));
        } catch (PaymentFailedException e) {
            inventoryClient.release(reservationId); // compensating action
            orderRepository.save(new Order(request, reservationId, null, FAILED));
            throw e;
        }
    }
}
// Orchestration: a central saga coordinator explicitly directs each step and its compensation.`,
      explanation:
        'If any step after inventory reservation fails, the saga runs the compensating action (releasing the reservation) instead of leaving inventory permanently locked.',
    },
  ],

  productionExample: `A production order-processing flow spanning inventory, payment, and notification
services used exactly this orchestration-style saga: reserving inventory first (cheap to compensate),
charging payment second (hardest to compensate, so ordered last among the risky steps), and only publishing
the "order confirmed" event once both succeeded. This ordering — sequencing steps so the hardest-to-undo
action happens last — is a general saga design principle: minimize what you might need to compensate for.`,

  commonMistakes: [
    'Splitting services along technical layers (e.g. a separate "database service") instead of business capabilities, creating chatty, tightly-coupled service boundaries.',
    'Sharing a single database across multiple services, silently recreating monolith-level coupling.',
    'Assuming synchronous REST calls between services are as reliable as in-process method calls — every network call can time out, fail, or be slow.',
    'Implementing a saga without compensating actions for every risky step, leaving the system in an inconsistent state on partial failure.',
    'Over-decomposing into too many tiny services before understanding real domain boundaries, multiplying operational overhead without a corresponding benefit.',
  ],

  bestPractices: [
    'Bound services around business capabilities (DDD bounded contexts), not technical layers.',
    'Give each service its own datastore; integrate via APIs/events, never shared database access.',
    'Order saga steps so the hardest-to-compensate action happens last.',
    'Use asynchronous communication (events) for anything that doesn\'t need an immediate response, to reduce temporal coupling.',
    'Design every service to handle downstream failures gracefully (timeouts, retries with backoff, circuit breakers) since network calls fail in ways in-process calls don\'t.',
  ],

  tradeoffs: [
    'Microservices (independent scaling/deployment/teams) vs monolith (simpler consistency, no network calls between components, easier to reason about end-to-end).',
    'Synchronous REST/gRPC (simple, immediate response) vs asynchronous events (decoupled, resilient to downstream slowness, but eventual consistency and harder debugging).',
    'Choreography (no single point of coordination, more decoupled) vs orchestration (easier to see/reason about the whole flow, but the coordinator becomes a central dependency).',
  ],

  interviewQuestions: [
    {
      question: 'How do you maintain data consistency across microservices without distributed transactions?',
      answer: `Distributed two-phase-commit transactions across services are generally avoided (they're
slow, fragile under partial failures, and create tight coupling). Instead, use the Saga pattern: break the
business transaction into a sequence of local transactions, each owned by one service, with a compensating
action defined for each step. If a later step fails, the saga runs compensating actions for the steps
already completed, in reverse, to bring the system back to a consistent (though not necessarily identical)
state. Alternatively, for scenarios that can tolerate eventual consistency, services publish domain events
that other services consume asynchronously to update their own state independently.`,
      followUps: [
        'Choreography vs orchestration for implementing a saga — what are the trade-offs?',
        'What happens if a compensating action itself fails?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'Razorpay'],
      difficulty: 'hard',
    },
    {
      question: 'How would you decide where to draw service boundaries when breaking apart a monolith?',
      answer: `Around business capabilities/domains, not technical layers — using something like
Domain-Driven Design\'s bounded contexts as a guide. A good boundary means most changes for a given business
concern stay within one service, and the interactions between services represent genuine business-level
events (e.g. "order placed," "payment charged"), not fine-grained CRUD chatter. A common smell that
indicates a bad boundary: two services that always have to deploy together, or that share a database table
directly.`,
      companyTags: ['Amazon', 'Uber', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Microservices trade simplicity for independent scale/deploy/team-ownership — not strictly better than a monolith.
- Bound services around business capabilities, not technical layers. Each service owns its own data.
- Saga pattern: sequence of local transactions + compensating actions, instead of distributed 2PC transactions.
- Choreography (event-reactive, decoupled) vs orchestration (central coordinator, easier to trace).
- Order saga steps so the hardest-to-compensate action happens last.`,

  flashcards: [
    { front: 'Why avoid a shared database across microservices?', back: 'It recreates monolith-level coupling — services should own their data and integrate via APIs/events.' },
    { front: 'What is a Saga?', back: 'A sequence of local transactions across services, each with a compensating action to undo it if a later step fails.' },
    { front: 'Choreography vs orchestration?', back: 'Choreography: services react to events independently (decoupled). Orchestration: a central coordinator directs each step (easier to trace).' },
  ],

  quiz: [
    {
      question: 'What replaces a traditional distributed transaction for maintaining consistency across microservices?',
      options: ['Two-phase commit across all services', 'The Saga pattern with compensating actions', 'A single shared database', 'Synchronous locking across services'],
      correctIndex: 1,
      explanation: 'Sagas break a distributed transaction into local transactions with compensating actions, avoiding the fragility of distributed 2PC.',
    },
  ],

  revisionSummary: `Microservices trade simplicity for independent scale/deploy — bound services around
business capabilities, not technical layers, and give each its own datastore. Use Sagas (not distributed
transactions) for cross-service consistency, ordering the hardest-to-compensate step last.`,

  relatedTopics: ['kafka-deep-dive', 'event-driven-architecture', 'rest-api-design'],

  externalResources: [
    {
      title: 'Microservices',
      url: 'https://martinfowler.com/articles/microservices.html',
      source: 'Martin Fowler',
      description: 'The canonical essay defining microservices characteristics — still the best starting point.',
    },
    {
      title: 'The Twelve-Factor App',
      url: 'https://12factor.net/',
      source: '12factor.net',
      description: 'Foundational methodology for building sound, portable, scalable services.',
    },
  ],
};
