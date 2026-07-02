import type { Topic } from '@/types/content';

export const multithreadingAndConcurrency: Topic = {
  slug: 'multithreading-and-concurrency',
  title: 'Multithreading & Concurrency',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'advanced',
  estimatedReadMinutes: 28,
  tags: ['java', 'threads', 'concurrency', 'executors', 'locks', 'jmm'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber', 'Flipkart', 'Razorpay', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Multithreading lets a single JVM process run multiple threads concurrently, sharing the same
heap but each with its own stack. For an SDE-2 backend engineer, this is one of the highest-leverage
topics: it shows up in system design (throughput, latency), in production incidents (race conditions,
deadlocks, thread-pool exhaustion), and directly in machine-coding rounds (producer-consumer, rate
limiters, connection pools).

If you've ever taken a slow sequential batch job and parallelized it with an \`ExecutorService\` to cut
runtime by 60-70%, you've already used the core idea this topic covers — turning independent units of
work into concurrently-scheduled tasks without corrupting shared state.`,

  theory: `**Thread vs Process**: A process has its own memory space; threads within a process share heap
memory but have independent stacks, program counters, and register sets. Context-switching between
threads is cheaper than between processes because there's no address-space switch.

**Java Memory Model (JMM)**: Defines when writes by one thread become visible to another. Without
synchronization, the compiler/JIT/CPU are free to reorder instructions and cache values in registers —
a thread might never see another thread's write. \`volatile\`, \`synchronized\`, and classes in
\`java.util.concurrent.atomic\` establish **happens-before** relationships that guarantee visibility.

**Core building blocks**:
- \`synchronized\` (intrinsic lock / monitor) — mutual exclusion + visibility, but coarse-grained and can't be interrupted or timed out.
- \`ReentrantLock\` — same mutual exclusion, but supports \`tryLock()\`, timeouts, interruptible acquisition, and fairness policies.
- \`ReadWriteLock\` — multiple concurrent readers, exclusive writer; good for read-heavy caches.
- \`volatile\` — guarantees visibility and ordering for a single variable, but **not** atomicity of compound operations (e.g. \`count++\` is read-modify-write, not atomic).
- \`java.util.concurrent.atomic.*\` (AtomicInteger, AtomicReference, LongAdder) — lock-free atomicity via CAS (compare-and-swap).
- \`ExecutorService\` / thread pools — decouple task submission from thread lifecycle management; avoids the cost of creating a thread per task.
- \`CompletableFuture\` — composable async pipelines (\`thenApply\`, \`thenCompose\`, \`allOf\`) without manually managing threads.
- \`ConcurrentHashMap\`, \`CopyOnWriteArrayList\`, \`BlockingQueue\` — thread-safe collections tuned for specific access patterns.

**Common failure modes**: race conditions (unsynchronized shared mutable state), deadlocks (circular
lock-wait, classic dining-philosophers), livelocks (threads keep reacting to each other without
progress), starvation (a thread never gets CPU/lock time because others are prioritized), and thread-pool
exhaustion (unbounded queue + slow consumers → OOM, or bounded queue + \`AbortPolicy\` → dropped work).`,

  diagram: `flowchart TB
    subgraph Producer_Side["Producer Threads"]
        P1[Thread 1]
        P2[Thread 2]
        P3[Thread N]
    end
    Q[("BlockingQueue\\n(bounded)")]
    subgraph Executor["ExecutorService — fixed thread pool"]
        W1[Worker Thread 1]
        W2[Worker Thread 2]
        W3[Worker Thread M]
    end
    DB[("Shared Resource\\n(DB / Cache / API)")]

    P1 --> Q
    P2 --> Q
    P3 --> Q
    Q --> W1
    Q --> W2
    Q --> W3
    W1 --> DB
    W2 --> DB
    W3 --> DB`,

  examples: [
    {
      title: 'Race condition vs fix with AtomicInteger',
      language: 'java',
      code: `// BROKEN: count++ is not atomic (read, increment, write = 3 steps)
class Counter {
    private int count = 0;
    public void increment() { count++; }   // lost updates under concurrency
    public int get() { return count; }
}

// FIXED: lock-free CAS-based atomicity
class SafeCounter {
    private final AtomicInteger count = new AtomicInteger(0);
    public void increment() { count.incrementAndGet(); }
    public int get() { return count.get(); }
}`,
      explanation:
        'With 10 threads each incrementing 100,000 times, Counter reliably ends below 1,000,000; SafeCounter never does — CAS retries on contention instead of losing updates.',
    },
    {
      title: 'Parallelizing an update job with ExecutorService (pattern behind a real 65% runtime cut)',
      language: 'java',
      code: `ExecutorService pool = Executors.newFixedThreadPool(
        Runtime.getRuntime().availableProcessors() * 2 // I/O-bound: oversubscribe
);

List<CompletableFuture<Void>> futures = holdingIds.stream()
        .map(id -> CompletableFuture.runAsync(
                () -> portfolioService.updateHoldingAndPortfolio(id),
                pool))
        .toList();

CompletableFuture.allOf(futures.toArray(new CompletableFuture[0])).join();
pool.shutdown();`,
      explanation:
        'This mirrors a real optimization: a sequential UpdateHoldingsAndPortfolio job re-implemented with a bounded thread pool and CompletableFuture fan-out/fan-in, cutting update time by ~65%. Thread count is sized for an I/O-bound workload (waiting on DB/cache), not CPU-bound.',
    },
    {
      title: 'Deadlock and the fix (consistent lock ordering)',
      language: 'java',
      code: `// DEADLOCK RISK: two threads lock in opposite order
void transfer(Account from, Account to, int amt) {
    synchronized (from) {
        synchronized (to) {
            from.debit(amt);
            to.credit(amt);
        }
    }
}
// Thread A: transfer(x, y, ..) locks x then y
// Thread B: transfer(y, x, ..) locks y then x  -> circular wait -> deadlock

// FIX: always acquire locks in a fixed, global order (e.g. by account ID)
void transferSafe(Account a1, Account a2, int amt) {
    Account first  = a1.getId() < a2.getId() ? a1 : a2;
    Account second = a1.getId() < a2.getId() ? a2 : a1;
    synchronized (first) {
        synchronized (second) {
            a1.debit(amt);
            a2.credit(amt);
        }
    }
}`,
    },
  ],

  productionExample: `**Real scenario**: A nightly portfolio-update job (\`UpdateHoldingsAndPortfolio\`) recalculated
holdings for every active investor sequentially — O(n) DB round-trips on a single thread, taking too long
and pushing into business hours. Fix: partition investor IDs into batches, submit each batch to a fixed
thread pool sized ~2x core count (workload is I/O-bound — waiting on DB and downstream APIs, not CPU), and
join with \`CompletableFuture.allOf\`. Runtime dropped ~65%. The subtlety that mattered: bounding the pool
and the queue so a slow downstream dependency degraded throughput gracefully instead of spawning unbounded
threads and taking down the DB connection pool.`,

  commonMistakes: [
    'Using `synchronized` on `this` for unrelated critical sections, causing false contention between threads that don\'t actually share state.',
    'Assuming `volatile` makes compound operations (`count++`, `if (x == null) x = new Foo()`) atomic — it only guarantees visibility, not atomicity.',
    'Unbounded thread pools (`Executors.newCachedThreadPool()`) in production under bursty load — can exhaust memory/OS threads.',
    'Not shutting down `ExecutorService` — leaked non-daemon threads keep the JVM alive.',
    'Catching `InterruptedException` and swallowing it instead of restoring the interrupt status (`Thread.currentThread().interrupt()`).',
    'Iterating a `HashMap` from multiple threads without synchronization — can infinite-loop on rehash (pre-Java 8) or silently lose entries.',
    'Holding a lock while calling out to an external service (DB, HTTP) — turns a fast in-memory critical section into a slow one, amplifying contention.',
  ],

  bestPractices: [
    'Prefer high-level `java.util.concurrent` utilities (ExecutorService, CompletableFuture, ConcurrentHashMap) over hand-rolled `synchronized`/`wait`/`notify`.',
    'Size thread pools based on workload type: CPU-bound ≈ N_cores; I/O-bound ≈ N_cores × (1 + wait time / compute time).',
    'Always give thread pools bounded queues + an explicit rejection policy (e.g. `CallerRunsPolicy` for backpressure) rather than unbounded queues.',
    'Name your threads (`ThreadFactory` with a naming scheme) — makes thread dumps and profiler output debuggable in production.',
    'Keep critical sections minimal — do expensive/blocking work outside the lock wherever possible.',
    'Prefer immutability for shared data; immutable objects are inherently thread-safe with zero synchronization cost.',
  ],

  tradeoffs: [
    '`synchronized` vs `ReentrantLock`: synchronized is simpler and JIT-optimized (biased/lightweight locking) but can\'t timeout or be interrupted; ReentrantLock is more flexible but easier to misuse (forgetting `unlock()` in a `finally`).',
    'Lock-based vs lock-free (CAS/Atomic): lock-free avoids context-switch/deadlock risk but can suffer livelock under very high contention and is harder to reason about for compound invariants.',
    'Thread pool size: too small underutilizes I/O-bound workloads; too large causes context-switch overhead and resource (DB connection) exhaustion downstream.',
    'CompletableFuture vs plain Future: CompletableFuture composes and avoids blocking `.get()`, but chained callbacks can obscure stack traces and make debugging harder.',
  ],

  debugging: `Use \`jstack <pid>\` or \`jcmd <pid> Thread.print\` to capture a thread dump when suspecting a
deadlock — the JVM explicitly reports "Found one Java-level deadlock" with the two lock cycles. For
subtler issues (thread pool starvation, lock contention), use async-profiler or JFR (Java Flight Recorder)
to see time-in-state per thread (RUNNABLE vs BLOCKED vs WAITING). A thread stuck in BLOCKED against a
monitor almost always points at the exact lock and holder thread in the dump.`,

  optimization: `Reduce lock scope and lock granularity (split one coarse lock into several fine-grained
locks, or use \`ConcurrentHashMap\`'s segment-level locking instead of a global lock around a HashMap).
Prefer read-write locks or \`ConcurrentHashMap\` for read-heavy shared caches. Use \`LongAdder\` instead of
\`AtomicLong\` for high-contention counters — it reduces CAS contention by striping the counter across
cells. Batch small independent tasks to amortize thread-scheduling overhead instead of submitting one
tiny task per unit of work.`,

  security: `Thread-safety bugs can become security bugs: a race condition in an auth-check-then-act
sequence (TOCTOU — time-of-check to time-of-use) can let a second thread act on stale/invalid state.
Ensure check-then-act sequences on security-sensitive state (permissions, balances) are atomic (single
synchronized block or CAS loop), not two separate operations.`,

  scalability: `Multithreading gives you vertical concurrency (more work per instance), but real
horizontal scale still needs stateless services + externalized shared state (Redis, DB) so multiple JVM
instances don't need to coordinate in-process locks across machines — that requires distributed locks
(e.g. Redis-based) instead, which is a different (and slower) primitive than synchronized.`,

  interviewQuestions: [
    {
      question:
        'Walk me through how you parallelized a batch job in production. What did you consider when sizing the thread pool?',
      answer: `Frame it around a real optimization: a sequential per-investor update job was rewritten to
submit independent per-investor (or per-batch) units of work to a fixed \`ExecutorService\`, joined via
\`CompletableFuture.allOf\`. Since the workload was I/O-bound (DB reads/writes, not CPU computation), the
pool was sized above the core count — I/O-bound work spends most of its time waiting, so more threads than
cores keeps the CPU busy while others block. The result was roughly a 65% reduction in job runtime. Key
considerations: bounding the pool/queue so a slow DB doesn't cause unbounded thread growth, and making sure
per-unit work was actually independent (no shared mutable state across investor updates) so no extra
locking was needed.`,
      followUps: [
        'How would you size the pool differently if the job were CPU-bound (e.g. computing XIRR for each portfolio) instead of I/O-bound?',
        'What happens if one investor\'s update throws an exception — does it fail the whole batch?',
        'How would you make this job resumable/idempotent if the process crashed halfway through?',
      ],
      crossQuestions: [
        'If you doubled the thread pool size, would the job necessarily get faster? Why or why not?',
        'How does connection-pool size on the DB side interact with your thread-pool size?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'Razorpay', 'PhonePe'],
      difficulty: 'medium',
    },
    {
      question: 'What is the Java Memory Model and why does `volatile` alone not make `count++` thread-safe?',
      answer: `The JMM defines the rules for when a write in one thread is guaranteed visible to a read
in another thread — without those rules, compilers/CPUs are free to reorder and cache. \`volatile\` gives
you a happens-before edge for reads/writes of that single variable (no caching in registers, no
reordering across it), but \`count++\` is three operations — read, increment, write — and another thread
can interleave between them. Two threads can both read the same value, increment locally, and write back,
losing one increment. You need atomicity (synchronized, AtomicInteger/CAS) in addition to visibility.`,
      followUps: [
        'Give an example where `volatile` alone IS sufficient (no atomicity needed).',
        'How does `AtomicInteger` achieve atomicity without taking a lock?',
      ],
      companyTags: ['Google', 'Microsoft', 'Uber'],
      difficulty: 'medium',
    },
    {
      question: 'How do you detect and prevent deadlocks in a Java service?',
      answer: `Detection in production: take a thread dump (\`jstack\`/\`jcmd Thread.print\`) — the JVM
detects and reports Java-level deadlocks explicitly with the cyclic lock chain. Prevention: always acquire
multiple locks in a fixed global order (e.g. sort by resource ID before locking, as in a funds-transfer
between two accounts), use \`tryLock(timeout)\` with \`ReentrantLock\` to fail fast instead of blocking
forever, and keep lock scope/hold-time minimal so contention windows are short even if ordering is
occasionally violated under a bug.`,
      followUps: [
        'What\'s the difference between a deadlock and a livelock?',
        'How would `tryLock` with a timeout change the failure mode compared to `synchronized`?',
      ],
      companyTags: ['Amazon', 'Google', 'CRED'],
      difficulty: 'hard',
    },
    {
      question:
        'Design a bounded producer-consumer pipeline for ingesting events (e.g. Kafka messages) with backpressure.',
      answer: `Use a bounded \`BlockingQueue\` (e.g. \`ArrayBlockingQueue\`) between producer thread(s)
pulling from Kafka and a fixed worker pool consuming from the queue. Boundedness is the backpressure
mechanism: if consumers fall behind, \`queue.put()\` blocks the producer (or you pause Kafka consumption)
instead of buffering unbounded memory. Pair with a dead-letter path for poison messages and a
rejection/backoff policy on the executor if the queue is also full at submission time.`,
      followUps: [
        'How does this map to Kafka\'s own consumer-group partition assignment vs an in-process thread pool?',
        'What happens to in-flight messages if the process crashes — how do you avoid losing or double-processing them?',
      ],
      companyTags: ['Uber', 'Flipkart', 'Razorpay'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- **Atomicity**: synchronized, ReentrantLock, Atomic* (CAS), LongAdder
- **Visibility**: volatile, synchronized, final fields (safe publication)
- **Ordering**: happens-before via JMM (synchronized, volatile, thread start/join)
- **Thread pools**: fixed (steady load), cached (bursty, unbounded — risky), scheduled (periodic), work-stealing/ForkJoin (recursive divide-and-conquer)
- **Sizing**: CPU-bound ≈ N_cores; I/O-bound ≈ N_cores × (1 + wait/compute)
- **Collections**: ConcurrentHashMap (segmented locking), CopyOnWriteArrayList (read-heavy, rare writes), BlockingQueue (producer-consumer)
- **Debugging**: jstack / jcmd Thread.print for deadlocks; JFR/async-profiler for contention`,

  flashcards: [
    { front: 'Is `count++` atomic in Java?', back: 'No — it is read, increment, write (3 steps). Needs synchronized/Atomic* for thread safety.' },
    { front: 'What does `volatile` guarantee?', back: 'Visibility and ordering for that variable, NOT atomicity of compound operations.' },
    { front: 'When should a thread pool be sized larger than core count?', back: 'For I/O-bound workloads, where threads spend time waiting rather than computing.' },
    { front: 'How do you prevent deadlock from lock-ordering?', back: 'Always acquire multiple locks in a fixed, consistent global order (e.g. sort by resource ID).' },
    { front: 'ConcurrentHashMap vs synchronized HashMap?', back: 'ConcurrentHashMap uses fine-grained/segmented locking (and CAS in modern versions) for much higher throughput under contention.' },
    { front: 'Tool to diagnose a suspected deadlock in production?', back: 'jstack <pid> or jcmd <pid> Thread.print — JVM reports the cyclic lock chain explicitly.' },
  ],

  quiz: [
    {
      question: 'Which statement about `volatile` is correct?',
      options: [
        'It makes compound operations like count++ atomic',
        'It guarantees visibility of writes across threads but not atomicity of read-modify-write',
        'It is equivalent to synchronized in all cases',
        'It only works on primitive types, never on references',
      ],
      correctIndex: 1,
      explanation: 'volatile establishes a happens-before relationship for that variable\'s reads/writes, but does not make multi-step operations atomic.',
    },
    {
      question: 'For an I/O-bound job (waiting on DB calls), how should thread pool size typically compare to CPU core count?',
      options: [
        'Always exactly equal to core count',
        'Always smaller than core count',
        'Larger than core count, since threads spend time blocked/waiting',
        'Thread pool size is irrelevant for I/O-bound work',
      ],
      correctIndex: 2,
      explanation: 'I/O-bound threads spend most time waiting, so oversubscribing beyond core count keeps the CPU busy while other threads block on I/O.',
    },
    {
      question: 'What is the standard way to prevent deadlock when a thread needs to lock two shared resources?',
      options: [
        'Use volatile on both resources',
        'Always acquire locks in a fixed, consistent global order',
        'Increase the thread pool size',
        'Use CopyOnWriteArrayList instead of locks',
      ],
      correctIndex: 1,
      explanation: 'Consistent lock ordering across all code paths eliminates the circular-wait condition required for deadlock.',
    },
  ],

  revisionSummary: `Thread safety = atomicity + visibility + ordering. volatile only covers visibility/ordering
for one variable. Use ExecutorService/CompletableFuture over raw threads. Size pools by workload type
(CPU vs I/O bound). Prevent deadlock with consistent lock ordering. Diagnose with jstack/JFR.`,

  relatedTopics: ['redis-caching', 'kafka-deep-dive', 'jvm-internals'],

  externalResources: [
    {
      title: 'Java Concurrency Tutorial',
      url: 'https://docs.oracle.com/javase/tutorial/essential/concurrency/',
      source: 'Oracle',
      description: 'Official walkthrough of threads, synchronization, and the java.util.concurrent package.',
    },
    {
      title: 'java.util.concurrent Package Summary',
      url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html',
      source: 'Oracle',
      description: 'Javadoc index for ExecutorService, CompletableFuture, and every concurrent collection.',
    },
  ],
};
