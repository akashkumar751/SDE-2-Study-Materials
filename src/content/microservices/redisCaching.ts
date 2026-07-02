import type { Topic } from '@/types/content';

export const redisCaching: Topic = {
  slug: 'redis-caching',
  title: 'Redis Caching',
  category: 'microservices-distributed',
  subcategory: 'Microservices & Distributed Systems',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['redis', 'caching', 'data-structures', 'distributed-locks'],
  companies: ['Amazon', 'Razorpay', 'PhonePe', 'CRED', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Redis is the default in-memory store for caching, session storage, rate limiting, and
distributed locks across most modern backend stacks. This topic focuses on Redis-specific mechanics — data
structures, persistence, distributed locking — as the practical complement to the general caching patterns
covered in [[caching-strategies]].`,

  theory: `**Beyond simple key-value**: Redis's real power is its rich data structures, each with
purpose-built commands: Strings (simple values, counters via INCR), Hashes (object-like field-value maps —
efficient for storing a struct without JSON serialization overhead), Lists (queues/stacks via
LPUSH/RPOP), Sets (unique collections, set operations like intersection for "mutual friends" style
queries), Sorted Sets/ZSets (score-ordered members — the standard building block for leaderboards and
rate limiters), and Streams (an append-only log, similar in spirit to Kafka but simpler, for lightweight
event/queue use cases).

**Persistence**: RDB (periodic point-in-time snapshots — fast restarts, but can lose data since the last
snapshot on crash) vs AOF (Append-Only File — logs every write operation, more durable, replayable, larger
file size, slightly higher write overhead). Many production setups use both together for a durability/
performance balance.

**Eviction policies**: When Redis hits its configured memory limit, an eviction policy decides what to
remove: allkeys-lru / volatile-lru (evict least-recently-used), allkeys-lfu / volatile-lfu (evict
least-frequently-used, better for workloads with different access frequency patterns than pure recency),
noeviction (reject writes once full — appropriate when Redis is a primary store, not a cache). Choosing the
wrong policy for a cache (e.g. noeviction) causes write failures instead of graceful eviction.

**Distributed locks (Redlock)**: A single Redis instance's SET key value NX PX ttl (set-if-not-exists with
expiry) gives a basic distributed lock — but a single instance is a single point of failure. Redlock is an
algorithm for acquiring a lock across a majority of independent Redis instances, tolerating individual node
failures, though it has known theoretical debate about its safety guarantees under certain clock-drift and
GC-pause scenarios — for most practical purposes, a well-implemented single/replicated Redis lock with a
reasonable TTL and fencing token is sufficient, and true Redlock is reserved for stricter correctness
requirements.

**Redis Cluster vs replication**: Replication (primary + read replicas) scales reads and provides failover;
Redis Cluster additionally shards data across multiple primaries by hash slot, scaling both reads AND
writes horizontally, at the cost of losing certain multi-key operations that require keys to be on the same
shard (mitigated via hash tags to force related keys onto the same slot).

**Pub/Sub**: Redis supports simple publish-subscribe messaging, but unlike Kafka, messages aren't persisted
— a subscriber that's offline when a message is published simply misses it. Fine for ephemeral
notifications (e.g. "invalidate this local cache entry"), wrong for anything needing guaranteed delivery.`,

  diagram: `flowchart LR
    App["Application"] -->|"SET key val NX PX 5000"| Redis["Redis"]
    Redis -->|lock acquired| App
    App -->|"do critical work"| Work["Critical Section"]
    App -->|"DEL key (release, only if still owner via fencing token)"| Redis`,

  examples: [
    {
      title: 'Sorted set as a leaderboard / rate limiter building block',
      language: 'java',
      code: `// Leaderboard: score = points, member = userId
redisTemplate.opsForZSet().add("leaderboard", userId, points);
Set<String> top10 = redisTemplate.opsForZSet().reverseRange("leaderboard", 0, 9);

// Sliding-window rate limiter: score = request timestamp
long now = System.currentTimeMillis();
redisTemplate.opsForZSet().add("rate:" + userId, String.valueOf(now), now);
redisTemplate.opsForZSet().removeRangeByScore("rate:" + userId, 0, now - 60_000); // drop entries older than 1 min
Long requestsInLastMinute = redisTemplate.opsForZSet().zCard("rate:" + userId);`,
      explanation:
        'Sorted sets naturally support both leaderboard-style top-N queries and sliding-window rate limiting, since both need "ordered by score, prune the tail" semantics.',
    },
    {
      title: 'Basic distributed lock with a fencing token',
      language: 'java',
      code: `String lockValue = UUID.randomUUID().toString(); // fencing token: proves lock ownership
Boolean acquired = redisTemplate.opsForValue()
    .setIfAbsent("lock:slot:" + slotId, lockValue, Duration.ofSeconds(5));

if (Boolean.TRUE.equals(acquired)) {
    try {
        bookSlot(slotId);
    } finally {
        // Only delete if we still own it (avoids deleting a lock someone else acquired
        // after our TTL expired) — done atomically via a Lua script in production.
        if (lockValue.equals(redisTemplate.opsForValue().get("lock:slot:" + slotId))) {
            redisTemplate.delete("lock:slot:" + slotId);
        }
    }
}`,
    },
  ],

  productionExample: `A meeting-booking system used Redis SET-NX-based locking as a first line of defense
against concurrent double-booking of the same slot, combined with a database unique constraint as the
authoritative guard (since the lock alone, without fencing and under edge cases like a paused process
after TTL expiry, isn't a complete correctness guarantee on its own) — see [[rm-web-portal]] for the full
concurrency design this pattern is part of.`,

  commonMistakes: [
    'Using Redis as a system of record without understanding its persistence trade-offs (RDB can lose recent writes; AOF has more overhead).',
    'Choosing noeviction as the eviction policy for a pure cache use case, causing write failures instead of graceful LRU/LFU eviction once memory fills.',
    'Releasing a distributed lock without a fencing token check, risking deleting a lock that a different process acquired after your TTL expired.',
    'Relying on Redis Pub/Sub for messages that must not be lost — it has no persistence or delivery guarantee for offline subscribers.',
    'Storing large blobs as plain strings instead of using Hashes for structured data, missing out on partial-field reads/writes.',
  ],

  bestPractices: [
    'Pick the eviction policy that matches the use case: LRU/LFU for a pure cache, noeviction only if Redis is a primary store that must never silently drop data.',
    'Use fencing tokens (or Redis\'s Lua-script-based atomic check-and-delete) for distributed locks to avoid releasing a lock you no longer own.',
    'Use the right data structure for the access pattern — sorted sets for ranked/windowed data, hashes for structured objects, not everything as a plain string.',
    'Combine a Redis lock with a database-level constraint for anything where correctness truly can\'t be compromised (the lock is an optimization/fast-path, not the sole guarantee).',
  ],

  tradeoffs: [
    'RDB snapshots (fast restart, can lose recent writes) vs AOF (more durable, larger files, more write overhead) — many setups use both.',
    'Redis Cluster (shards for write scalability) vs simple replication (read scaling + failover only, simpler operationally).',
    'Single-instance lock (simple, single point of failure) vs Redlock across multiple instances (more resilient, more complex, some theoretical safety debate).',
  ],

  interviewQuestions: [
    {
      question: 'How would you implement a distributed lock using Redis, and what can go wrong with a naive implementation?',
      answer: `A basic lock uses SET key value NX PX ttl — set the key only if it doesn't exist, with an
expiry so a crashed holder doesn't lock the resource forever. The naive failure mode: releasing the lock
with a plain DEL without checking you still own it — if your process was slow (GC pause, etc.) and the TTL
expired, another process may have already acquired the lock; your late DEL would then release THEIR lock,
not yours. The fix is a fencing token (a unique value set when acquiring) checked atomically (via a Lua
script) before deleting, so you only ever release a lock you actually still hold.`,
      followUps: [
        'What is Redlock, and why is a single-instance lock sometimes not enough?',
        'How would you handle the case where the critical section takes longer than the lock\'s TTL?',
      ],
      companyTags: ['Razorpay', 'PhonePe', 'CRED', 'Amazon'],
      difficulty: 'hard',
    },
    {
      question: 'When would you use a Redis sorted set over a plain list or set?',
      answer: `Whenever you need elements ordered by a score and want efficient range queries over that
order — leaderboards (score = points, ranked top-N), sliding-window rate limiters (score = timestamp, prune
entries outside the window), or priority-based queues. A plain Set has no ordering; a List only orders by
insertion, not by an arbitrary score you control, and doesn't support efficient range-by-score queries the
way a sorted set does.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Use the right structure: Hash (objects), Sorted Set (ranked/windowed data), List (queues), Set (uniqueness/set ops).
- RDB (fast restart, can lose recent data) vs AOF (durable, more overhead) — often combined.
- Eviction: LRU/LFU for pure caches; noeviction only if Redis must never silently drop data.
- Distributed locks: SET NX PX + fencing token, checked atomically before release.
- Pub/Sub has no persistence — never rely on it for guaranteed delivery.`,

  flashcards: [
    { front: 'Why use a fencing token with a Redis distributed lock?', back: 'To avoid releasing a lock you no longer own after your TTL expired and someone else acquired it.' },
    { front: 'Best Redis structure for a leaderboard?', back: 'Sorted Set (ZSet) — ordered by score, efficient range/top-N queries.' },
    { front: 'RDB vs AOF?', back: 'RDB: periodic snapshots, fast restart, can lose recent writes. AOF: logs every write, more durable, more overhead.' },
  ],

  quiz: [
    {
      question: 'What is the risk of releasing a Redis-based distributed lock with a plain DEL and no fencing token?',
      options: [
        'No risk — DEL is always safe',
        'You might delete a lock that a different process acquired after your TTL expired',
        'DEL is slower than EXPIRE',
        'Redis doesn\'t support DEL on locked keys',
      ],
      correctIndex: 1,
      explanation: 'Without checking ownership atomically, a slow process can release a lock it no longer holds, breaking mutual exclusion.',
    },
  ],

  revisionSummary: `Use Redis's rich data structures (sorted sets for ranking/windows, hashes for
objects) instead of treating everything as a plain string. Choose eviction policy deliberately. Distributed
locks need fencing tokens to release safely. Pub/Sub has no delivery guarantee.`,

  relatedTopics: ['caching-strategies', 'rm-web-portal', 'kafka-deep-dive'],

  externalResources: [
    {
      title: 'Redis Documentation',
      url: 'https://redis.io/docs/latest/',
      source: 'Redis',
      description: 'Official docs covering every data structure, persistence mode, and clustering topology.',
    },
    {
      title: 'Distributed Locks with Redis',
      url: 'https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/',
      source: 'Redis',
      description: "Redis's own documentation on the Redlock algorithm and its safety trade-offs.",
    },
  ],
};
