import type { Topic } from '@/types/content';

export const jvmInternals: Topic = {
  slug: 'jvm-internals',
  title: 'JVM Internals',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['java', 'jvm', 'classloading', 'memory', 'jit'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `Understanding what actually happens between "javac" and a running process is what separates
engineers who can only write Java from engineers who can diagnose a production JVM that's slow, leaking
memory, or crashing. This is one of the highest-signal advanced topics at SDE-2/senior interviews because
it can't be memorized from a tutorial — it requires having actually looked at a heap dump or GC log.`,

  theory: `**Class loading**: Bootstrap → Extension/Platform → Application (System) class loaders, each
delegating to its parent first (parent-first delegation) before trying to load a class itself — this is why
you can't accidentally shadow \`java.lang.String\` with your own class of the same name. Classes are loaded
lazily, on first active use.

**Runtime memory areas**:
- **Heap** — all objects and arrays; divided into Young Generation (Eden + two Survivor spaces) and Old
  Generation. Shared across all threads.
- **Stack** — one per thread; holds stack frames (local variables, partial results, method call/return info). A
  frame is pushed on method invocation and popped on return.
- **Metaspace** (replaced PermGen since Java 8) — class metadata, stored in native (off-heap) memory, growing
  dynamically instead of a fixed PermGen size.
- **PC Register** — per-thread, tracks the currently executing instruction.

**JIT compilation**: The JVM starts by interpreting bytecode, profiles which methods run hottest, then
compiles those to native machine code via the JIT compiler (C1 for fast startup, C2 for aggressive
optimization of long-running hot code — "tiered compilation" uses both). This is why Java programs often
get *faster* the longer they run ("warm-up").

**Class file structure & bytecode**: Every \`.class\` file is bytecode — a portable instruction set the
JVM interprets or JIT-compiles, which is what makes "write once, run anywhere" possible: the JVM
implementation, not the bytecode, is platform-specific.`,

  diagram: `flowchart TB
    subgraph ClassLoading["Class Loading"]
        Boot["Bootstrap ClassLoader"] --> Ext["Platform ClassLoader"]
        Ext --> App["Application ClassLoader"]
    end
    subgraph Runtime["JVM Runtime Data Areas"]
        Heap["Heap\\n(Young Gen + Old Gen)\\nshared"]
        Stacks["Thread Stacks\\n(per-thread)"]
        Meta["Metaspace\\n(class metadata, off-heap)"]
        PC["PC Registers\\n(per-thread)"]
    end
    App --> Heap
    App --> Meta`,

  examples: [
    {
      title: 'Inspecting JIT compilation and GC behavior via flags',
      language: 'bash',
      code: `# See which methods get JIT-compiled and when
java -XX:+PrintCompilation -jar app.jar

# See GC pause details
java -Xlog:gc*:file=gc.log:time,uptime,level,tags -jar app.jar

# Take a heap dump for offline analysis (Eclipse MAT, VisualVM)
jcmd <pid> GC.heap_dump /tmp/heap.hprof

# Live thread dump (deadlock detection, thread state analysis)
jcmd <pid> Thread.print`,
    },
  ],

  productionExample: `A service exhibiting periodic latency spikes was traced (via GC logs) to full GC
pauses caused by objects being promoted to Old Gen faster than expected — large per-request allocations
were surviving multiple young-gen collections because request-scoped caches held references longer than
intended. Fixing the cache's lifecycle (explicitly clearing per-request state) reduced promotion rate and
eliminated the pause spikes — a good example of why understanding generational GC mechanics (not just
"turn on G1GC") is what actually fixes these issues.`,

  commonMistakes: [
    'Treating "increase heap size" as the default fix for OOM errors without first understanding what\'s actually being retained (heap dump analysis).',
    'Not distinguishing between a memory leak (unintentional retention, e.g. static collection growing unbounded) and simply needing more heap for legitimate working-set size.',
    'Ignoring GC logs until a production incident — GC behavior should be monitored continuously, not just when things break.',
    'Assuming class loading is eager — surprises when a class with a static initializer side effect doesn\'t run until first actually referenced.',
  ],

  bestPractices: [
    'Enable GC logging in production by default (low overhead, essential for diagnosing pause/throughput issues after the fact).',
    'Use a heap dump + analyzer (Eclipse MAT, VisualVM) to find actual retention paths before guessing at fixes.',
    'Choose a GC algorithm based on your latency/throughput priorities: G1GC (balanced default), ZGC/Shenandoah (very low pause times for large heaps), Parallel GC (throughput-focused, batch jobs).',
    'Watch promotion rate and Old Gen occupancy over time as leading indicators of memory pressure before a full GC crisis.',
  ],

  debugging: `Thread dumps (\`jstack\`/\`jcmd Thread.print\`) for hangs/deadlocks; heap dumps + MAT/VisualVM
for memory issues (look at the dominator tree to find what's retaining the most memory and why); GC logs
for pause/throughput problems; async-profiler or JFR (Java Flight Recorder) for CPU/allocation profiling with
minimal production overhead.`,

  optimization: `Right-size Young Gen relative to allocation rate (frequent short-lived objects benefit
from a larger Eden space to reduce minor GC frequency). Reduce unnecessary object allocation in hot paths
(e.g. avoid autoboxing in tight loops, reuse buffers). Use tiered compilation defaults unless profiling shows
a specific reason to change them.`,

  security: `Custom class loaders and deserialization are common attack surfaces — untrusted
deserialization (e.g. Java's native serialization on an exposed endpoint) can lead to remote code execution
via gadget chains. Prefer safe serialization formats (JSON via a vetted library) over native Java
serialization for anything crossing a trust boundary.`,

  interviewQuestions: [
    {
      question: 'Walk me through what happens in the JVM memory model when a large batch job causes an OutOfMemoryError.',
      answer: `Start with distinguishing a true leak (something unintentionally retaining references — a
growing static collection, a listener never unregistered, a cache without eviction) from legitimately
needing more heap. The diagnostic path: take a heap dump (jcmd GC.heap_dump), open it in a heap analyzer,
and look at the dominator tree / retained size to identify what object graph is consuming the most memory
and via what reference path it's still reachable (GC roots). Only after identifying the actual retention
cause would you consider heap sizing changes — bumping -Xmx without this analysis just delays the same
crash.`,
      followUps: [
        'What\'s the difference between a memory leak and a memory footprint problem?',
        'How would GC logs help you before you even get to taking a heap dump?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
    {
      question: 'Why does a long-running Java service often get faster after it\'s been running for a while?',
      answer: `The JVM starts by interpreting bytecode. As it profiles execution, it identifies "hot"
methods (frequently executed) and JIT-compiles them to optimized native machine code — using C1 for quick
compilation and C2 for aggressive optimization of the hottest code (tiered compilation). This warm-up period
means throughput and latency typically improve over the first minutes of execution, which is also why
short-lived CLI tools don't benefit much from the JIT and why benchmarking Java code requires a warm-up
phase to get meaningful numbers.`,
      companyTags: ['Google', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Class loaders: Bootstrap → Platform → Application, parent-first delegation, lazy loading.
- Heap: Young Gen (Eden + Survivor) + Old Gen. Metaspace: off-heap class metadata (post Java 8).
- JIT: interpret first, profile, then C1 (fast)/C2 (aggressive) compile hot methods — "warm-up" effect.
- Diagnose hangs: jstack/jcmd Thread.print. Diagnose memory: heap dump + MAT/VisualVM dominator tree.
- Diagnose pauses/throughput: GC logs. Diagnose CPU/allocations: async-profiler or JFR.`,

  flashcards: [
    { front: 'What replaced PermGen in Java 8+?', back: 'Metaspace — off-heap, dynamically growing class metadata storage.' },
    { front: 'What is tiered compilation?', back: 'Using C1 (fast, less optimized) for quick warm-up and C2 (slower, more optimized) for long-running hot methods.' },
    { front: 'First step when diagnosing an OOM in production?', back: 'Take a heap dump and analyze the dominator tree to find what\'s actually retaining memory and why, before changing heap size.' },
  ],

  quiz: [
    {
      question: 'Which JVM memory area is shared across all threads?',
      options: ['Stack', 'PC Register', 'Heap', 'None — all are per-thread'],
      correctIndex: 2,
      explanation: 'The heap holds all objects/arrays and is shared across threads; stacks and PC registers are per-thread.',
    },
  ],

  revisionSummary: `Class loading is lazy and parent-first delegated. Heap = Young + Old Gen; Metaspace
holds class metadata off-heap. JIT warms up hot methods via tiered compilation. Diagnose memory via heap
dumps + dominator tree analysis, not by guessing at -Xmx.`,

  relatedTopics: ['garbage-collection', 'multithreading-and-concurrency', 'performance-optimization'],

  externalResources: [
    {
      title: 'The Java Virtual Machine Specification',
      url: 'https://docs.oracle.com/javase/specs/jvms/se21/html/index.html',
      source: 'Oracle',
      description: 'Authoritative reference for class loading, bytecode, and runtime data areas.',
    },
    {
      title: 'JVM Tool Interface & Diagnostics',
      url: 'https://docs.oracle.com/en/java/javase/21/troubleshoot/',
      source: 'Oracle',
      description: 'Official troubleshooting guide covering thread dumps, heap dumps, and JFR.',
    },
  ],
};
