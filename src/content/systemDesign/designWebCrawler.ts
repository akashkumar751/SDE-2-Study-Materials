import type { Topic } from '@/types/content';

export const designWebCrawler: Topic = {
  slug: 'design-web-crawler',
  title: 'Design: Web Crawler',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['system-design', 'hld', 'crawler', 'bfs'],
  companies: ['Amazon', 'Google', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Web crawler design is the system-design counterpart to [[graphs-dfs-bfs]] — the web IS a graph
(pages are nodes, links are edges), and the crawler is fundamentally a distributed, politeness-constrained
BFS over that graph. The interesting engineering challenges are all about scale and etiquette, not the
traversal algorithm itself.`,

  theory: `**BFS over DFS — and why it matters at web scale**: BFS naturally explores broadly across many
different domains before going deep into any one site, which is both better for discovering diverse content
early and — critically — avoids getting a single crawler thread stuck exhaustively deep-diving one domain
while politeness limits (below) throttle it anyway. DFS risks spending a huge crawl budget deep in one site's
link structure at the expense of everything else.

**Politeness — the constraint that shapes the whole design**: A crawler MUST NOT hammer a single domain
with concurrent requests (this looks like — and functionally is — a denial-of-service attack, and gets a
crawler IP-banned). Enforced via: (1) respecting robots.txt (a per-domain file declaring disallowed paths and
a suggested crawl-delay), and (2) a per-domain rate limit / minimum delay between requests to the same
domain, enforced by routing all URLs for a given domain through the same rate-limited queue/worker.

**URL frontier — the core data structure**: Not a single global queue — a well-designed frontier splits URLs
into per-domain sub-queues, with a scheduler that round-robins across domains (picking one URL from a
different domain each time) rather than processing one domain's queue to exhaustion before moving to the
next — this is what actually enforces politeness at the SYSTEM level, not just per-worker.

**Duplicate URL detection at scale**: Billions of URLs need "have we seen this before" checked before
enqueuing — a plain HashSet doesn't fit in memory at that scale. A Bloom filter (probabilistic, small
memory footprint, some false positives acceptable — a false positive just means occasionally skipping a URL
that was actually new, a fine tradeoff for a crawler) is the standard solution, often backed by a persistent
store for the definitive check when needed.

**Content deduplication (not just URL dedup)**: Different URLs frequently serve IDENTICAL or near-identical
content (tracking parameters, mirrors, syndicated content) — hashing page CONTENT (not just the URL) and
checking against previously-seen content hashes avoids wasting storage/processing on redundant pages, a
separate concern from URL-level dedup.

**Distributed crawling and coordination**: Many crawler worker machines run in parallel, each pulling URLs
from the shared, domain-partitioned frontier — partitioning frontier ownership by domain hash across workers
(similar in spirit to [[design-distributed-cache]]'s consistent hashing) both parallelizes work AND
naturally keeps all requests to a given domain flowing through the same worker, simplifying per-domain rate
limiting.`,

  diagram: `flowchart TB
    Seed["Seed URLs"] --> Frontier["URL Frontier\\n(per-domain sub-queues)"]
    Frontier -->|"round-robin across domains"| Worker1["Crawler Worker 1"]
    Frontier --> Worker2["Crawler Worker 2"]
    Worker1 --> Robots["Check robots.txt +\\nper-domain rate limit"]
    Robots --> Fetch["Fetch page"]
    Fetch --> Dedup["Content hash dedup"]
    Fetch --> Extract["Extract links"]
    Extract --> BloomFilter["Bloom filter:\\nseen this URL before?"]
    BloomFilter -->|"new"| Frontier
    Fetch --> Store[("Content Store + Index")]`,

  examples: [
    {
      title: 'Domain-partitioned frontier enforcing politeness via round-robin scheduling',
      language: 'java',
      code: `class UrlFrontier {
    private final Map<String, Queue<String>> perDomainQueues = new ConcurrentHashMap<>();
    private final Queue<String> domainRotation = new ConcurrentLinkedQueue<>(); // round-robin order
    private final Map<String, Long> lastFetchTimeByDomain = new ConcurrentHashMap<>();
    private static final long MIN_DELAY_MS = 1000; // politeness: >=1s between requests to the same domain

    void addUrl(String url) {
        String domain = extractDomain(url);
        boolean isNewDomain = !perDomainQueues.containsKey(domain);
        perDomainQueues.computeIfAbsent(domain, d -> new ConcurrentLinkedQueue<>()).offer(url);
        if (isNewDomain) domainRotation.offer(domain);
    }

    String nextUrl() {
        for (int attempts = 0; attempts < domainRotation.size(); attempts++) {
            String domain = domainRotation.poll();
            if (domain == null) return null;
            domainRotation.offer(domain); // rotate to the back — round-robin across domains

            long elapsed = System.currentTimeMillis() - lastFetchTimeByDomain.getOrDefault(domain, 0L);
            Queue<String> queue = perDomainQueues.get(domain);
            if (elapsed >= MIN_DELAY_MS && queue != null && !queue.isEmpty()) {
                lastFetchTimeByDomain.put(domain, System.currentTimeMillis());
                return queue.poll(); // this domain is both non-empty AND past its rate-limit window
            }
            // otherwise: this domain isn't ready yet (rate-limited or empty) — try the next one
        }
        return null; // no domain currently has a ready URL
    }
}
// Round-robining across domains (not draining one domain's queue to exhaustion)
// is what turns a per-domain rate limit into an actual system-wide politeness guarantee.`,
      explanation:
        'The round-robin rotation is the key mechanism: even with many URLs queued for one popular domain, the frontier never fetches from it faster than MIN_DELAY_MS allows, because it always cycles to try a DIFFERENT domain next rather than exhausting the current one first.',
    },
  ],

  productionExample: `The domain-partitioned, rate-limited queue pattern here is directly analogous to any
system that must respect a per-partner or per-tenant rate limit while maximizing overall throughput (e.g.
calling multiple third-party APIs, each with its own rate limit, from a shared worker pool) — the same
"partition by limited resource, round-robin across partitions" shape applies.`,

  commonMistakes: [
    'Using DFS instead of BFS, risking exhaustive deep crawls of a single domain at the expense of overall crawl breadth.',
    'Not respecting robots.txt or a per-domain rate limit, causing IP bans and functioning as an unintentional denial-of-service.',
    'Using a single global URL queue instead of a domain-partitioned frontier, making it impossible to enforce per-domain politeness at the system level.',
    'Trying to use an in-memory HashSet for URL deduplication at billions-of-URLs scale instead of a Bloom filter.',
    'Only deduplicating by URL, missing that many different URLs can serve identical or near-identical content.',
  ],

  bestPractices: [
    'Use BFS as the traversal strategy, not DFS.',
    'Always respect robots.txt and enforce a per-domain minimum delay between requests.',
    'Partition the URL frontier by domain, and round-robin across domains rather than draining one domain\'s queue at a time.',
    'Use a Bloom filter for URL-seen deduplication at scale, accepting a small false-positive rate.',
    'Deduplicate by content hash in addition to URL, to catch identical content served at different URLs.',
  ],

  tradeoffs: [
    'Bloom filter for dedup (small memory footprint, some false positives) vs exact HashSet (no false positives, infeasible memory at billions-of-URLs scale).',
    'Domain-partitioned frontier with round-robin scheduling (enforces politeness system-wide, more complex scheduling) vs a single global queue (simpler, but cannot enforce per-domain rate limits without extra bookkeeping).',
  ],

  interviewQuestions: [
    {
      question: 'How would you design a web crawler\'s URL queue to avoid overwhelming any single website with requests, while still crawling billions of pages efficiently?',
      answer: `I\'d partition the URL frontier into per-domain sub-queues, rather than using a single global
queue — this makes per-domain rate limiting mechanically enforceable. A scheduler round-robins across
domains: rather than draining one domain\'s entire queue before moving to the next, it cycles through
domains, and for each one checks whether enough time has passed since the last request to that domain
(respecting both a fixed minimum delay and any crawl-delay specified in that domain\'s robots.txt) before
dequeuing a URL from it. This round-robin structure is what turns a per-domain rate limit into an actual
system-wide politeness guarantee — even with a huge backlog of URLs queued for one popular domain, the
crawler never bursts requests to it faster than the rate limit allows, because it always tries a different
domain next rather than exhausting the current one\'s queue first. For URL-seen deduplication at billions-
of-URLs scale, I\'d use a Bloom filter rather than an exact HashSet, since it fits in memory with an
acceptable small false-positive rate (occasionally skipping a URL that was actually new).`,
      followUps: [
        'How would you detect and avoid crawling near-duplicate content served at different URLs?',
        'How would you distribute crawling work across many worker machines while keeping per-domain politeness intact?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Crawler = distributed, politeness-constrained BFS over the web graph.
- Politeness: respect robots.txt + enforce a per-domain minimum delay between requests.
- URL frontier: partitioned per-domain, round-robin scheduled across domains — not one global queue.
- URL dedup at scale: Bloom filter, not a HashSet.
- Content dedup: hash page CONTENT too, separate from URL-level dedup.`,

  flashcards: [
    { front: 'Why BFS instead of DFS for web crawling?', back: 'BFS explores broadly across many domains, avoiding an exhaustive deep-dive into one domain that politeness rate limits would throttle anyway.' },
    { front: 'What makes the URL frontier design actually enforce per-domain politeness?', back: 'Partitioning URLs into per-domain sub-queues and round-robining across domains, rather than draining one domain\'s queue to exhaustion.' },
    { front: 'Why use a Bloom filter instead of a HashSet for URL-seen deduplication?', back: 'A HashSet doesn\'t fit in memory at billions-of-URLs scale; a Bloom filter trades a small false-positive rate for a much smaller memory footprint.' },
  ],

  quiz: [
    {
      question: 'What is the primary reason a web crawler partitions its URL frontier by domain rather than using one global queue?',
      options: [
        'It reduces total memory usage',
        'It makes per-domain rate limiting (politeness) enforceable at the system level',
        'It makes BFS unnecessary',
        'It eliminates the need for a Bloom filter',
      ],
      correctIndex: 1,
      explanation: 'A domain-partitioned, round-robin-scheduled frontier is what actually enforces a per-domain rate limit system-wide, preventing any single domain from being hammered.',
    },
  ],

  revisionSummary: `Web crawling is distributed BFS over the web graph, shaped primarily by politeness
constraints: a domain-partitioned, round-robin-scheduled URL frontier enforces per-domain rate limits.
Bloom filters handle URL dedup at scale; content hashing handles duplicate-content detection separately.`,

  relatedTopics: ['graphs-dfs-bfs', 'design-distributed-cache', 'sharding-and-replication'],

  externalResources: [
    { title: 'Robots Exclusion Protocol (robots.txt)', url: 'https://developers.google.com/search/docs/crawling-indexing/robots/intro', source: 'Google Search Central', description: "Google's own documentation on robots.txt, the politeness mechanism this design must respect." },
  ],
};
