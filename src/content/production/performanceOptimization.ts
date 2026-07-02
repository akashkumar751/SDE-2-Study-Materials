import type { Topic } from '@/types/content';

export const performanceOptimization: Topic = {
  slug: 'performance-optimization',
  title: 'Performance Optimization',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['performance', 'profiling', 'optimization'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Performance optimization done right is measurement-driven, not guess-driven — the single
biggest mistake engineers make is optimizing based on intuition about what "should" be slow instead of
profiling to find what actually is. This topic is about the discipline of that process, not any specific
trick.`,

  theory: `**Profile before optimizing**: Intuition about bottlenecks is frequently wrong — a function
that "looks" expensive might be called rarely, while an innocuous-looking one is called millions of times.
Use a profiler (async-profiler, JFR for JVM) to find where time is ACTUALLY spent before changing anything;
optimizing the wrong thing wastes effort and adds complexity for zero measured benefit.

**Where bottlenecks typically hide**: N+1 database queries (see [[query-optimization]]), missing indexes,
unnecessary object allocation in hot paths (triggering excess GC), synchronous calls to slow external
services, and serialization/deserialization overhead for large payloads.

**Amdahl's Law**: The speedup from optimizing one part of a system is bounded by how much of the total
time that part actually represents — optimizing a component that's only 10% of total latency, even to zero,
can improve overall latency by at most 10%. This is why profiling to find the ACTUAL biggest contributor
matters more than optimizing the most obviously complex-looking code.

**Latency percentiles matter more than averages**: p50 (median) tells you about the typical case, but
p95/p99 reveal tail latency that affects a meaningful fraction of real users — an average can look
perfectly fine while p99 is terrible, and it's usually the tail that drives user complaints and SLA
violations, not the average.

**Common optimization levers**: Caching (see [[caching-strategies]]), reducing N+1 queries and adding
proper indexes, batching operations to amortize per-call overhead, using async/non-blocking I/O for
I/O-bound work (or virtual threads, see [[java-21-features]]), and reducing unnecessary object allocation in
hot paths to lower GC pressure.

**Measure the fix, not just the intent**: After applying an optimization, measure again under realistic
load to confirm the expected improvement actually materialized — a "should be faster" change that isn't
validated can silently not help (or even regress something else).`,

  diagram: `flowchart LR
    Hypothesis["Intuition: 'X looks slow'"] -.risk: wrong guess.-> Waste["Wasted optimization effort"]
    Profile["Profile with real tooling"] --> ActualBottleneck["Actual biggest contributor"]
    ActualBottleneck --> Fix["Targeted fix"]
    Fix --> Remeasure["Re-measure to confirm improvement"]`,

  examples: [
    {
      title: 'Amdahl\'s Law — why profiling the right component matters',
      language: 'text',
      code: `Request breakdown: DB query (70ms), business logic (10ms), serialization (20ms)
Total: 100ms

Optimizing serialization to ZERO: 100ms -> 80ms (20% improvement)
Optimizing DB query by 50%: 100ms -> 65ms (35% improvement)

Even a "perfect" fix on the smaller component (serialization) yields less
improvement than a PARTIAL fix on the actual biggest contributor (the DB
query) — this is why profiling to find the real bottleneck matters more
than intuition about which code "looks" inefficient.`,
    },
  ],

  productionExample: `A dashboard API's perceived slowness was initially assumed to be a computation
problem, but profiling revealed the actual bottleneck was N+1 database queries from a lazy-loaded ORM
association (see [[query-optimization]]) — the "obvious" fix (optimizing the computation code) would have
had negligible impact, since computation was a tiny fraction of total request time; fixing the actual query
pattern delivered the real improvement.`,

  commonMistakes: [
    'Optimizing based on intuition about what "looks" slow instead of profiling to find the actual bottleneck.',
    'Focusing only on average latency, missing p95/p99 tail latency that drives real user complaints.',
    'Not re-measuring after an optimization to confirm it actually delivered the expected improvement.',
    'Optimizing a component that\'s a small fraction of total latency, yielding minimal overall improvement (violating the spirit of Amdahl\'s Law).',
  ],

  bestPractices: [
    'Always profile before optimizing — use real tooling (async-profiler, JFR), not intuition.',
    'Track p95/p99 latency, not just averages, as the primary performance metric.',
    'Prioritize optimizing the actual largest contributor to total latency, not the most complex-looking code.',
    'Re-measure under realistic load after every optimization to confirm the expected improvement.',
  ],

  tradeoffs: [
    'Time spent profiling before optimizing (upfront cost, but targets real bottlenecks) vs optimizing on intuition (faster to start, high risk of wasted effort on the wrong target).',
  ],

  interviewQuestions: [
    {
      question: 'How would you approach optimizing a slow API endpoint? Walk through your process.',
      answer: `First, I\'d measure — not guess. Profile the endpoint under realistic load (using a
profiler like async-profiler or JFR for a JVM service, or distributed tracing to see where time is spent
across service calls) to find where time is ACTUALLY going, since intuition about what "should" be slow is
frequently wrong. I\'d also look at p95/p99 latency specifically, not just the average, since tail latency
is usually what\'s driving user-visible complaints even when the average looks acceptable. Once I\'ve
identified the actual biggest contributor (commonly N+1 queries, a missing index, or a synchronous call to
a slow downstream dependency), I\'d apply a targeted fix and re-measure under the same conditions to confirm
the expected improvement actually materialized, rather than assuming it did.`,
      followUps: [
        'Why might average latency look fine while p99 latency is terrible, and what would you do about it?',
        'How does Amdahl\'s Law inform which part of a system is worth optimizing first?',
      ],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Always profile before optimizing — intuition about bottlenecks is frequently wrong.
- Track p95/p99 latency, not just average — tail latency drives real user impact.
- Amdahl's Law: optimizing a small fraction of total time yields limited overall improvement.
- Re-measure after every optimization to confirm the expected gain actually happened.`,

  flashcards: [
    { front: 'Why profile before optimizing instead of relying on intuition?', back: 'Intuition about bottlenecks is frequently wrong — profiling finds where time is ACTUALLY spent.' },
    { front: 'Why track p95/p99 latency instead of just the average?', back: 'An average can look fine while tail latency (which drives real user complaints) is terrible.' },
    { front: 'What does Amdahl\'s Law imply about optimization priority?', back: 'The speedup from optimizing a component is bounded by how much of total time it represents — target the actual biggest contributor.' },
  ],

  quiz: [
    {
      question: 'A component representing 10% of total request latency is optimized to take zero time. What is the maximum possible overall latency improvement?',
      options: ['100%', '50%', '10%', 'It depends entirely on the component\'s complexity'],
      correctIndex: 2,
      explanation: 'Per Amdahl\'s Law, the maximum improvement is bounded by that component\'s share of total time — 10% here, even with a perfect fix.',
    },
  ],

  revisionSummary: `Profile before optimizing — never rely on intuition alone. Track p95/p99, not just
average latency. Target the actual biggest contributor to total latency (Amdahl's Law), and always
re-measure to confirm an optimization actually worked.`,

  relatedTopics: ['query-optimization', 'jvm-internals', 'scalability', 'caching-strategies'],

  externalResources: [
    { title: 'JVM Garbage Collection Tuning Guide', url: 'https://docs.oracle.com/en/java/javase/21/gctuning/', source: 'Oracle Docs', description: 'Official guide to profiling and tuning JVM performance, directly relevant to this topic.' },
  ],
};
