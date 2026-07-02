import type { Topic } from '@/types/content';

export const designLruCache: Topic = {
  slug: 'design-lru-cache',
  title: 'Design: LRU Cache',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'intermediate',
  estimatedReadMinutes: 14,
  tags: ['lld', 'machine-coding', 'cache', 'data-structures'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `LRU Cache is the most commonly asked "design a data structure from scratch" question — it
tests whether you can combine two structures (a hash map and a doubly linked list) to get O(1) for
operations that would otherwise force a tradeoff between fast lookup and fast eviction-order tracking.`,

  theory: `**The requirement**: get(key) and put(key, value) must both run in O(1), and when the cache is
full, put() must evict the LEAST RECENTLY USED entry — "recently used" meaning accessed via either get() or
put(), not just inserted.

**Why a single structure isn't enough**: A HashMap alone gives O(1) get/put but no way to know eviction
order. A plain doubly linked list alone gives O(1) eviction-order tracking (move-to-front, remove-from-back)
but O(n) lookup by key. Combining both gives O(1) for everything: the HashMap maps key -> a direct reference
to that key's node in the linked list, so a lookup is O(1) AND immediately gives you the node needed to
reposition it in the list.

**Why doubly (not singly) linked**: Removing a node from the middle of the list (when it's accessed and
needs to move to the front) requires accessing its previous node in O(1) — only possible with a doubly
linked list's prev pointer; a singly linked list would need O(n) to find the previous node.

**Sentinel head/tail nodes**: Using dummy (sentinel) head and tail nodes that are never actually removed
eliminates a large class of null-check edge cases (empty list, single-element list, removing the actual
head/tail) — every real node is always guaranteed to have both a non-null prev and next, simplifying the
add/remove logic significantly.

**Order of operations on access**: Both get() and put() on an EXISTING key must move that node to the
"most recently used" end (typically the front) — this is the core invariant that makes eviction correct.`,

  diagram: `flowchart LR
    HashMap["HashMap<Key, Node>"] -.O(1) lookup.-> NodeB
    Head(("head (MRU sentinel)")) <--> NodeA["Node A (most recent)"]
    NodeA <--> NodeB["Node B"]
    NodeB <--> NodeC["Node C (least recent)"]
    NodeC <--> Tail(("tail (LRU sentinel)"))
    Note["Evict: remove node just before tail.\\nAccess: move node to just after head."]`,

  examples: [
    {
      title: 'LRU Cache — HashMap + doubly linked list with sentinel nodes',
      language: 'java',
      code: `class LRUCache {
    private class Node {
        int key, value;
        Node prev, next;
        Node(int key, int value) { this.key = key; this.value = value; }
    }

    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(-1, -1); // sentinel: most-recently-used side
    private final Node tail = new Node(-1, -1); // sentinel: least-recently-used side

    LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    int get(int key) {
        if (!map.containsKey(key)) return -1;
        Node node = map.get(key);
        moveToFront(node); // accessing counts as "recently used"
        return node.value;
    }

    void put(int key, int value) {
        if (map.containsKey(key)) {
            Node node = map.get(key);
            node.value = value;
            moveToFront(node);
            return;
        }
        if (map.size() == capacity) {
            Node lru = tail.prev; // node just before the tail sentinel = least recently used
            remove(lru);
            map.remove(lru.key);
        }
        Node node = new Node(key, value);
        map.put(key, node);
        addToFront(node);
    }

    private void remove(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void addToFront(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }

    private void moveToFront(Node node) {
        remove(node);
        addToFront(node);
    }
}
// Every operation touches a fixed number of pointers/HashMap entries — O(1) for
// get(), put(), eviction, and repositioning, regardless of cache size.`,
      explanation:
        'Sentinel head/tail nodes mean remove() and addToFront() never need to check "is this the first/last real node" — every real node always has a valid prev and next to relink, which is what keeps the pointer logic uniform and bug-resistant.',
    },
    {
      title: 'LRU Cache using LinkedHashMap (interview follow-up: "now do it in fewer lines")',
      language: 'java',
      code: `class LRUCacheSimple extends LinkedHashMap<Integer, Integer> {
    private final int capacity;

    LRUCacheSimple(int capacity) {
        super(capacity, 0.75f, true); // accessOrder=true: reorders on get(), not just insertion
        this.capacity = capacity;
    }

    int get(int key) { return super.getOrDefault(key, -1); }

    void put(int key, int value) { super.put(key, value); }

    @Override
    protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
        return size() > capacity; // hook LinkedHashMap calls after every put() to decide eviction
    }
}
// LinkedHashMap already maintains an internal doubly linked list for access
// order when accessOrder=true is passed — this is literally the same underlying
// structure as the manual implementation, exposed through a built-in API.`,
      explanation:
        'This is worth mentioning as a follow-up, not a replacement: interviewers usually still want to see the manual HashMap + doubly-linked-list implementation first, since LinkedHashMap internally does the exact same thing and understanding that internal mechanism is the actual point of the question.',
    },
  ],

  productionExample: `LRU eviction is the default policy in most real caching layers (Redis's
allkeys-lru/volatile-lru modes, [[redis-caching]], CDN edge caches, in-process application caches) —
understanding the O(1) HashMap + doubly-linked-list mechanism explains exactly how those systems can apply
an eviction policy without materially slowing down every single read/write.`,

  commonMistakes: [
    'Implementing get()/put() without moving the accessed node to the front, silently breaking the recency invariant.',
    'Using a singly linked list, forcing O(n) removal since the previous node can\'t be found in O(1).',
    'Not using sentinel head/tail nodes, leading to a proliferation of null checks and edge-case bugs for empty/single-element lists.',
    'Forgetting to update the value (not just call moveToFront) when put() is called on an already-existing key.',
    'Off-by-one on capacity checks — evicting before checking if the key already exists (which shouldn\'t trigger eviction at all).',
  ],

  bestPractices: [
    'Always use sentinel head/tail nodes to eliminate null-check edge cases in the linked list logic.',
    'Move a node to the front on BOTH get() and put() for an existing key — both count as "used".',
    'Check for existing key BEFORE checking capacity/evicting, since updating an existing key never needs eviction.',
    'Mention LinkedHashMap(capacity, loadFactor, true) with removeEldestEntry as a valid follow-up shortcut, but lead with the manual implementation.',
  ],

  tradeoffs: [
    'Manual HashMap + doubly linked list (explicit control, demonstrates understanding, more code) vs LinkedHashMap with accessOrder=true (much less code, same O(1) guarantees, but hides the mechanism an interviewer usually wants to see explained).',
  ],

  interviewQuestions: [
    {
      question: 'Design an LRU cache with O(1) get and put. Walk through your data structure choice.',
      answer: `A HashMap alone gives O(1) lookup but no way to track recency order; a doubly linked list
alone gives O(1) recency-order updates (move to front, remove from back) but O(n) lookup by key. Combining
them solves both: the HashMap maps each key directly to its node in the linked list, so a lookup is O(1) AND
immediately yields the node reference needed to reposition it — no linear scan required. On every get() or
put() of an existing key, the accessed node is unlinked and re-added at the front (O(1) with a doubly linked
list, since we already have direct access to both the node and its neighbors). When put() is called at
capacity, the node just before the tail sentinel is the least-recently-used one and gets evicted in O(1).
Sentinel head/tail nodes remove the need for null-checking edge cases like an empty or single-node list.`,
      followUps: [
        'How would you make this cache thread-safe for concurrent access?',
        'How would you extend this to an LFU (least-frequently-used) cache instead?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- HashMap<Key, Node> + doubly linked list (sentinel head/tail) = O(1) get/put/evict.
- get()/put() on existing key: move node to front (most recently used).
- put() at capacity: evict the node just before the tail sentinel (least recently used).
- Sentinel nodes eliminate null-check edge cases for empty/single-element lists.
- Shortcut: LinkedHashMap(cap, 0.75f, true) + override removeEldestEntry — same mechanism, built in.`,

  flashcards: [
    { front: 'Why combine a HashMap with a doubly linked list for an LRU cache?', back: 'HashMap gives O(1) lookup; the linked list gives O(1) recency reordering and eviction — neither alone achieves both.' },
    { front: 'Why doubly (not singly) linked?', back: 'Removing a node from the middle requires O(1) access to its previous node, which only a doubly linked list provides via its prev pointer.' },
    { front: 'What do sentinel head/tail nodes eliminate?', back: 'Null-check edge cases for empty or single-element lists — every real node always has a valid prev and next.' },
  ],

  quiz: [
    {
      question: 'In the HashMap + doubly linked list LRU cache design, what does the HashMap actually store as its value?',
      options: ['The value only', 'A direct reference to the node in the linked list', 'The node\'s position index', 'A copy of the entire list'],
      correctIndex: 1,
      explanation: 'Storing a direct node reference lets a lookup immediately reposition that node in O(1), without scanning the list.',
    },
  ],

  revisionSummary: `LRU cache = HashMap (O(1) lookup) + doubly linked list with sentinel head/tail (O(1)
recency reordering and eviction). Move the accessed node to the front on every get()/put() of an existing
key; evict the node before the tail sentinel when full.`,

  relatedTopics: ['redis-caching', 'caching-strategies', 'hashmap-patterns'],

  externalResources: [
    { title: 'LRU Cache — LeetCode 146', url: 'https://leetcode.com/problems/lru-cache/', source: 'LeetCode', description: 'The canonical version of this exact problem, with test cases to validate your implementation.' },
  ],
};
