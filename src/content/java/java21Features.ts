import type { Topic } from '@/types/content';

export const java21Features: Topic = {
  slug: 'java-21-features',
  title: 'Java 21 Features',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['java', 'java21', 'virtual-threads', 'records', 'pattern-matching'],
  companies: ['Amazon', 'Google', 'Uber'],
  frequentlyAsked: true,

  overview: `Java 21 (LTS) is the version most SDE-2 interviews at modern product companies now assume
familiarity with, mainly because of **virtual threads** (Project Loom) — a genuine paradigm shift for
writing high-throughput I/O-bound services without the complexity of reactive/async programming. Records,
pattern matching, and sealed classes round out a much more expressive, less boilerplate-heavy language than
the Java 8 most engineers learned on.`,

  theory: `**Virtual Threads (JEP 444)**: Lightweight threads managed by the JVM instead of the OS. You can
create millions of them (vs thousands of OS threads) because they're cheap to create and blocking a virtual
thread doesn't block an OS thread — the JVM "unmounts" it from its carrier OS thread while blocked (e.g. on
I/O) and mounts a different virtual thread instead. This lets you write simple, blocking, sequential-looking
code (e.g. one thread per request) and get the throughput benefits previously only available via
reactive/async frameworks (WebFlux, Netty) — without their cognitive overhead.

**Records (JEP 395, finalized Java 16)**: Compact syntax for immutable data carriers — \`record Point(int
x, int y) {}\` auto-generates constructor, accessors, equals/hashCode/toString. Eliminates boilerplate for
DTOs and value objects.

**Pattern Matching for switch (JEP 441)**: \`switch\` can now match on type and destructure records
directly, replacing verbose instanceof-chains with declarative, exhaustive-checked branches.

**Sealed Classes (JEP 409)**: Restrict which classes can extend/implement a type (\`sealed interface
Shape permits Circle, Square {}\`), enabling the compiler to verify switch-based pattern matching is
exhaustive — closing the gap with proper algebraic data types/sum types from functional languages.

**Structured Concurrency (JEP 453, preview)**: Treats a group of related concurrent subtasks (e.g. parallel
calls to two downstream services) as a single unit — if one fails, the others are automatically cancelled,
and error handling/cancellation propagate correctly across the whole group instead of leaking orphaned
threads.`,

  diagram: `flowchart TB
    subgraph Traditional["Platform Threads (pre-Loom)"]
        PT1["OS Thread 1"] --> B1["Blocked on I/O\\n(thread parked, resource held)"]
        PT2["OS Thread 2"] --> B2["Blocked on I/O"]
    end
    subgraph Loom["Virtual Threads (Java 21)"]
        VT1["Virtual Thread 1"] -.unmount while blocked.-> Carrier["Carrier OS Thread\\n(shared pool)"]
        VT2["Virtual Thread 2"] -.mounts when ready.-> Carrier
        VT3["Virtual Thread 3\\n(thousands more)"] -.-> Carrier
    end`,

  examples: [
    {
      title: 'Virtual threads: one-thread-per-request at massive scale',
      language: 'java',
      code: `try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (Order order : orders) { // could be 100,000 orders
        executor.submit(() -> {
            // Blocking calls are fine — the virtual thread unmounts while waiting,
            // freeing the carrier OS thread for other virtual threads.
            var inventory = inventoryClient.check(order.sku());   // blocking HTTP call
            var payment = paymentClient.charge(order.amount());   // blocking HTTP call
            fulfillmentService.process(order, inventory, payment);
        });
    }
} // executor.close() waits for all virtual threads to complete`,
      explanation:
        'This achieves similar throughput to a reactive/async pipeline, but reads like simple sequential blocking code — no callback chains, no reactive operators.',
    },
    {
      title: 'Records + pattern matching for switch',
      language: 'java',
      code: `sealed interface Shape permits Circle, Rectangle {}
record Circle(double radius) implements Shape {}
record Rectangle(double width, double height) implements Shape {}

double area(Shape shape) {
    return switch (shape) {
        case Circle c -> Math.PI * c.radius() * c.radius();
        case Rectangle r -> r.width() * r.height();
        // no default needed — compiler verifies exhaustiveness over the sealed hierarchy
    };
}`,
    },
  ],

  productionExample: `Virtual threads are most valuable for I/O-heavy services making many downstream calls
per request (exactly the shape of a typical microservice calling other microservices, a DB, and a cache).
Migrating a thread-pool-bound service to virtual threads can remove the need to carefully tune pool sizes
for I/O-bound workloads — the JVM handles scaling automatically since virtual threads are cheap. The
caveat: virtual threads don't help CPU-bound work, and pinning (a virtual thread stuck to its carrier during
a \`synchronized\` block or native call) can reintroduce blocking — a common migration gotcha.`,

  commonMistakes: [
    'Assuming virtual threads make CPU-bound code faster — they only help when threads spend time blocked on I/O.',
    'Using `synchronized` blocks around blocking operations on virtual threads — causes "pinning," where the virtual thread can\'t unmount from its carrier, defeating the purpose.',
    'Pooling virtual threads like platform threads (e.g. a fixed-size virtual thread pool) — they\'re meant to be created per-task, not reused.',
    'Forgetting that records are shallowly immutable — a record holding a mutable List field can still have that list\'s contents changed.',
  ],

  bestPractices: [
    'Use `Executors.newVirtualThreadPerTaskExecutor()` for I/O-bound, high-concurrency workloads instead of manually-sized fixed thread pools.',
    'Replace `synchronized` with `ReentrantLock` in code paths that also run on virtual threads, to avoid carrier-pinning.',
    'Use records for DTOs/value objects instead of hand-written POJOs with boilerplate getters/equals/hashCode.',
    'Model closed sets of alternatives with sealed interfaces + pattern-matching switch instead of enums-with-behavior or instanceof chains.',
  ],

  tradeoffs: [
    'Virtual threads (simple blocking code, JVM-managed scaling) vs reactive/async (steeper learning curve, but no pinning concerns and mature ecosystem/tooling).',
    'Records (concise, immutable, great for DTOs) vs classes (needed when you require mutable state or complex inheritance).',
  ],

  interviewQuestions: [
    {
      question: 'What problem do virtual threads solve, and what do they NOT solve?',
      answer: `They solve the cost of blocking I/O at scale: previously, one blocked platform thread = one
tied-up OS thread, capping how many concurrent in-flight requests a service could handle economically.
Virtual threads let you write simple blocking code while the JVM multiplexes many virtual threads onto a
small pool of carrier OS threads, unmounting a virtual thread whenever it blocks on I/O. They do NOT make
CPU-bound work faster — CPU-bound tasks still need actual CPU time, and virtual threads don't add
parallelism there over well-sized platform thread pools.`,
      followUps: [
        'What is thread pinning, and what commonly causes it?',
        'Would you migrate a CPU-bound batch job to virtual threads? Why or why not?',
      ],
      companyTags: ['Amazon', 'Uber', 'Google'],
      difficulty: 'medium',
    },
    {
      question: 'How do sealed classes improve pattern matching compared to a plain interface?',
      answer: `A sealed interface declares the complete, closed set of permitted implementations. This lets
the compiler verify a pattern-matching switch over that type is exhaustive (no default branch needed, and
compile error if a new permitted subtype is added without updating the switch) — catching a whole class of
"forgot to handle the new case" bugs at compile time instead of runtime.`,
      companyTags: ['Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Virtual threads: cheap, JVM-managed, great for I/O-bound concurrency; use newVirtualThreadPerTaskExecutor().
- Pinning risk: avoid synchronized around blocking calls on virtual threads; use ReentrantLock instead.
- Records: immutable data carriers, auto-generated equals/hashCode/toString/accessors.
- Sealed classes + pattern-matching switch: compiler-verified exhaustiveness over closed type hierarchies.
- Structured concurrency (preview): treats related subtasks as one unit for cancellation/error propagation.`,

  flashcards: [
    { front: 'What are virtual threads good for?', back: 'High-concurrency I/O-bound workloads — cheap to create, JVM multiplexes them onto few carrier OS threads.' },
    { front: 'What causes virtual thread pinning?', back: 'synchronized blocks (or native calls) around blocking operations prevent the virtual thread from unmounting its carrier.' },
    { front: 'What do records auto-generate?', back: 'Constructor, accessors, equals(), hashCode(), and toString() for immutable data carriers.' },
  ],

  quiz: [
    {
      question: 'Virtual threads primarily improve performance for which type of workload?',
      options: ['CPU-bound computation', 'I/O-bound workloads with many blocking calls', 'Single-threaded scripts', 'GPU-accelerated tasks'],
      correctIndex: 1,
      explanation: 'Virtual threads unmount from their carrier while blocked on I/O, letting the JVM serve many more concurrent I/O-bound tasks than platform threads would allow.',
    },
  ],

  revisionSummary: `Virtual threads (Loom) enable simple blocking code at massive I/O-bound concurrency —
avoid synchronized around blocking calls to prevent pinning. Records cut DTO boilerplate. Sealed classes +
pattern-matching switch give compiler-checked exhaustiveness.`,

  relatedTopics: ['multithreading-and-concurrency', 'jvm-internals'],

  externalResources: [
    {
      title: 'JEP 444: Virtual Threads',
      url: 'https://openjdk.org/jeps/444',
      source: 'OpenJDK',
      description: 'The official JEP with the full design rationale behind Project Loom.',
    },
    {
      title: 'Java 21 Release Notes',
      url: 'https://docs.oracle.com/en/java/javase/21/',
      source: 'Oracle',
      description: 'Official Java 21 documentation hub covering records, pattern matching, and more.',
    },
  ],
};
