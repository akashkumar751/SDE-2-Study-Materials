import type { Topic } from '@/types/content';

export const rateLimiter: Topic = {
  slug: 'rate-limiter',
  title: 'Rate Limiter Design',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['system-design', 'rate-limiting', 'token-bucket'],
  companies: ['Amazon', 'Uber', 'Razorpay', 'PhonePe', 'CRED'],
  frequentlyAsked: true,

  overview: `Rate limiting is one of the most common system design AND machine coding questions, because
it's genuinely used everywhere (API gateways, per-user quotas, abuse prevention) and has several
well-understood algorithms with real trade-offs — a great vehicle for testing whether you can reason about
precision vs memory/complexity trade-offs.`,

  theory: `**Fixed Window Counter**: Count requests in fixed time windows (e.g. per-minute buckets),
reject once the limit is hit, reset at window boundary. Simple and memory-efficient, but has a boundary
burst problem: a client can send the full limit right at the end of one window and the full limit again
right at the start of the next, achieving 2x the intended rate in a short span around the boundary.

**Sliding Window Log**: Store a timestamp for every request; count requests within the trailing window
(now - window_size) on each check. Perfectly accurate (no boundary burst issue) but memory cost grows with
request volume, since every request's timestamp must be stored (at least until it ages out).

**Sliding Window Counter**: A practical compromise — combine the current fixed window's count with a
weighted portion of the previous window's count (weighted by how far into the current window you are).
Approximates the sliding log's accuracy with fixed-window's memory efficiency.

**Token Bucket**: A bucket holds tokens, refilled at a fixed rate up to a maximum capacity; each request
consumes one token, and is rejected if the bucket is empty. Naturally allows bursts up to the bucket
capacity while enforcing a steady average rate over time — the most commonly used algorithm in practice
(e.g. AWS API Gateway, many CDNs) because it elegantly handles legitimate burstiness without the boundary
problems of fixed windows.

**Leaky Bucket**: Requests enter a queue (the "bucket") and are processed at a constant fixed rate,
regardless of arrival burstiness — smooths bursts into a steady output rate, but adds latency for requests
that arrive during a burst (they wait in the queue) rather than rejecting them outright the way token
bucket does once its bucket is empty.

**Distributed rate limiting**: In a multi-instance service, rate limit state must be shared (not
per-instance-local) or a client could exceed the intended global limit by spreading requests across
instances. Typically implemented via a centralized store like Redis (using atomic INCR + EXPIRE, or a
Lua script for atomicity across multiple operations) so all instances check/update the same counter.`,

  diagram: `flowchart LR
    Request["Incoming request"] --> Bucket["Token Bucket\\n(refills at fixed rate)"]
    Bucket -->|"token available"| Allow["Allow request,\\nconsume 1 token"]
    Bucket -->|"bucket empty"| Reject["429 Too Many Requests"]`,

  examples: [
    {
      title: 'Token bucket rate limiter using Redis (distributed, atomic)',
      language: 'java',
      code: `// Lua script executed atomically in Redis to avoid check-then-act races across instances
private static final String TOKEN_BUCKET_SCRIPT = """
    local tokens_key = KEYS[1]
    local timestamp_key = KEYS[2]
    local rate = tonumber(ARGV[1])
    local capacity = tonumber(ARGV[2])
    local now = tonumber(ARGV[3])

    local last_tokens = tonumber(redis.call("get", tokens_key)) or capacity
    local last_refreshed = tonumber(redis.call("get", timestamp_key)) or now
    local delta = math.max(0, now - last_refreshed)
    local filled_tokens = math.min(capacity, last_tokens + (delta * rate))

    local allowed = filled_tokens >= 1
    local new_tokens = filled_tokens
    if allowed then new_tokens = filled_tokens - 1 end

    redis.call("set", tokens_key, new_tokens)
    redis.call("set", timestamp_key, now)
    return allowed and 1 or 0
    """;

boolean allowRequest(String userId) {
    Long result = redisTemplate.execute(
        new DefaultRedisScript<>(TOKEN_BUCKET_SCRIPT, Long.class),
        List.of("tokens:" + userId, "ts:" + userId),
        String.valueOf(RATE), String.valueOf(CAPACITY), String.valueOf(System.currentTimeMillis() / 1000)
    );
    return result != null && result == 1;
}`,
      explanation:
        'Running the check-and-decrement as a single Lua script makes it atomic within Redis, avoiding a race where two concurrent requests both read "1 token left" and both get allowed.',
    },
  ],

  productionExample: `An investment action API exposed to relationship managers used a per-RM token
bucket rate limiter (backed by Redis, shared across all API instances) to prevent a misbehaving client
integration from overwhelming downstream systems, while still allowing legitimate short bursts (an RM
quickly actioning several recommendations in a row) without artificially throttling normal usage patterns —
exactly the burst-tolerant behavior a fixed window counter wouldn't provide as cleanly.`,

  commonMistakes: [
    'Using a fixed window counter for a system sensitive to the boundary-burst problem (2x rate around window edges).',
    'Implementing per-instance (non-distributed) rate limiting in a horizontally-scaled service, letting a client bypass the intended limit by spreading requests across instances.',
    'Implementing distributed rate limiting as separate GET-then-SET operations instead of an atomic operation, introducing a race condition under concurrency.',
    'Choosing sliding window log for a very high-throughput system without considering its memory cost per client.',
  ],

  bestPractices: [
    'Default to token bucket for most API rate limiting use cases — it handles legitimate burstiness well.',
    'Use a centralized, atomic store (Redis + Lua script, or an atomic increment-with-expiry) for distributed rate limiting across multiple service instances.',
    'Return clear 429 responses with a Retry-After header so clients can back off appropriately.',
    'Rate limit at multiple granularities where appropriate (per-user, per-IP, per-API-key) depending on the abuse vector you\'re protecting against.',
  ],

  tradeoffs: [
    'Fixed window (simple, memory-efficient, boundary burst issue) vs sliding window log (accurate, more memory) vs sliding window counter (good approximation, balanced cost).',
    'Token bucket (allows bursts up to capacity) vs leaky bucket (smooths to a strictly constant output rate, adds queuing latency instead of rejecting).',
  ],

  interviewQuestions: [
    {
      question: 'Design a rate limiter for a public API. Walk through your algorithm choice and how you\'d make it work across multiple service instances.',
      answer: `I\'d choose token bucket: each client gets a bucket refilled at a steady rate up to a
capacity, and each request consumes a token, rejected with 429 if empty — this allows legitimate short
bursts (up to the bucket capacity) while still enforcing a steady average rate, avoiding the boundary-burst
problem a naive fixed-window counter has. For a horizontally-scaled service, the bucket state can\'t live
in each instance\'s local memory (a client could then get N x the intended limit by hitting N different
instances) — so I\'d back it with a shared, centralized store like Redis, using an atomic Lua script to
check-and-decrement the token count in one operation, avoiding a race condition where concurrent requests
across instances both read "tokens available" before either decrements.`,
      followUps: [
        'How would you rate limit differently for authenticated users (per-user limit) vs unauthenticated requests (per-IP limit)?',
        'What happens to the rate limiter\'s correctness if the Redis instance backing it becomes temporarily unavailable?',
      ],
      companyTags: ['Amazon', 'Uber', 'Razorpay', 'PhonePe', 'CRED'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Fixed window: simple, boundary-burst issue (2x rate possible around window edges).
- Sliding window log: accurate, memory grows with request volume.
- Sliding window counter: good approximation, fixed-window-like memory cost.
- Token bucket: allows bursts up to capacity, steady average rate — most common default.
- Leaky bucket: smooths to constant output rate via queuing (adds latency instead of rejecting).
- Distributed: use a shared atomic store (Redis + Lua) — never per-instance-local state.`,

  flashcards: [
    { front: 'What is the boundary-burst problem with fixed window counters?', back: 'A client can send the full limit at the end of one window and again at the start of the next, achieving 2x the intended rate briefly.' },
    { front: 'Token bucket vs leaky bucket?', back: 'Token bucket allows bursts up to capacity and rejects when empty. Leaky bucket queues and processes at a constant rate, adding latency instead of rejecting.' },
    { front: 'Why must distributed rate limiting use a shared store?', back: 'Per-instance-local state lets a client exceed the intended global limit by spreading requests across instances.' },
  ],

  quiz: [
    {
      question: 'Which rate limiting algorithm naturally allows legitimate bursts up to a defined capacity while enforcing a steady average rate?',
      options: ['Fixed window counter', 'Token bucket', 'Sliding window log', 'None of these allow bursts'],
      correctIndex: 1,
      explanation: 'Token bucket allows consuming up to the bucket\'s full capacity in a burst, as long as tokens have accumulated, while still refilling at a steady average rate.',
    },
  ],

  revisionSummary: `Token bucket is the standard default for burst-tolerant rate limiting. Fixed window
counters have a boundary-burst problem; sliding window log/counter trade memory for accuracy. Distributed
rate limiting requires a shared, atomically-updated store like Redis, never per-instance state.`,

  relatedTopics: ['redis-caching', 'rest-api-design', 'message-queues'],

  externalResources: [
    {
      title: 'System Design Primer — Rate Limiting Considerations',
      url: 'https://github.com/donnemartin/system-design-primer#rate-limiter-and-api-gateway',
      source: 'GitHub',
      description: 'Covers where a rate limiter typically sits in the request path and why.',
    },
  ],
};
