import type { Topic } from '@/types/content';

export const designNotificationService: Topic = {
  slug: 'design-notification-service',
  title: 'Design: Notification Service',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['system-design', 'hld', 'notifications', 'fan-out'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `A notification service (push/SMS/email/in-app) is a design question that's directly relevant
to almost any product backend and tests fan-out design, third-party integration reliability, and
user-preference-aware delivery — a genuinely common real service, not just an interview exercise.`,

  theory: `**Requirements**: Send notifications across multiple channels (push, SMS, email, in-app) from
many internal services, respecting per-user channel preferences and rate limits (don't spam users), with
reliable delivery (retries) and observability (delivery/failure tracking).

**Decoupling producers from delivery**: Internal services shouldn't call third-party push/SMS/email
providers directly — they publish a "send notification" event/request to the notification service, which
owns all delivery logic, provider integration, retries, and preference checks. This is the Event-Driven
Architecture pattern applied directly (see [[event-driven-architecture]]) — producers don't need to know
or care how delivery actually happens.

**Fan-out and channel routing**: A single logical notification (e.g. "your order shipped") may fan out to
multiple channels based on user preference — push if the app is installed and push is enabled, SMS as a
fallback if push fails or isn't available, email always for a record. Each channel has its own provider
integration (APNs/FCM for push, an SMS gateway, an email provider) behind a common internal interface (a
natural fit for the Adapter pattern, see [[structural-patterns]]).

**Reliability and retries**: Third-party notification providers fail transiently — the notification
service needs retry logic with backoff, and a dead-letter path for notifications that fail permanently
after retries are exhausted (see [[message-queues]]), so failures are visible/actionable rather than
silently dropped.

**Rate limiting and batching**: Prevent notification fatigue by rate-limiting how many notifications a
user receives in a given window (especially for non-critical/marketing notifications), and batch/digest
low-priority notifications (e.g. "5 new likes on your post" instead of 5 separate pushes) rather than
sending every event immediately.

**Idempotency**: A retried notification-send request (due to a producer's timeout-and-retry) shouldn't
result in the user receiving the same notification twice — an idempotency key per logical notification
(similar to the pattern in [[rest-api-design]]) lets the notification service dedupe.

**Priority tiers**: Critical notifications (OTP, security alerts) need different delivery guarantees/
urgency than promotional ones — typically handled via separate priority queues so critical notifications
aren't stuck behind a backlog of lower-priority ones.`,

  diagram: `flowchart TB
    Producers["Internal Services\\n(Order, Payment, Marketing)"] -->|"publish notification event"| Queue["Notification Queue\\n(priority-tiered)"]
    Queue --> NotifSvc["Notification Service"]
    NotifSvc --> PrefCheck["User Preference &\\nRate Limit Check"]
    PrefCheck --> Push["Push Adapter\\n(APNs/FCM)"]
    PrefCheck --> SMS["SMS Adapter"]
    PrefCheck --> Email["Email Adapter"]
    Push -.retry/DLQ.-> DLQ["Dead-Letter Queue"]`,

  examples: [
    {
      title: 'Channel routing with idempotency and fallback',
      language: 'java',
      code: `void sendNotification(NotificationRequest request) {
    if (deliveryLog.alreadyProcessed(request.getIdempotencyKey())) {
        return; // safe no-op on retry
    }

    UserPreferences prefs = preferenceService.get(request.getUserId());
    boolean pushSucceeded = false;

    if (prefs.isPushEnabled()) {
        pushSucceeded = pushAdapter.send(request); // may fail transiently
    }
    if (!pushSucceeded && prefs.isSmsEnabled()) {
        smsAdapter.send(request); // fallback channel
    }
    if (prefs.isEmailEnabled()) {
        emailAdapter.send(request); // always sent as a durable record, independent of push/SMS
    }

    deliveryLog.markProcessed(request.getIdempotencyKey());
}`,
    },
  ],

  productionExample: `An internal CRM/notification flow triggered by relationship-manager assignment
events used exactly this decoupled model — the RM-assignment engine publishing an event was completely
unaware of whether the resulting notification actually reached the RM via push, SMS, or email, or how
retries/failures were handled — that entire concern lived in the notification service, keeping the
assignment engine\'s logic focused purely on assignment decisions.`,

  commonMistakes: [
    'Having internal services call third-party push/SMS/email providers directly instead of through a centralized notification service.',
    'Not deduplicating retried notification requests, causing users to receive duplicate notifications.',
    'Sending every low-priority event immediately instead of batching/digesting them, causing notification fatigue.',
    'Treating all notifications with the same priority, letting critical alerts get stuck behind a backlog of marketing notifications.',
    'Not handling provider failures with retries + a dead-letter path, silently losing failed notifications.',
  ],

  bestPractices: [
    'Centralize all delivery logic, provider integration, and preference checks in one notification service, decoupled from producers via events.',
    'Use idempotency keys to make retried send requests safe.',
    'Route different channels behind a common internal interface (Adapter pattern) for consistent handling.',
    'Use priority-tiered queues so critical notifications aren\'t delayed behind lower-priority ones.',
    'Batch/digest low-priority notifications to reduce user fatigue.',
  ],

  tradeoffs: [
    'Centralized notification service (consistent preference/retry/rate-limit handling, one place to maintain) vs services calling providers directly (simpler initially, but duplicated logic and inconsistent handling across teams).',
    'Immediate delivery (timely, more fatigue risk) vs batched/digest delivery (less fatigue, delayed for the user).',
  ],

  interviewQuestions: [
    {
      question: 'Design a notification service used by dozens of internal microservices to send push/SMS/email. What are the key design decisions?',
      answer: `The central decision is decoupling: internal services publish a notification request/event
rather than calling third-party providers directly, keeping all delivery logic, provider integration,
retries, and user-preference/rate-limit checks in one place. Within the notification service, each channel
(push, SMS, email) sits behind a common adapter interface so routing logic doesn\'t need channel-specific
branching everywhere. Idempotency keys make producer retries safe. Priority-tiered queues ensure critical
notifications (OTPs, security alerts) aren\'t delayed behind bulk/marketing traffic. Failed sends get
retried with backoff and eventually dead-lettered if a provider is down, so failures are visible rather than
silently swallowed.`,
      followUps: [
        'How would you implement per-user rate limiting to prevent notification fatigue for non-critical notifications?',
        'How would you handle a user disabling a channel (e.g. push) mid-flight while a notification for them is already queued?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Decouple producers from delivery: services publish events, the notification service owns all delivery logic.
- Route channels (push/SMS/email) behind a common adapter interface.
- Idempotency keys make retried send requests safe from duplicate delivery.
- Priority-tiered queues protect critical notifications from being stuck behind bulk traffic.
- Retry + dead-letter for provider failures; batch/digest low-priority notifications to reduce fatigue.`,

  flashcards: [
    { front: 'Why should producers not call notification providers directly?', back: 'Centralizing delivery logic in one notification service keeps preference/retry/rate-limit handling consistent and decoupled from business logic.' },
    { front: 'Why use idempotency keys in a notification service?', back: 'So a producer\'s retried send request doesn\'t result in the user receiving a duplicate notification.' },
    { front: 'Why use priority-tiered queues for notifications?', back: 'So critical notifications (OTPs, alerts) aren\'t delayed behind a backlog of lower-priority/marketing notifications.' },
  ],

  quiz: [
    {
      question: 'Why is it problematic for many internal services to call push/SMS/email providers directly instead of through a central notification service?',
      options: [
        'It\'s not problematic at all',
        'It duplicates delivery/retry/preference logic across teams and makes consistent behavior (rate limiting, opt-outs) hard to enforce',
        'It\'s always slower',
        'Third-party providers don\'t allow multiple callers',
      ],
      correctIndex: 1,
      explanation: 'Centralizing delivery logic ensures consistent preference handling, retries, and rate limiting across all notification sources.',
    },
  ],

  revisionSummary: `Decouple notification producers from delivery via events. Route channels through a
common adapter interface. Use idempotency keys, priority-tiered queues, and retry+DLQ handling for
reliability, with batching to reduce notification fatigue.`,

  relatedTopics: ['event-driven-architecture', 'message-queues', 'structural-patterns'],

  externalResources: [
    {
      title: 'Firebase Cloud Messaging Documentation',
      url: 'https://firebase.google.com/docs/cloud-messaging',
      source: 'Google',
      description: 'Official docs for the most common real push-notification delivery mechanism.',
    },
  ],
};
