import type { Topic } from '@/types/content';

export const cachingStrategies: Topic = {
  slug: 'caching-strategies',
  title: 'Caching Strategies',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'intermediate',
  estimatedReadMinutes: 24,
  tags: ['system-design', 'redis', 'caching', 'performance', 'scalability'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe', 'Razorpay', 'CRED', 'Meesho'],
  frequentlyAsked: true,

  overview: `Caching trades a small amount of staleness risk for a large reduction in latency and load on
your primary data store. It's usually the single highest-ROI change you can make to a slow read path —
often turning a 60%+ latency win with a few days of work, which is exactly the kind of result interviewers
expect you to be able to explain in depth: not just "we added Redis," but which caching pattern, why,
what the invalidation strategy was, and what could go wrong.`,

  theory: `**Where the cache sits**:
- **Client-side cache** — browser/mobile cache, reduces network round-trips entirely.
- **CDN** — caches static/semi-static content geographically close to users.
- **Application-level cache (local/in-process)** — e.g. Caffeine/Guava cache inside the JVM; fastest (no network hop) but not shared across instances and lost on restart.
- **Distributed cache (Redis/Memcached)** — shared across all service instances, survives individual instance restarts, adds one network hop.

**Core patterns**:
1. **Cache-aside (lazy loading)** — application checks cache first; on miss, reads from DB, then populates cache. Most common pattern. Cache and DB can drift if writes don't also invalidate/update the cache.
2. **Read-through** — the cache library itself owns the DB read on a miss (transparent to the application). Simplifies app code but couples cache and data-access layer.
3. **Write-through** — every write goes to the cache and DB synchronously. Cache is always fresh, but write latency includes both.
4. **Write-behind (write-back)** — write to cache immediately, asynchronously flush to DB later. Fast writes, but risk of data loss if the cache crashes before flushing.
5. **Refresh-ahead** — proactively refresh hot keys before they expire, avoiding a "thundering herd" of cache misses at expiry.

**Invalidation strategies**: TTL-based (simple, bounded staleness), explicit invalidation on write (accurate but requires every write path to remember to invalidate), and event-driven invalidation (a write publishes an event — e.g. via Kafka — that consumers use to bust relevant cache keys, decoupling producers from every cache's existence).

**Failure modes to design for**:
- **Cache stampede / thundering herd** — a hot key expires and thousands of concurrent requests all miss simultaneously and hit the DB at once. Mitigate with request coalescing (single-flight), jittered TTLs, or refresh-ahead.
- **Cache penetration** — repeated lookups for keys that don't exist in the DB either, bypassing the cache every time (e.g. an attacker probing invalid IDs). Mitigate with negative caching (cache the "not found" result briefly) or a Bloom filter.
- **Hot key** — one key (e.g. a viral post, a popular time slot) receives disproportionate traffic, overwhelming a single Redis shard. Mitigate with local in-process caching of hot keys on top of the distributed cache, or key sharding/replication.`,

  diagram: `sequenceDiagram
    participant Client
    participant App as App Service
    participant Cache as Redis
    participant DB as MySQL

    Client->>App: GET /slots?date=X
    App->>Cache: GET slot:availability:X
    alt Cache HIT
        Cache-->>App: cached availability
        App-->>Client: 200 OK (fast path)
    else Cache MISS
        Cache-->>App: nil
        App->>DB: SELECT availability WHERE date = X
        DB-->>App: rows
        App->>Cache: SET slot:availability:X (TTL + jitter)
        App-->>Client: 200 OK (slow path, populates cache)
    end`,

  examples: [
    {
      title: 'Cache-aside read with jittered TTL (stampede mitigation)',
      language: 'java',
      code: `public Availability getSlotAvailability(String date) {
    String key = "slot:availability:" + date;
    String cached = redisTemplate.opsForValue().get(key);
    if (cached != null) {
        return deserialize(cached);
    }

    Availability fresh = slotRepository.computeAvailability(date); // DB hit
    long ttlSeconds = 60 + ThreadLocalRandom.current().nextInt(0, 15); // jitter avoids synchronized expiry
    redisTemplate.opsForValue().set(key, serialize(fresh), Duration.ofSeconds(ttlSeconds));
    return fresh;
}`,
      explanation:
        'Jittering the TTL spreads out expirations for the same key pattern across many dates/slots so they don\'t all expire in the same millisecond and stampede the DB together.',
    },
    {
      title: 'Explicit invalidation on write (booking a slot)',
      language: 'java',
      code: `@Transactional
public void bookSlot(String date, String slotId, String rmId) {
    bookingRepository.save(new Booking(date, slotId, rmId));
    redisTemplate.delete("slot:availability:" + date); // bust stale cache immediately
}`,
      explanation:
        'Booking a slot changes availability for that date, so the write path deletes (rather than updates) the cache entry — the next read repopulates it, avoiding partial/incorrect manual cache updates.',
    },
  ],

  productionExample: `**Real scenario**: A meeting/slot-booking API queried availability across multiple relationship
managers on every request, hitting MySQL directly under high concurrent load. Adding Redis caching for slot
availability queries — cache-aside pattern, short TTL, explicit invalidation on booking writes — cut API
response time by roughly 60%. The tricky part wasn't adding the cache; it was getting invalidation right so
a just-booked slot never showed as available to a second RM (which would cause a double-booking) — solved
by invalidating synchronously in the same transaction as the booking write, not asynchronously after the fact.`,

  commonMistakes: [
    'Caching without an invalidation plan — the classic "cache too long, users see stale data" bug.',
    'Using cache as the system of record — if Redis is only a cache, losing it must never lose data, only cause temporary latency.',
    'Not handling the cache-miss stampede case for hot keys — everyone hits the DB at once when a popular key expires.',
    'Serializing large/nested objects into the cache naively — bloats memory and network cost; consider caching only the fields actually needed.',
    'Forgetting to set a TTL at all — an unbounded cache with no eviction plan can serve arbitrarily stale data forever, or grow memory without bound.',
    'Not distinguishing "key not found in cache" from "key found but represents a negative/empty result" — leads to repeated DB hits for known-missing data (cache penetration).',
  ],

  bestPractices: [
    'Default to cache-aside unless you have a strong reason for read-through/write-through (it\'s the simplest to reason about).',
    'Always set a TTL, even a generous one, as a safety net against invalidation bugs.',
    'Add jitter to TTLs for keys that share an access pattern, to avoid synchronized mass expiry.',
    'Invalidate on write in the same transaction/unit of work as the write itself, not as an afterthought.',
    'Cache negative results (not-found) briefly to prevent cache-penetration abuse.',
    'Monitor cache hit ratio as a first-class metric — a dropping hit ratio is often the earliest signal of a cache-key or TTL bug.',
  ],

  tradeoffs: [
    'Cache-aside (simpler, app manages cache) vs read-through (simpler app code, more coupling to the cache layer).',
    'Write-through (always fresh, slower writes) vs write-behind (fast writes, risk of data loss on cache failure).',
    'Longer TTL (fewer DB hits, more staleness risk) vs shorter TTL (fresher data, more DB load).',
    'Distributed cache (shared, survives instance restarts, network hop) vs local in-process cache (zero network cost, but inconsistent across instances).',
  ],

  debugging: `Track cache hit/miss ratio, average TTL-to-eviction time, and Redis \`INFO\` stats
(evicted_keys, expired_keys, used_memory). A sudden hit-ratio drop usually means either a key-naming bug
(new deploy changed the key format) or a TTL that's too short relative to traffic patterns. For stampede
suspicion, correlate DB connection-pool spikes with cache key expiry timestamps.`,

  optimization: `Use pipelining/batching for multi-key Redis operations (\`MGET\`/\`MSET\`) instead of N
round trips. Consider a two-tier cache (local Caffeine cache in front of Redis) for extremely hot keys to
shave off the network hop entirely. Compress large cached payloads if network/memory bound. Use Redis hash
structures instead of many small string keys when caching related fields, to reduce key overhead.`,

  security: `Never cache sensitive data (tokens, PII) without considering that Redis is a shared,
often less-audited store than your primary DB — apply the same encryption-at-rest and access-control
posture, and set short TTLs for anything sensitive. Validate/sanitize cache keys built from user input to
avoid key-injection or unbounded key-space growth (e.g. a malicious client sending random IDs to fill your
cache — pairs with the cache-penetration mitigation above).`,

  scalability: `A single Redis instance is a scaling and availability bottleneck at high throughput — use
Redis Cluster (sharding by key hash) for horizontal scale, and replicas for read scaling / failover. Watch
for hot-key skew: sharding by hash doesn't help if one key gets 90% of traffic; that needs client-side local
caching or explicit key splitting (e.g. \`hot-key:0..N\` with client-side random selection).`,

  interviewQuestions: [
    {
      question: 'You added Redis caching to an API and got a 60% latency improvement. Walk me through the design and what could go wrong.',
      answer: `This maps to a real change: a slot-availability API was hit directly against MySQL on every
request. Cache-aside was added: check Redis first, on miss compute from DB and populate Redis with a
short, jittered TTL. The critical correctness requirement was invalidation — booking a slot must
immediately invalidate that date's cached availability in the same transaction as the write, otherwise a
second relationship manager could see stale "available" data and double-book the same slot. Failure modes
considered: cache stampede on popular dates (mitigated with jittered TTL), and cache/DB drift if
invalidation were done asynchronously instead of transactionally.`,
      followUps: [
        'Why cache-aside instead of write-through here?',
        'What would you do differently if this cache needed to be consistent across multiple regions?',
        'How would you detect that the cache invalidation was silently failing in production?',
      ],
      companyTags: ['Razorpay', 'PhonePe', 'CRED', 'Flipkart'],
      difficulty: 'medium',
    },
    {
      question: 'What is a cache stampede and how do you prevent it?',
      answer: `A stampede happens when a hot cache key expires and a large number of concurrent requests
all miss at the same instant, sending a burst of identical load to the DB simultaneously — which can be
worse than having no cache at all. Mitigations: jittered TTLs (spread expirations out), request coalescing
/ single-flight (only one request per key actually queries the DB while others wait on that result), and
refresh-ahead (proactively recompute before expiry rather than waiting for a miss).`,
      followUps: [
        'How would you implement request coalescing in a Java service across multiple instances?',
        'Does refresh-ahead fully eliminate stampedes? What\'s the remaining risk?',
      ],
      companyTags: ['Amazon', 'Uber', 'Meesho'],
      difficulty: 'hard',
    },
    {
      question: 'Cache-aside vs write-through vs write-behind — when would you choose each?',
      answer: `Cache-aside: default choice for read-heavy workloads where the app can tolerate the first
request after invalidation being slower (DB round trip). Write-through: when you need the cache to always
be fresh immediately after a write and can accept slightly higher write latency (e.g. a session store).
Write-behind: when write throughput matters more than durability guarantees and you can tolerate a small
window of data loss if the cache crashes before flushing to DB — riskier, needs a durable write-behind log.`,
      followUps: ['How does write-behind change your disaster-recovery story?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- **Cache-aside**: app checks cache → miss → read DB → populate cache. Default choice.
- **Write-through**: write to cache+DB synchronously. Always fresh, slower writes.
- **Write-behind**: write to cache, async flush to DB. Fast, riskier.
- **Stampede fix**: jittered TTL, request coalescing, refresh-ahead.
- **Penetration fix**: negative caching, Bloom filter.
- **Hot key fix**: local in-process cache layer, key splitting.
- **Always**: set a TTL, invalidate on write in the same transaction, monitor hit ratio.`,

  flashcards: [
    { front: 'What is cache-aside?', back: 'App checks cache first; on miss, reads DB and populates cache itself. Most common pattern.' },
    { front: 'What causes a cache stampede?', back: 'A hot key expires and many concurrent requests miss simultaneously, all hitting the DB at once.' },
    { front: 'How do you mitigate cache stampede?', back: 'Jittered TTLs, request coalescing (single-flight), or refresh-ahead.' },
    { front: 'What is cache penetration?', back: 'Repeated lookups for keys absent from both cache and DB, bypassing the cache benefit every time. Fix: negative caching or Bloom filter.' },
    { front: 'Write-through vs write-behind?', back: 'Write-through = synchronous write to cache+DB (fresh, slower). Write-behind = async flush to DB (fast, risk of loss).' },
  ],

  quiz: [
    {
      question: 'Which pattern writes to the cache and DB synchronously on every write?',
      options: ['Cache-aside', 'Write-through', 'Write-behind', 'Refresh-ahead'],
      correctIndex: 1,
      explanation: 'Write-through keeps the cache always fresh at the cost of higher write latency (both stores updated synchronously).',
    },
    {
      question: 'Jittering TTLs primarily helps prevent which failure mode?',
      options: ['Cache penetration', 'Hot key skew', 'Cache stampede from synchronized expiry', 'Serialization overhead'],
      correctIndex: 2,
      explanation: 'Jitter spreads out expiration times so many keys sharing a TTL don\'t all expire (and get re-fetched) at the exact same moment.',
    },
    {
      question: 'In a booking system, when should you invalidate the availability cache after a successful booking write?',
      options: [
        'Never — TTL expiry is enough',
        'Asynchronously, sometime after the response is sent',
        'Synchronously, in the same transaction/unit of work as the booking write',
        'Only during off-peak hours',
      ],
      correctIndex: 2,
      explanation: 'Invalidating in the same transaction as the write prevents a race where another request reads stale "available" data and causes a double-booking.',
    },
  ],

  revisionSummary: `Cache-aside is the default pattern. Always pair a cache write-path with synchronous
invalidation, not just a TTL. Guard against stampede (jitter/coalescing), penetration (negative caching),
and hot keys (local tier / key splitting). A dropping hit ratio is your earliest signal something's wrong.`,

  relatedTopics: ['redis-caching', 'sharding-and-replication', 'rm-web-portal'],

  externalResources: [
    {
      title: 'System Design Primer — Caching',
      url: 'https://github.com/donnemartin/system-design-primer#cache',
      source: 'GitHub',
      description: 'The most-starred system design reference on GitHub — its caching section is a great summary.',
    },
  ],
};
