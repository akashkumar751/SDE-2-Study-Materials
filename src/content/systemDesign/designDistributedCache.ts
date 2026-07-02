import type { Topic } from '@/types/content';

export const designDistributedCache: Topic = {
  slug: 'design-distributed-cache',
  title: 'Design: Distributed Cache',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['system-design', 'hld', 'caching', 'consistent-hashing'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `Designing a distributed cache (a Redis/Memcached-like system, not just USING one) tests
distributed-systems fundamentals directly: how keys are partitioned across nodes, how the system handles
nodes joining/leaving without a massive reshuffle, and how eviction/replication work at the node level — a
deeper question than [[caching-strategies]]'s "when to use cache-aside vs write-through" application-level
discussion.`,

  theory: `**Partitioning keys across nodes — why naive modulo hashing fails**: The obvious approach,
node = hash(key) % numNodes, breaks catastrophically when a node is added or removed: numNodes changes,
which changes the modulo result for nearly EVERY key, causing almost the entire cache to be invalidated/
remapped at once (a "cache stampede" as everything simultaneously misses and hits the backing store).

**Consistent hashing — the standard solution**: Map both nodes and keys onto a single logical hash ring
(e.g. hash values 0 to 2^32-1). Each key belongs to the first node found walking clockwise from the key's
hash position. Adding or removing a node then only affects the keys between it and its immediate neighbor on
the ring — a small, bounded fraction of all keys, not nearly all of them. This is the single most important
concept in distributed cache design and the concept interviewers most want to see explained correctly.

**Virtual nodes (vnodes)**: Plain consistent hashing with few physical nodes can still distribute keys
unevenly (a node might land on the ring next to a large unclaimed arc). The fix: each physical node is
represented by MANY virtual points on the ring (e.g. 100-200 per physical node) — this smooths out the
distribution significantly, since uneven placement of any few individual points matters much less when
averaged over many. Virtual nodes also make rebalancing after a node failure spread evenly across ALL
remaining nodes, rather than dumping the failed node's entire load onto just its one ring-neighbor.

**Eviction policies at the node level**: Once a key is routed to a specific node, that node needs a local
eviction policy when its memory fills up — LRU (see [[design-lru-cache]]) is the most common default, though
LFU (evict least-frequently- rather than least-recently-used) suits different access patterns.

**Replication for availability**: A single node holding a key is a single point of failure for that key. A
common approach: replicate each key to N nodes (e.g. the next 2 nodes clockwise on the hash ring following
the primary) — a read/write can be served by any replica, and losing one node doesn't lose data or availability
for the keys it held, at the cost of N x storage and needing a replication/consistency strategy (usually
eventual consistency is acceptable for a cache, given cache data is inherently reconstructable from the
backing store on a miss).

**Cache stampede / thundering herd**: When a hot key expires, many concurrent requests can simultaneously
miss and all hit the backing database at once. Mitigated with request coalescing (only one request actually
queries the backing store; others wait for that result) or staggered/jittered TTLs so many keys don't expire
in the exact same instant.`,

  diagram: `flowchart TB
    Ring(("Hash Ring\\n0 ... 2^32-1"))
    NodeA["Node A\\n(+ vnodes A1,A2,A3)"] -.-> Ring
    NodeB["Node B\\n(+ vnodes B1,B2,B3)"] -.-> Ring
    NodeC["Node C\\n(+ vnodes C1,C2,C3)"] -.-> Ring
    Key["key = 'user:42'"] -->|"hash(key)"| Position["Ring position"]
    Position -->|"walk clockwise to\\nnearest node/vnode"| NodeB
    NodeB -.replicate.-> NodeC["Node C (replica)"]`,

  examples: [
    {
      title: 'Consistent hashing ring with virtual nodes — routing and rebalancing',
      language: 'java',
      code: `class ConsistentHashRing {
    private final TreeMap<Long, String> ring = new TreeMap<>(); // ring position -> physical node ID
    private static final int VIRTUAL_NODES_PER_PHYSICAL = 150;

    void addNode(String nodeId) {
        for (int i = 0; i < VIRTUAL_NODES_PER_PHYSICAL; i++) {
            long position = hash(nodeId + "#" + i);
            ring.put(position, nodeId); // many points per physical node smooths distribution
        }
    }

    void removeNode(String nodeId) {
        ring.entrySet().removeIf(entry -> entry.getValue().equals(nodeId));
        // only keys that mapped to THIS node's vnodes need to move — everyone
        // else's key -> node mapping is completely unaffected.
    }

    String getNodeForKey(String key) {
        long position = hash(key);
        Map.Entry<Long, String> entry = ring.ceilingEntry(position); // first node clockwise
        if (entry == null) entry = ring.firstEntry(); // wrap around the ring
        return entry.getValue();
    }

    private long hash(String input) {
        return Hashing.murmur3_128().hashString(input, StandardCharsets.UTF_8).asLong();
    }
}
// TreeMap.ceilingEntry() gives O(log n) routing (n = total vnodes), and adding/
// removing a node only touches that node's ~150 ring positions — never a full rehash of all keys.`,
      explanation:
        'The critical property demonstrated here: removeNode() only deletes entries belonging to the removed node — every other key\'s routing (getNodeForKey for keys that weren\'t on this node) is completely untouched, which is exactly what avoids the "reshuffle almost everything" problem of naive modulo hashing.',
    },
  ],

  productionExample: `Consistent hashing with virtual nodes is the actual mechanism inside production
distributed caches and databases (DynamoDB, Cassandra, and Redis Cluster's hash-slot approach are all
variations on this same idea) — understanding it directly explains why these systems can add/remove nodes
for scaling or recovery without a full-system reshuffle.`,

  commonMistakes: [
    'Using naive modulo hashing (hash(key) % numNodes) for partitioning, causing nearly all keys to remap when the node count changes.',
    'Using consistent hashing without virtual nodes, resulting in uneven key distribution across physical nodes.',
    'Treating a single-node-per-key design as sufficient without replication, creating a single point of failure per key.',
    'Not addressing cache stampede/thundering herd for hot keys, letting an expiration cause a synchronized spike of backing-store requests.',
    'Assuming strong consistency is required across cache replicas when eventual consistency is typically acceptable (and much cheaper) for cache data.',
  ],

  bestPractices: [
    'Use consistent hashing (not modulo hashing) to partition keys across nodes.',
    'Use virtual nodes (100-200+ per physical node) to smooth key distribution and spread rebalancing load evenly on node failure.',
    'Replicate each key to a small number of additional nodes for availability, accepting eventual consistency as sufficient for cache semantics.',
    'Use request coalescing or jittered TTLs to prevent cache-stampede/thundering-herd spikes on hot key expiration.',
    'Choose a local eviction policy (LRU is the common default) per node for when that node\'s memory fills up.',
  ],

  tradeoffs: [
    'Consistent hashing (bounded remapping on node changes, more complex than modulo) vs naive modulo hashing (trivial, but remaps nearly all keys on any node count change).',
    'Replication (higher availability, N x storage cost, eventual consistency complexity) vs single-node-per-key (cheaper, simpler, but a single point of failure per key).',
  ],

  interviewQuestions: [
    {
      question: 'Why is hash(key) % numNodes a poor partitioning strategy for a distributed cache, and what would you use instead?',
      answer: `With modulo hashing, adding or removing even a single node changes numNodes, which changes
the modulo result for nearly every existing key — the vast majority of keys suddenly map to a different
node than before, effectively invalidating almost the entire cache at once and causing a stampede of misses
against the backing store. Consistent hashing solves this by mapping both nodes and keys onto a single hash
ring; each key belongs to the first node encountered walking clockwise from the key\'s position. Adding or
removing a node then only affects the (bounded, small) range of keys between that node and its ring
neighbor — every other key\'s node assignment is completely unaffected. To avoid uneven key distribution
with only a few physical nodes on the ring, each physical node is represented by many virtual points
(virtual nodes), which smooths the distribution and also spreads a failed node\'s load evenly across all
remaining nodes rather than dumping it entirely onto one neighbor.`,
      followUps: [
        'How would you replicate data across nodes for availability, and what consistency model would you choose?',
        'How would you prevent a cache stampede when a very hot key expires?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Modulo hashing (hash % numNodes) remaps nearly all keys when node count changes — avoid it.
- Consistent hashing: map nodes + keys onto a hash ring; a key belongs to the next node clockwise.
- Virtual nodes (100-200+ per physical node) smooth distribution and even out rebalancing load.
- Replicate keys to a few extra nodes for availability; eventual consistency is usually fine for cache data.
- Mitigate cache stampede with request coalescing or jittered TTLs.`,

  flashcards: [
    { front: 'Why does modulo hashing (hash(key) % numNodes) break down when nodes are added/removed?', back: 'Changing numNodes changes the modulo result for nearly every key, remapping almost the entire cache at once.' },
    { front: 'What problem do virtual nodes solve in consistent hashing?', back: 'Uneven key distribution with few physical nodes, and uneven rebalancing load concentrated on one neighbor when a node fails.' },
    { front: 'What is a cache stampede, and how is it mitigated?', back: 'Many concurrent requests all missing on the same expired hot key and hitting the backing store at once — mitigated via request coalescing or jittered TTLs.' },
  ],

  quiz: [
    {
      question: 'In consistent hashing, what happens to key-to-node mappings when a single node is removed from the ring?',
      options: [
        'All keys are remapped',
        'Only the keys that were mapped to the removed node need to move, to its ring neighbor(s)',
        'No keys are ever remapped',
        'Half of all keys are remapped',
      ],
      correctIndex: 1,
      explanation: 'Consistent hashing bounds remapping to just the affected node\'s range on the ring — every other key\'s mapping is untouched, unlike modulo hashing.',
    },
  ],

  revisionSummary: `Distributed caches use consistent hashing (not modulo) to bound key remapping when
nodes join/leave, with virtual nodes to smooth distribution. Replicate keys across a few nodes for
availability (eventual consistency is typically fine), and mitigate cache stampede via request coalescing or
jittered TTLs.`,

  relatedTopics: ['caching-strategies', 'design-lru-cache', 'sharding-and-replication'],

  externalResources: [
    { title: 'Consistent Hashing Explained', url: 'https://www.toptal.com/big-data/consistent-hashing', source: 'Toptal Engineering Blog', description: 'A well-illustrated explanation of consistent hashing and virtual nodes.' },
  ],
};
