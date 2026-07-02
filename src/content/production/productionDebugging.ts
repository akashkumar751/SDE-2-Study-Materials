import type { Topic } from '@/types/content';

export const productionDebugging: Topic = {
  slug: 'production-debugging',
  title: 'Production Debugging',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['debugging', 'production', 'on-call', 'incident-response'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Production debugging is the skill interviewers most want to see evidence of for SDE-2+
on-call roles — not textbook knowledge, but a systematic diagnostic process under pressure with incomplete
information. This is exactly the kind of topic best answered with real incident stories (see
[[rm-web-portal]]'s on-call section for a concrete example to draw from).`,

  theory: `**The systematic triage process**: (1) Assess impact and scope first — how many users/requests
affected, is it getting worse — before diving into root cause, since mitigation often needs to happen
before full diagnosis. (2) Check recent changes — deploys, config changes, feature flag flips — since most
incidents correlate with something that just changed. (3) Check dashboards/metrics for the affected
service and its direct dependencies (latency, error rate, saturation). (4) Narrow down via logs/traces to
the specific failing component. (5) Mitigate (rollback, feature flag off, scale up) before necessarily
finding the deep root cause — restoring service comes before full explanation.

**Correlation vs causation**: A metric spiking at the same time as a deploy is a strong hint, not proof —
confirm causation by checking whether reverting the suspected change actually resolves the symptom, rather
than assuming correlation and moving on.

**The "it's always DNS" pattern-matching trap**: Experienced engineers develop pattern-matching instincts
("this looks like X") which are usually right but occasionally wrong — a good diagnostic process still
validates the hypothesis with actual evidence (logs, metrics) rather than jumping straight to a fix based on
a hunch alone, especially for less-obvious incidents.

**Common root cause categories**: Resource exhaustion (connection pool, thread pool, memory, disk), a bad
deploy/config change, a downstream dependency degrading (cascading failure), a data issue (a poison
message, a malformed record), and a traffic pattern change (a spike, a new client behaving unexpectedly).

**Postmortems**: A blameless postmortem (focused on systemic/process causes, not individual blame)
following an incident should produce concrete action items (monitoring gaps to close, safeguards to add),
turning an incident into a durable improvement rather than a one-off firefight.`,

  diagram: `flowchart TB
    Alert["Alert fires"] --> Impact["Assess impact/scope"]
    Impact --> Recent["Check recent changes\\n(deploys, config, flags)"]
    Recent --> Dashboards["Check dashboards\\n(latency, errors, saturation)"]
    Dashboards --> Logs["Narrow via logs/traces"]
    Logs --> Mitigate["Mitigate\\n(rollback/flag off/scale)"]
    Mitigate --> RootCause["Root cause + blameless postmortem"]`,

  examples: [
    {
      title: 'Correlating a deploy with a metric spike before assuming causation',
      language: 'text',
      code: `Symptom: Error rate spiked at 14:32.
Check: Deploy log shows a release went out at 14:30.
Hypothesis: The new release introduced the regression.

Validation (don't just assume): Roll back the release (or use a feature flag
to disable the new code path) and observe whether the error rate actually
drops back to baseline. If it does -> causation confirmed, root-cause the
diff. If it doesn't -> the deploy was a coincidence; keep investigating
other recent changes (config, downstream dependency, traffic pattern).`,
    },
  ],

  productionExample: `A ₹10Cr+ investment-processing system's on-call practice (see [[rm-web-portal]])
relied on Grafana dashboards and Kibana log aggregation specifically so the "check dashboards, narrow via
logs" steps of this triage process were fast during an actual incident — investing in observability tooling
BEFORE an incident happens is what makes this systematic process actually executable under time pressure,
rather than theoretical.`,

  commonMistakes: [
    'Jumping to root-cause analysis before assessing impact/scope or considering immediate mitigation.',
    'Assuming correlation (a deploy at the same time as a spike) is causation without validating it.',
    'Not checking recent changes first, when most incidents correlate with something that just changed.',
    'Skipping a blameless postmortem after resolution, missing the chance to close monitoring gaps or add safeguards.',
    'Treating pattern-matching hunches as confirmed diagnoses without checking actual evidence.',
  ],

  bestPractices: [
    'Assess impact and consider mitigation before deep root-cause investigation — restore service first when possible.',
    'Check recent changes (deploys, config, flags) early, since they\'re the most common incident correlate.',
    'Validate hypotheses with actual evidence (revert-and-observe, log correlation) rather than assuming correlation is causation.',
    'Run blameless postmortems that produce concrete action items, not just a narrative.',
    'Invest in dashboards/logging BEFORE incidents, so the triage process is actually fast when it matters.',
  ],

  tradeoffs: [
    'Mitigate-first (restores service fast, may delay full root-cause understanding) vs root-cause-first (fully understood before acting, but prolongs user impact) — mitigate first is almost always right for user-facing incidents.',
  ],

  interviewQuestions: [
    {
      question: 'Walk me through how you\'d approach debugging a production incident where a service\'s error rate suddenly spiked.',
      answer: `First, assess impact and scope — how many requests/users are affected, and is it getting
worse — to decide whether immediate mitigation (rollback, feature flag, scaling) is warranted before full
diagnosis. Then check recent changes: deploys, config changes, or feature flag flips around the time the
spike started, since most incidents correlate with something that just changed. I\'d check dashboards for
the affected service and its direct dependencies (latency, error rate, saturation metrics) to narrow down
which component is actually failing, then use logs/traces to pinpoint the specific failure. Critically, if
I suspect a specific recent change caused it, I\'d validate that by reverting/disabling it and confirming
the error rate actually drops, rather than just assuming correlation. After mitigating, I\'d do a blameless
postmortem to find the true root cause and identify concrete follow-up actions (new monitoring, a safeguard
that would have caught this earlier).`,
      followUps: [
        'How do you decide whether to mitigate immediately versus taking time to fully understand root cause first?',
        'Tell me about a real production incident you\'ve debugged — what was your process?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Triage order: assess impact -> check recent changes -> dashboards -> logs/traces -> mitigate -> root cause.
- Validate causation (revert-and-observe), don't just assume correlation.
- Mitigate before full root-cause understanding for user-facing incidents.
- Blameless postmortems with concrete action items turn incidents into durable improvements.`,

  flashcards: [
    { front: 'What should you check first, before deep root-cause analysis, during an incident?', back: 'Impact/scope, and recent changes (deploys, config, flags) — plus consider immediate mitigation.' },
    { front: 'How do you validate that a suspected cause (e.g. a recent deploy) actually caused an incident?', back: 'Revert/disable it and observe whether the symptom actually resolves, rather than assuming correlation.' },
    { front: 'What makes a postmortem valuable beyond just documenting what happened?', back: 'Concrete action items — closing monitoring gaps, adding safeguards — that prevent recurrence.' },
  ],

  quiz: [
    {
      question: 'During a production incident, what should generally happen before full root-cause analysis?',
      options: ['Nothing — always find root cause first', 'Assessing impact/scope and considering immediate mitigation', 'Writing the postmortem', 'Notifying only senior engineers'],
      correctIndex: 1,
      explanation: 'Restoring service (mitigation) for user-facing incidents typically takes priority over fully understanding root cause first.',
    },
  ],

  revisionSummary: `Triage: assess impact, check recent changes, use dashboards/logs to narrow down,
mitigate, then find root cause. Validate causation rather than assuming correlation. Blameless postmortems
with concrete action items turn incidents into lasting improvements.`,

  relatedTopics: ['observability-monitoring', 'logging', 'rm-web-portal'],

  externalResources: [
    { title: "Brendan Gregg's Linux Performance", url: 'https://www.brendangregg.com/linuxperf.html', source: 'Brendan Gregg', description: 'A definitive reference for systems-level production debugging and performance tools.' },
  ],
};
