import type { Topic } from '@/types/content';

export const observabilityMonitoring: Topic = {
  slug: 'observability-monitoring',
  title: 'Observability & Monitoring',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['observability', 'monitoring', 'metrics', 'tracing'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Observability is what makes production debugging (see [[production-debugging]]) actually
possible — without metrics, logs, and traces, an on-call engineer is debugging blind. This topic covers the
"three pillars" and how they complement each other rather than being redundant.`,

  theory: `**The three pillars**: Metrics (numeric time-series data — request rate, error rate, latency
percentiles, resource utilization; cheap to store and query, good for dashboards/alerting/trends). Logs
(discrete timestamped events with context — good for understanding exactly what happened for a SPECIFIC
request/error, but expensive to store/query at high volume and hard to aggregate trends from). Traces
(the path of a single request across multiple services, with timing at each hop — essential for
understanding latency/failures in a distributed system where a request touches many services).

**Monitoring vs observability**: Monitoring traditionally means watching KNOWN failure modes (predefined
dashboards/alerts for things you anticipated could go wrong). Observability is the broader capability to
ask ARBITRARY new questions about system behavior you didn't anticipate needing to ask — achieved through
rich, high-cardinality data (structured logs, traces) that supports ad-hoc investigation, not just
predefined dashboards.

**The RED method (for services)**: Rate (requests per second), Errors (error rate), Duration (latency
distribution) — a simple, effective default set of metrics for any request-driven service.

**The USE method (for resources)**: Utilization, Saturation, Errors — for infrastructure resources (CPU,
memory, disk, connection pools), helping spot resource-level bottlenecks distinct from service-level
symptoms.

**Alerting on symptoms, not just causes**: Alert on user-facing symptoms (elevated error rate, high
latency, low success rate) that indicate real impact, rather than only on low-level causes (like a single
server's CPU usage) that may or may not translate into actual user impact — this reduces alert fatigue from
noisy, low-signal alerts.

**Distributed tracing**: Propagates a trace ID across service boundaries (via request headers), letting you
reconstruct the full path and timing of a single request across many microservices — essential for
answering "why was THIS specific request slow" in a way aggregate metrics alone can't.`,

  diagram: `flowchart LR
    Metrics["Metrics\\n(numeric trends, cheap, dashboards/alerts)"] --> Signal["Something's wrong"]
    Signal --> Traces["Traces\\n(which service/hop is slow)"]
    Traces --> Logs["Logs\\n(exact details of the specific failure)"]`,

  examples: [
    {
      title: 'RED metrics for a service endpoint',
      language: 'text',
      code: `Rate:     requests_per_second{endpoint="/api/orders"}
Errors:   error_rate{endpoint="/api/orders"} = errors / total_requests
Duration: latency_p50, latency_p95, latency_p99 {endpoint="/api/orders"}

Alert rule: error_rate > 5% for 5 minutes -> page on-call
(alerts on user-facing SYMPTOM, not on an underlying cause like CPU usage,
which may or may not actually be causing user impact)`,
    },
  ],

  productionExample: `An investment API's on-call practice relied on Grafana dashboards (metrics) and
Kibana log aggregation (logs) as complementary tools — Grafana surfaced WHEN something was wrong (error
rate/latency trends), and Kibana let engineers drill into WHY for a specific failing request, exactly
illustrating why metrics and logs serve different, complementary diagnostic purposes rather than being
redundant.`,

  commonMistakes: [
    'Relying only on logs for everything, including trend/dashboard-style questions logs are expensive and awkward for.',
    'Alerting only on low-level causes (CPU%) instead of user-facing symptoms (error rate, latency), causing noisy, low-signal pages.',
    'Not propagating trace IDs across service boundaries, making it impossible to reconstruct a slow request\'s full path in a microservices architecture.',
    'Treating "we have dashboards" as equivalent to true observability, when arbitrary ad-hoc investigation capability is what genuinely matters during a novel incident.',
  ],

  bestPractices: [
    'Use metrics for trends/dashboards/alerting, logs for specific-event detail, and traces for cross-service request paths — treat them as complementary, not redundant.',
    'Apply the RED method (Rate, Errors, Duration) as a default metric set for services, and USE (Utilization, Saturation, Errors) for infrastructure resources.',
    'Alert on user-facing symptoms, not just low-level causes, to reduce alert fatigue.',
    'Propagate trace IDs across all service boundaries for meaningful distributed tracing.',
  ],

  tradeoffs: [
    'Metrics (cheap, great for trends, no per-request detail) vs logs (rich detail, expensive at scale) vs traces (shows cross-service path, requires propagation infrastructure) — use all three for their respective strengths.',
  ],

  interviewQuestions: [
    {
      question: 'Explain the difference between metrics, logs, and traces, and when you\'d reach for each during an incident.',
      answer: `Metrics are numeric time-series data (request rate, error rate, latency percentiles) —
cheap to store and query, ideal for dashboards, trend analysis, and alerting on symptoms like an elevated
error rate. Logs are discrete, timestamped, context-rich events — the right tool once you need to
understand exactly what happened for a SPECIFIC failing request, but expensive to store/query at high
volume and poor for trend analysis. Traces follow a single request's path across multiple services in a
distributed system, with timing at each hop — essential for figuring out WHICH service in a call chain is
actually responsible for added latency or a failure, something aggregate metrics or isolated logs from a
single service can't show on their own. During an incident, I\'d typically start with metrics (something\'s
wrong, and roughly where), use traces to narrow down which specific service/hop is the problem in a
distributed call chain, then dig into that service\'s logs for the exact failure detail.`,
      followUps: ['Why is alerting on user-facing symptoms generally preferred over alerting on low-level causes like CPU usage?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Metrics: numeric trends, cheap, dashboards/alerting. Logs: per-event detail, expensive at scale. Traces: cross-service request path/timing.
- RED method (services): Rate, Errors, Duration. USE method (resources): Utilization, Saturation, Errors.
- Alert on user-facing symptoms (error rate, latency), not just low-level causes (CPU%), to reduce alert fatigue.
- Propagate trace IDs across service boundaries for meaningful distributed tracing.`,

  flashcards: [
    { front: 'Metrics vs logs vs traces — when do you use each?', back: 'Metrics for trends/dashboards. Logs for specific-event detail. Traces for cross-service request path/timing in distributed systems.' },
    { front: 'What is the RED method?', back: 'Rate, Errors, Duration — a default metric set for request-driven services.' },
    { front: 'Why alert on symptoms rather than low-level causes?', back: 'A symptom (error rate, latency) directly reflects user impact; a low-level cause (CPU%) may or may not actually be causing a problem, leading to noisy alerts.' },
  ],

  quiz: [
    {
      question: 'Which observability pillar is best suited to understanding the exact cause of ONE specific failing request?',
      options: ['Metrics', 'Logs', 'Dashboards', 'Alerting rules'],
      correctIndex: 1,
      explanation: 'Logs provide rich, per-event context ideal for understanding a specific request\'s failure, unlike aggregate metrics.',
    },
  ],

  revisionSummary: `Metrics, logs, and traces are complementary: metrics for trends/alerting, logs for
per-request detail, traces for cross-service paths. Use RED/USE methods for default metric sets. Alert on
user-facing symptoms, not just low-level causes, to keep alerts meaningful.`,

  relatedTopics: ['production-debugging', 'logging', 'kafka-deep-dive'],

  externalResources: [
    { title: 'OpenTelemetry Documentation', url: 'https://opentelemetry.io/docs/', source: 'OpenTelemetry', description: 'The vendor-neutral standard for traces, metrics, and logs referenced throughout this topic.' },
  ],
};
