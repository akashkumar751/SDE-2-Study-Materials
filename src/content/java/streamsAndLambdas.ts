import type { Topic } from '@/types/content';

export const streamsAndLambdas: Topic = {
  slug: 'streams-and-lambdas',
  title: 'Streams & Lambdas',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['java', 'streams', 'lambdas', 'functional'],
  companies: ['Amazon', 'Microsoft', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `The Streams API (Java 8+) brought functional-style, declarative data processing to Java —
letting you express "what" transformation you want instead of "how" to loop and accumulate it. It's used
constantly in real codebases, and interviewers use it to check both API fluency and whether you understand
when NOT to force a stream pipeline where a plain loop would be clearer or faster.`,

  theory: `**Lazy evaluation**: Intermediate operations (\`map\`, \`filter\`, \`sorted\`) are lazy — they build
up a pipeline description but don't execute until a terminal operation (\`collect\`, \`forEach\`, \`reduce\`,
\`count\`) is invoked. This allows short-circuiting (e.g. \`findFirst()\` can stop processing once a match is
found, without evaluating the rest of the stream).

**Stateless vs stateful intermediate ops**: \`map\`/\`filter\` are stateless (process each element
independently); \`sorted\`/\`distinct\` are stateful (need to see the whole stream before producing any
output) — this matters for parallel streams, where stateful operations can't fully parallelize the same way.

**Streams are single-use**: Once a terminal operation runs, the stream is consumed — reusing a Stream
object throws \`IllegalStateException\`. Build a new stream (e.g. re-call \`.stream()\` on the source
collection) if you need to process the same data again.

**Collectors**: \`Collectors.toList()/toMap()/groupingBy()/partitioningBy()/joining()\` are the standard
terminal reducers; \`groupingBy\` in particular is the functional replacement for manually building a
\`Map<K, List<V>>\` via a loop.

**Parallel streams**: \`.parallelStream()\` splits work across the common ForkJoinPool. It only helps for
CPU-bound, large-enough datasets with stateless/associative operations — for small collections or I/O-bound
work, the overhead of splitting/merging usually costs more than sequential processing, and shared mutable
state during a parallel stream is a common source of subtle bugs.

**Optional**: Designed to make "this might not have a value" explicit in return types instead of relying on
null and hoping callers check — but only useful if actually used at the boundary (checked or mapped),
not just wrapped and immediately .get()'d, which reintroduces the exact NPE risk it exists to prevent.`,

  diagram: `flowchart LR
    Source["List/Collection source"] -->|.stream| S1["Stream<T>"]
    S1 -->|map| S2["Stream<R> (lazy)"]
    S2 -->|filter| S3["Stream<R> (lazy)"]
    S3 -->|collect / reduce / forEach| Result["Terminal Result\\n(pipeline executes here)"]`,

  examples: [
    {
      title: 'groupingBy + downstream collector',
      language: 'java',
      code: `Map<String, Double> avgSalaryByDept = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::getDepartment,
        Collectors.averagingDouble(Employee::getSalary)
    ));

// Nested grouping: department -> (isActive -> list of employees)
Map<String, Map<Boolean, List<Employee>>> grouped = employees.stream()
    .collect(Collectors.groupingBy(
        Employee::getDepartment,
        Collectors.partitioningBy(Employee::isActive)
    ));`,
    },
    {
      title: 'When NOT to use a stream (readability/performance)',
      language: 'java',
      code: `// Overly clever — hard to read, and mutating external state inside a lambda is a smell
int[] sum = {0};
list.forEach(x -> sum[0] += x);

// Clearer AND correct: use a proper reduction
int total = list.stream().mapToInt(Integer::intValue).sum();

// For simple sequential logic with early-exit and side effects, a plain for-loop
// is often more readable than forcing it into a stream pipeline.`,
    },
  ],

  productionExample: `Replacing manual nested-loop aggregation logic (building a \`Map<String,
List<Transaction>>\` grouped by account, then computing per-group totals) with
\`Collectors.groupingBy(...,  Collectors.summingDouble(...))\` cut the code from ~25 lines of imperative
loops to 5 lines of declarative pipeline — with the added benefit of being trivially parallelizable later
if the dataset ever grew large enough to warrant it (\`.parallelStream()\`).`,

  commonMistakes: [
    'Trying to reuse a Stream object after a terminal operation has already run.',
    'Using `.parallelStream()` on small collections or I/O-bound operations, where coordination overhead exceeds any gain.',
    'Mutating shared external state inside a stream lambda (breaks the stateless assumption parallel streams rely on, and is a code smell even sequentially).',
    'Calling `.get()` on an Optional without checking `.isPresent()` first — this defeats the entire purpose of using Optional.',
    'Forcing a stream pipeline for logic that\'s genuinely clearer as a plain loop (early returns, complex branching, multiple side effects).',
  ],

  bestPractices: [
    'Prefer method references (`Employee::getName`) over equivalent lambdas (`e -> e.getName()`) for readability.',
    'Use `Optional.map()/orElse()/orElseThrow()` instead of `isPresent()` + `get()` where possible — it composes better and avoids the same null-check smell.',
    'Reach for `.parallelStream()` only after profiling shows the sequential version is actually a bottleneck on a large enough, CPU-bound, stateless workload.',
    'Keep stream pipelines free of side effects — favor pure functions in map/filter for predictability and safe parallelization.',
  ],

  tradeoffs: [
    'Streams (declarative, composable, less error-prone for pure transformations) vs loops (more control over early exit, multiple side effects, sometimes faster for simple cases due to less abstraction overhead).',
    'Parallel streams (can speed up large CPU-bound workloads) vs sequential (predictable, no coordination overhead, safer with shared state).',
  ],

  interviewQuestions: [
    {
      question: 'Why are Java streams lazy, and what does that let you do that eager evaluation wouldn\'t?',
      answer: `Intermediate operations (map, filter, sorted) don't execute until a terminal operation is
invoked — the pipeline is just a description of work until then. This enables short-circuiting: an
operation like \`findFirst()\` or \`anyMatch()\` can stop pulling elements through the pipeline the moment it
has an answer, without processing the rest of a potentially large or infinite stream. It also lets the JVM
fuse multiple intermediate operations into a single pass over the data rather than materializing an
intermediate collection after every step.`,
      followUps: ['Give an example where laziness changes the actual output, not just performance.'],
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'medium',
    },
    {
      question: 'When would parallelStream() make things worse, not better?',
      answer: `For small collections, where the overhead of splitting work across the ForkJoinPool and
merging results exceeds any parallel speedup. For I/O-bound operations, since parallel streams are backed
by the CPU-bound-oriented common ForkJoinPool, not an I/O-optimized executor — blocking calls there can
starve other parallel work across the whole JVM (since the common pool is shared application-wide). And for
any pipeline with shared mutable state or non-associative reduction logic, where parallel execution
introduces race conditions or incorrect results.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Lazy: intermediate ops build a pipeline; nothing runs until a terminal op (collect/reduce/forEach/count).
- Streams are single-use — re-stream the source if you need to process again.
- groupingBy/partitioningBy replace manual Map<K,List<V>> building.
- parallelStream(): only for large, CPU-bound, stateless, associative workloads — uses the shared common ForkJoinPool.
- Optional: use map/orElse/orElseThrow, not isPresent()+get().`,

  flashcards: [
    { front: 'When does a stream pipeline actually execute?', back: 'Only when a terminal operation (collect, reduce, forEach, count, etc.) is called — intermediate ops are lazy.' },
    { front: 'Can you reuse a Stream after a terminal op runs?', back: 'No — it throws IllegalStateException. Create a new stream from the source instead.' },
    { front: 'What pool backs parallelStream() by default?', back: 'The shared common ForkJoinPool — which is why blocking I/O inside a parallel stream can starve unrelated parallel work.' },
  ],

  quiz: [
    {
      question: 'What happens if you call a terminal operation twice on the same Stream object?',
      options: ['It processes the data twice, correctly', 'It throws IllegalStateException', 'It returns cached results', 'It silently returns an empty stream'],
      correctIndex: 1,
      explanation: 'Streams are single-use; a second terminal operation on an already-consumed stream throws IllegalStateException.',
    },
  ],

  revisionSummary: `Streams are lazy and single-use; nothing executes until a terminal operation.
groupingBy/partitioningBy replace manual aggregation loops. parallelStream() only helps large CPU-bound,
stateless workloads — it shares the common ForkJoinPool, so misuse can affect unrelated code.`,

  relatedTopics: ['collections-framework', 'generics', 'java-fundamentals'],

  externalResources: [
    {
      title: 'Java Stream API Documentation',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html',
      source: 'Oracle',
      description: 'Official Javadoc covering every intermediate/terminal operation and laziness guarantees.',
    },
  ],
};
