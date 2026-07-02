import type { Topic } from '@/types/content';

export const designTinyurl: Topic = {
  slug: 'design-tinyurl',
  title: 'Design: TinyURL',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['system-design', 'hld', 'url-shortener'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'Microsoft'],
  frequentlyAsked: true,

  overview: `The URL shortener is the "hello world" of system design interviews — simple enough to
finish in 45 minutes, but with just enough depth (ID generation, read-heavy caching, redirect semantics) to
reveal how you approach any design problem. It's a good baseline to build a repeatable design process on.`,

  theory: `**Requirements**: Functional — shorten a long URL, redirect a short URL to its original,
optionally support custom aliases and expiration. Non-functional — highly available (a broken shortener
breaks every link that uses it), low-latency redirects, read-heavy (reads >> writes, since one shortened URL
gets clicked many times).

**Capacity estimate** (see [[capacity-estimation]]): ~100M new URLs/month, 100:1 read:write ratio ->
~40 writes/sec, ~4000 reads/sec average. Each record ~500 bytes -> a few TB over several years — comfortably
fits a well-indexed relational DB; no need for premature sharding at this scale.

**ID generation approaches**:
- **Base62 encoding of an auto-incrementing counter** — simple, guaranteed unique, but a global counter is a
  contention point at very high write scale (mitigated with ID ranges pre-allocated per server).
- **Hash-based (MD5/SHA of the URL, truncated)** — no central counter needed, but requires collision
  handling (check-and-retry with a salt) since truncated hashes aren't guaranteed unique.
- **Pre-generated key pool** — a background service generates and stores unused short codes in advance;
  shortening just claims one atomically — avoids both counter contention and hash collision handling at
  request time.

**Data model**: A simple table (short_code PRIMARY KEY, long_url, created_at, expires_at, user_id nullable).
short_code as primary key makes the redirect lookup (the hot path) a direct indexed lookup.

**Redirect semantics**: HTTP 301 (permanent redirect, cacheable by browsers — fewer hits to your service
over time, but you lose click-tracking visibility since the browser may not revisit your server) vs 302
(temporary, not cached, every click hits your service — needed if you want to track every click).

**Caching**: Since reads vastly outnumber writes, a cache-aside Redis layer (see [[caching-strategies]]) in
front of the DB for short_code -> long_url lookups removes the vast majority of DB load, with cache
invalidation only needed on custom-alias updates/expirations (rare writes).`,

  diagram: `flowchart TB
    Client["Client"] -->|"POST /shorten {longUrl}"| API["Shortener API"]
    API --> KeyGen["Key Generation Service\\n(pre-generated pool)"]
    API --> DB[("DB: short_code -> long_url")]
    Client -->|"GET /abc123"| API
    API --> Cache["Redis cache"]
    Cache -->|miss| DB
    API -->|"301/302 redirect"| LongURL["Original long URL"]`,

  examples: [
    {
      title: 'Redirect endpoint with cache-aside lookup',
      language: 'java',
      code: `@GetMapping("/{shortCode}")
public ResponseEntity<Void> redirect(@PathVariable String shortCode) {
    String longUrl = cache.get(shortCode);
    if (longUrl == null) {
        longUrl = urlRepository.findLongUrl(shortCode)
            .orElseThrow(() -> new NotFoundException(shortCode));
        cache.set(shortCode, longUrl, Duration.ofHours(24));
    }
    return ResponseEntity.status(HttpStatus.FOUND) // 302: track every click
        .location(URI.create(longUrl))
        .build();
}`,
    },
  ],

  productionExample: `A pre-generated key pool approach (rather than hashing or a live counter) was the
right fit for a high-write-throughput internal link-shortening tool, since it avoided both the coordination
overhead of a shared counter across multiple app instances and the retry logic hash-collision handling
would require — trading a small amount of upfront complexity (a background key-generation worker) for a
simpler, contention-free hot path.`,

  commonMistakes: [
    'Using a live auto-increment counter directly in the hot path at high write scale, creating a contention bottleneck.',
    'Using 301 redirects when click-tracking is a requirement, losing visibility once browsers cache the redirect.',
    'Not caching the read path despite the read:write ratio being extremely skewed toward reads.',
    'Underestimating custom alias collision handling and expiration cleanup as "just an afterthought."',
  ],

  bestPractices: [
    'Use a pre-generated key pool or base62-encoded counter with ID range pre-allocation to avoid contention.',
    'Cache-aside the read path aggressively given the typical extreme read:write skew.',
    'Choose 301 vs 302 deliberately based on whether click-tracking is a real requirement.',
    'Plan for custom alias collision handling and expired-link cleanup from the start.',
  ],

  tradeoffs: [
    'Counter-based IDs (simple, but contention at scale) vs hash-based (no counter, but collision handling) vs pre-generated pool (contention-free hot path, extra background complexity).',
    '301 (cacheable, fewer server hits, no click tracking) vs 302 (every click hits your service, enables tracking).',
  ],

  interviewQuestions: [
    {
      question: 'How would you generate short codes at high write throughput without a contention bottleneck?',
      answer: `A naive auto-incrementing counter becomes a contention point once write throughput is high
enough, since every shorten request needs the next value from a single shared counter. Options: pre-allocate
ID ranges to each application server (server A gets IDs 1-1000, server B gets 1001-2000, etc.), removing
per-request coordination; or run a background key-generation service that continuously produces and stores
unused short codes in a pool, so a shorten request just atomically claims one from the pool instead of
computing a new one inline. I\'d generally prefer the pre-generated pool approach since it also sidesteps
hash-collision handling entirely.`,
      followUps: ['How would you handle a custom alias request that collides with an already-used short code?'],
      companyTags: ['Amazon', 'Uber', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Read-heavy (100:1+) -> cache-aside Redis in front of DB is the single highest-leverage optimization.
- ID generation: counter (simple, contention risk) vs hash (collision handling) vs pre-generated pool (best of both).
- 301 = cacheable, no tracking. 302 = every click hits your server, enables tracking.
- Data model: short_code as primary key makes the hot-path redirect lookup a direct indexed lookup.`,

  flashcards: [
    { front: 'Why prefer a pre-generated key pool over a live counter at scale?', back: 'Avoids the contention bottleneck of a single shared counter under high concurrent write load.' },
    { front: '301 vs 302 redirect for a URL shortener?', back: '301: cacheable, fewer hits, no click tracking. 302: every click hits your service, enables tracking.' },
  ],

  quiz: [
    {
      question: 'For a URL shortener with a 100:1 read:write ratio, what is the single highest-leverage optimization?',
      options: ['Sharding the database', 'Caching the redirect lookup path', 'Switching to NoSQL', 'Adding more write replicas'],
      correctIndex: 1,
      explanation: 'With reads vastly outnumbering writes, caching the hot read path removes the vast majority of database load.',
    },
  ],

  revisionSummary: `TinyURL is read-heavy — cache-aside the redirect lookup. Prefer a pre-generated key
pool for ID generation to avoid counter contention. Choose 301 vs 302 based on whether click-tracking is
required.`,

  relatedTopics: ['caching-strategies', 'capacity-estimation', 'sharding-and-replication'],

  externalResources: [
    {
      title: 'System Design Primer — Design Pastebin.com (or Bit.ly)',
      url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/pastebin/README.md',
      source: 'GitHub',
      description: 'A worked solution for a nearly identical problem, with capacity estimates shown step by step.',
    },
  ],
};
