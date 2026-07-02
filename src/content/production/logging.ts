import type { Topic } from '@/types/content';

export const logging: Topic = {
  slug: 'logging',
  title: 'Logging',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['logging', 'structured-logging', 'log-levels'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],

  overview: `Logging seems trivial until an incident happens and the logs are either too sparse to
diagnose anything or so noisy that the relevant line is buried — good logging practice is a real skill
that directly determines how fast production issues get resolved.`,

  theory: `**Structured logging**: Emitting logs as structured data (JSON with defined fields) instead of
free-text strings makes them queryable/filterable at scale (e.g. in Kibana/Elasticsearch) — "find all logs
where userId=X and level=ERROR in the last hour" is trivial with structured logs, painful with free-text
grep-only logs.

**Log levels and when to use each**: ERROR (something failed and needs attention — should be actionable,
not noise), WARN (unexpected but handled/recoverable — worth knowing about but not paging over), INFO
(significant business events — order placed, user registered — useful for understanding system behavior at
a glance), DEBUG (detailed diagnostic info, typically disabled in production due to volume, enabled
temporarily when actively investigating something).

**Correlation IDs**: A unique ID generated at the start of a request (or received from an upstream caller)
and propagated through every log line and every downstream service call related to that request — without
this, reconstructing what happened for a single request across multiple log lines (let alone multiple
services) is nearly impossible.

**What NOT to log**: Sensitive data (passwords, full credit card numbers, tokens, PII beyond what's
necessary) should never appear in logs — logs often have weaker access controls and longer retention than
the primary datastore, making them a real data-leak risk if sensitive data ends up there.

**Log volume and cost**: Excessive DEBUG/INFO logging in high-throughput hot paths has real performance
and storage cost — logging should be deliberate (what will actually be useful during an incident) rather
than "log everything just in case," which just adds noise and cost without proportional diagnostic value.

**Sampling for high-volume logs**: For extremely high-volume, low-value-per-line logs (e.g. successful
health check pings), sampling (logging only a fraction) can reduce cost/noise while still providing
statistical visibility, reserving full logging for lower-volume, higher-value events.`,

  diagram: `flowchart LR
    Request["Incoming request"] --> CorrelationId["Generate/propagate correlation ID"]
    CorrelationId --> ServiceA["Service A logs\\n(correlationId=abc123)"]
    ServiceA --> ServiceB["Service B logs\\n(correlationId=abc123, propagated)"]
    ServiceB --> Query["Query all logs for correlationId=abc123\\n-> reconstruct the full request path"]`,

  examples: [
    {
      title: 'Structured logging with a correlation ID (SLF4J + MDC)',
      language: 'java',
      code: `// Set once per request, typically in a filter/interceptor
MDC.put("correlationId", request.getHeader("X-Correlation-Id"));

// Every subsequent log call in this request's thread automatically includes it
log.info("Processing investment action for userId={}", userId);
// Structured output: {"level":"INFO","correlationId":"abc123","userId":"u456",
//                     "message":"Processing investment action for userId=u456"}

// Cleanup at the end of the request to avoid leaking into unrelated log lines
MDC.clear();`,
      explanation:
        'MDC (Mapped Diagnostic Context) automatically attaches contextual fields to every log statement within the same thread, without manually passing correlationId into every single log call.',
    },
  ],

  productionExample: `A bidirectional sync system between an internal service and Zoho CRM relied
heavily on correlation IDs propagated through every sync operation\'s log lines specifically because
diagnosing a sync inconsistency required reconstructing the exact sequence of operations across both
systems for one specific entity — without a correlation ID, this reconstruction from raw logs would have
been nearly impossible at any real log volume.`,

  commonMistakes: [
    'Logging sensitive data (passwords, tokens, full PII) that then sits in a less-protected log store.',
    'Using free-text unstructured logs, making programmatic filtering/querying at scale painful.',
    'Not propagating a correlation ID across service boundaries, making cross-service request reconstruction nearly impossible.',
    'Overusing ERROR/WARN for expected, handled conditions, causing alert fatigue and desensitization to real errors.',
    'Logging so much in hot paths that it becomes a genuine performance/cost concern.',
  ],

  bestPractices: [
    'Use structured (JSON) logging with defined fields, not free-text strings.',
    'Generate and propagate a correlation ID through every request and downstream call.',
    'Use log levels deliberately: ERROR for actionable failures, WARN for handled-but-unexpected conditions, INFO for significant business events, DEBUG for detailed diagnostics (usually off in production).',
    'Never log sensitive data — redact or omit it entirely.',
    'Consider sampling for extremely high-volume, low-value-per-line log statements.',
  ],

  tradeoffs: [
    'Structured logging (queryable at scale, some setup overhead) vs free-text (quick to write, painful to query/filter at scale).',
    'More logging (better diagnostic coverage) vs less (lower cost/noise) — the right balance is deliberate, not "log everything."',
  ],

  interviewQuestions: [
    {
      question: 'Why are correlation IDs important in a microservices architecture, and how would you implement them?',
      answer: `In a microservices architecture, a single user request often triggers calls across
multiple services, each producing its own log lines independently. Without a shared identifier, there\'s no
way to reconstruct "everything that happened for this one request" across those services\' logs — you\'d
have to guess based on timestamps, which is unreliable under concurrent traffic. A correlation ID is
generated once at the start of a request (or received from an upstream caller via a header) and
propagated through every subsequent log statement and every downstream service call (typically via an HTTP
header), so every log line related to that request — across every service it touches — can be found with a
single query on that ID. Implementation-wise, this is typically done via a request filter/interceptor that
sets the ID into a thread-local context (like SLF4J\'s MDC in Java) so it\'s automatically included in every
log statement without manually threading it through every method call.`,
      followUps: ['How would you propagate a correlation ID across an asynchronous boundary, like a Kafka message, where there\'s no HTTP header to carry it?'],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Structured (JSON) logging > free-text for queryability at scale.
- Log levels: ERROR (actionable failure), WARN (handled but unexpected), INFO (business events), DEBUG (diagnostic, usually off in prod).
- Correlation IDs propagated across services are essential for reconstructing a request's full path.
- Never log sensitive data (passwords, tokens, full PII).`,

  flashcards: [
    { front: 'What is a correlation ID for?', back: 'A unique ID propagated through every log line and service call for one request, letting you reconstruct its full path across services.' },
    { front: 'Why prefer structured (JSON) logs over free-text?', back: 'Structured logs are queryable/filterable at scale (e.g. "all ERROR logs for userId=X"), unlike free-text logs.' },
    { front: 'What should never appear in logs?', back: 'Sensitive data — passwords, tokens, full PII — since logs often have weaker access controls than the primary datastore.' },
  ],

  quiz: [
    {
      question: 'What problem does a correlation ID solve in a microservices architecture?',
      options: [
        'It speeds up database queries',
        'It lets you reconstruct all log lines related to one request across multiple services',
        'It replaces the need for structured logging',
        'It is used for load balancing',
      ],
      correctIndex: 1,
      explanation: 'A correlation ID propagated across services lets you query all logs for one specific request across the entire distributed call chain.',
    },
  ],

  revisionSummary: `Use structured (JSON) logging, deliberate log levels, and correlation IDs propagated
across every service boundary. Never log sensitive data. Log deliberately — not everything, but enough to
actually diagnose incidents.`,

  relatedTopics: ['observability-monitoring', 'production-debugging'],

  externalResources: [
    { title: 'Elastic (ELK Stack) Documentation', url: 'https://www.elastic.co/guide/index.html', source: 'Elastic Docs', description: 'Official docs for the Elasticsearch/Logstash/Kibana stack widely used for centralized structured logging.' },
  ],
};
