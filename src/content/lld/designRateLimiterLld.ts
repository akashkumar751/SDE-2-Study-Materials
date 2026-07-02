import type { Topic } from '@/types/content';

export const designRateLimiterLld: Topic = {
  slug: 'design-rate-limiter-lld',
  title: 'Design: Rate Limiter (LLD)',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['lld', 'machine-coding', 'rate-limiting'],
  companies: ['Amazon', 'Uber', 'Razorpay', 'PhonePe'],
  frequentlyAsked: true,

  overview: `While [[rate-limiter]] covers rate limiting as a system design/HLD topic (distributed,
Redis-backed), this LLD version focuses on what interviewers actually want in a machine-coding round:
implement the core in-process algorithm cleanly, with clean OOP structure that supports multiple algorithms
interchangeably.`,

  theory: `**What's actually being tested**: Not whether you know the token bucket algorithm exists, but
whether you can implement it correctly and cleanly — proper encapsulation of the bucket's internal state,
thread-safety for concurrent access, and a design that lets a second algorithm (e.g. sliding window) be
swapped in without changing calling code (Strategy pattern again).

**Class structure**: A RateLimiter interface with a single method (allowRequest(clientId)), multiple
implementations (TokenBucketRateLimiter, SlidingWindowRateLimiter), and a per-client state store (a Map,
in-process for LLD purposes — the distributed/Redis version is [[rate-limiter]]'s concern, not this one's).

**Thread-safety within a single process**: Multiple threads may call allowRequest for the same client
concurrently — the bucket's token count and last-refill-timestamp must be updated atomically (via
synchronized methods, or an AtomicReference with compare-and-swap for a lock-free approach) to avoid a race
where two threads both read "1 token available" and both consume it.

**Clock injection for testability**: Hardcoding System.currentTimeMillis() inside the rate limiter makes
unit testing time-based behavior (like "does the bucket actually refill after N seconds") slow and flaky —
injecting a Clock (or a simple time-supplier interface) lets tests control time deterministically.`,

  diagram: `flowchart LR
    Client["allowRequest(clientId)"] --> Limiter["RateLimiter interface"]
    Limiter --> TB["TokenBucketRateLimiter"]
    Limiter --> SW["SlidingWindowRateLimiter"]
    TB --> State["Map&lt;ClientId, BucketState&gt;\\n(synchronized access)"]`,

  examples: [
    {
      title: 'Clean, testable, thread-safe token bucket implementation',
      language: 'java',
      code: `interface RateLimiter {
    boolean allowRequest(String clientId);
}

class TokenBucketRateLimiter implements RateLimiter {
    private final int capacity;
    private final double refillRatePerSecond;
    private final Clock clock; // injected for testability
    private final Map<String, BucketState> buckets = new ConcurrentHashMap<>();

    private static class BucketState {
        double tokens;
        long lastRefillMillis;
    }

    public synchronized boolean allowRequest(String clientId) {
        BucketState state = buckets.computeIfAbsent(clientId, id -> {
            BucketState s = new BucketState();
            s.tokens = capacity;
            s.lastRefillMillis = clock.millis();
            return s;
        });

        long now = clock.millis();
        double elapsedSeconds = (now - state.lastRefillMillis) / 1000.0;
        state.tokens = Math.min(capacity, state.tokens + elapsedSeconds * refillRatePerSecond);
        state.lastRefillMillis = now;

        if (state.tokens >= 1) {
            state.tokens -= 1;
            return true;
        }
        return false;
    }
}`,
      explanation:
        'Injecting Clock instead of calling System.currentTimeMillis() directly lets a unit test advance time deterministically (e.g. via a fake/mutable Clock) to verify refill behavior without real sleeps.',
    },
  ],

  productionExample: `This exact in-process pattern (a synchronized per-client bucket map) is appropriate
for rate limiting within a single service instance — e.g. limiting how many concurrent expensive
computations one client can trigger on that instance — whereas cross-instance/global limits need the
Redis-backed approach from [[rate-limiter]]; recognizing which one a given requirement actually calls for is
itself part of the interview signal.`,

  commonMistakes: [
    'Using a global lock across all clients instead of per-client synchronization, serializing unrelated clients\' requests unnecessarily.',
    'Hardcoding System.currentTimeMillis() directly, making time-based behavior difficult to unit test deterministically.',
    'Not making the algorithm swappable (hardcoding token bucket logic directly into calling code instead of behind a RateLimiter interface).',
    'Forgetting to bound the per-client state map\'s growth (e.g. an LRU eviction for inactive clients) in a long-running process.',
  ],

  bestPractices: [
    'Define a RateLimiter interface so algorithms are swappable without changing calling code.',
    'Synchronize at the per-client level, not globally, to avoid unnecessary contention across unrelated clients.',
    'Inject a Clock abstraction for deterministic, fast unit tests of time-based refill logic.',
    'Consider bounding/evicting stale per-client state in a long-running process to avoid unbounded memory growth.',
  ],

  tradeoffs: [
    'Per-client synchronized locking (correct, some lock contention per client) vs a fully lock-free CAS-based approach (more complex to implement correctly, less contention).',
  ],

  interviewQuestions: [
    {
      question: 'Implement a thread-safe, in-process rate limiter and explain your design choices.',
      answer: `Define a RateLimiter interface with an allowRequest(clientId) method so the specific
algorithm (token bucket, sliding window) can vary independently of calling code — a direct application of
the Strategy pattern. For the token bucket implementation, maintain a Map from clientId to that client\'s
bucket state (current tokens, last-refill timestamp), synchronizing access per-client (not globally) to
avoid unnecessary contention between unrelated clients\' requests. I\'d also inject a Clock rather than
calling System.currentTimeMillis() directly, so unit tests can control time deterministically instead of
relying on real sleeps to verify refill behavior.`,
      followUps: [
        'How would this design need to change to work correctly across multiple service instances instead of within one process?',
        'How would you bound the memory used by the per-client bucket map over a long-running process\'s lifetime?',
      ],
      companyTags: ['Amazon', 'Uber', 'Razorpay', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Define a RateLimiter interface — makes the algorithm swappable (Strategy pattern).
- Synchronize per-client, not globally, to avoid unnecessary cross-client contention.
- Inject a Clock abstraction for deterministic, fast time-based unit tests.
- This LLD version is in-process; see [[rate-limiter]] for the distributed/Redis-backed version.`,

  flashcards: [
    { front: 'Why synchronize per-client instead of globally in an in-process rate limiter?', back: 'Avoids unnecessary lock contention between unrelated clients\' concurrent requests.' },
    { front: 'Why inject a Clock instead of calling System.currentTimeMillis() directly?', back: 'Lets unit tests control time deterministically to verify refill behavior without real sleeps.' },
  ],

  quiz: [
    {
      question: 'Why define a RateLimiter interface rather than hardcoding the token bucket algorithm directly into calling code?',
      options: [
        'It\'s required by Java',
        'It lets the algorithm be swapped (e.g. for sliding window) without changing calling code',
        'It makes the code run faster',
        'There is no real benefit',
      ],
      correctIndex: 1,
      explanation: 'An interface abstraction (Strategy pattern) decouples calling code from the specific rate-limiting algorithm chosen.',
    },
  ],

  revisionSummary: `Implement rate limiting behind a swappable RateLimiter interface. Synchronize
per-client, not globally. Inject a Clock for testable time-based logic. This is the in-process complement
to [[rate-limiter]]'s distributed design.`,

  relatedTopics: ['rate-limiter', 'multithreading-and-concurrency', 'behavioral-patterns'],

  externalResources: [
    { title: 'System Design Primer: Rate Limiter', url: 'https://github.com/donnemartin/system-design-primer#rate-limiter-and-api-gateway', source: 'GitHub', description: 'Covers the distributed side of rate limiting this in-process design complements.' },
  ],
};
