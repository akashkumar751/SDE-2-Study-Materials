import type { Topic } from '@/types/content';

export const cheatSheets: Topic = {
  slug: 'cheat-sheets',
  title: 'Cheat Sheets',
  category: 'revision-hub',
  subcategory: 'Revision Hub',
  difficulty: 'beginner',
  estimatedReadMinutes: 12,
  tags: ['revision', 'cheat-sheet', 'quick-reference'],
  companies: [],
  frequentlyAsked: true,

  overview: `This is the single condensed, cross-topic reference for the entire platform — every fact
here is expanded in full depth on its own topic page (linked throughout), but this page exists specifically
for the moments when you need a 30-second refresh instead of a 20-minute re-read: the night before an
interview (see [[interview-tomorrow-mode]]), or a quick check during a revision cycle.`,

  theory: `**How to use this page**: Skim, don't study — if a line doesn't immediately make sense, that's
the signal to go read that topic's full page, not to try to absorb it fresh from this condensed form. This
page is a memory-jogger for material you've already learned, not a substitute for learning it.

**Organization**: Grouped by platform section, matching the sidebar navigation, so you can jump straight to
the area you need to refresh.`,

  diagram: `flowchart LR
    CheatSheet["This page:\\ncondensed cross-topic reference"] -.expands to.-> FullPages["Individual topic pages\\n(full depth, examples, Q&A)"]`,

  examples: [],

  productionExample: `Every line in the consolidated cheat sheet below is drawn directly from the
individual topic pages' own cheat sheets across this platform — this page is a genuine aggregation, not new
content, specifically to support fast recall.`,

  commonMistakes: [
    'Trying to learn a topic for the first time from this condensed page instead of the full topic page.',
    'Treating this page as a substitute for understanding rather than a recall aid for material already learned.',
  ],

  bestPractices: [
    'Use this page for quick refresh/recall only, not first-time learning.',
    'Jump to the full topic page immediately if any line here doesn\'t click.',
    'Revisit this page specifically during [[interview-tomorrow-mode]] or as a final pass in any revision plan.',
  ],

  tradeoffs: [],

  interviewQuestions: [],

  cheatSheet: `**Core Java**
- Pass-by-value always; String is immutable/pooled; equals()+hashCode() must be overridden together.
- Thread safety = atomicity + visibility + ordering. volatile ≠ atomicity. Prefer ExecutorService over raw threads.
- HashMap: O(1) avg, treeifies buckets >8 entries since Java 8. TreeMap: O(log n), sorted.
- Young Gen (frequent Minor GC) + Old Gen (rare, expensive Full GC). G1GC = balanced default.
- Virtual threads (Java 21): great for I/O-bound concurrency; avoid synchronized around blocking calls (pinning).

**Spring**
- IoC/DI: prefer constructor injection. @Transactional works via proxy — self-invocation bypasses it.
- Spring Security: filter chain (CORS -> Auth -> SecurityContextHolder -> Authz). 401 = not authenticated, 403 = not authorized.
- JWT: signed, NOT encrypted — never trust unverified claims. OAuth = delegated authorization; OIDC = identity layer.

**Microservices & Data**
- Kafka: ordering guaranteed only within a partition — key by entity ID. At-least-once + idempotent consumer is the practical default.
- Outbox pattern solves the dual-write problem (DB write + event publish not atomic otherwise).
- Redis: cache-aside is the default pattern; always pair writes with synchronous cache invalidation.
- SQL: isolation levels (Read Committed -> Repeatable Read -> Serializable) trade consistency for concurrency.
- MySQL/InnoDB: clustered index on PK; composite indexes only serve left-prefix query patterns.

**System Design**
- CAP: about behavior DURING a partition (C vs A). PACELC: the "else" (non-partition) case — latency vs consistency.
- Replication scales reads/availability; sharding scales writes/data volume. Don't shard before exhausting replication.
- Token bucket: default rate-limiting algorithm — allows bursts, steady average rate.
- Booking/inventory concurrency: fast Redis TTL hold (UX) + DB unique constraint (real correctness guarantee).

**DSA**
- HashMap: O(n²) -> O(n) for "does X exist" style nested-loop problems.
- Sliding window: contiguous subarray/substring + condition. Two pointer: sorted array pair-sum.
- Monotonic stack: "next greater/smaller element," O(n) via amortized analysis.
- BFS = shortest path in unweighted graphs. DFS = connectivity/cycle detection/exhaustive search.
- Binary search generalizes to "binary search on the answer" for monotonic feasibility conditions.
- DP requires overlapping subproblems + optimal substructure — define the state in plain English first.

**Production Engineering**
- Triage: assess impact -> check recent changes -> dashboards -> logs/traces -> mitigate -> root cause.
- Profile before optimizing — intuition about bottlenecks is frequently wrong. Track p95/p99, not just average.
- Metrics (trends/alerting) + Logs (per-event detail) + Traces (cross-service path) are complementary, not redundant.

**AI for Backend**
- LLMs hallucinate — ground factual claims via RAG, not raw model output.
- RAG quality bottleneck is usually retrieval (chunking/embeddings), not the LLM itself.
- Agents need standard reliability engineering: timeouts, retries, idempotent tools, max iteration caps.`,

  flashcards: [],

  quiz: [],

  revisionSummary: `A condensed, cross-topic recall aid spanning every major section of the platform —
use for quick refresh during revision cycles or the night before an interview, not for first-time learning.`,

  relatedTopics: ['interview-tomorrow-mode', 'revision-1-day', 'revision-7-day'],

  externalResources: [
    { title: 'NeetCode Roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', description: 'A free, well-sequenced roadmap that pairs well with quick cheat-sheet-style revision.' },
  ],
};
