import type { Topic } from '@/types/content';

export const collectionsFramework: Topic = {
  slug: 'collections-framework',
  title: 'Collections Framework',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['java', 'collections', 'hashmap', 'arraylist', 'treemap'],
  companies: ['Amazon', 'Microsoft', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Choosing the right collection — and knowing exactly why — is one of the most practical
day-to-day skills in Java, and one of the most commonly probed in interviews because it reveals whether you
understand time/space complexity trade-offs, not just API syntax.`,

  theory: `**List implementations**: \`ArrayList\` (backed by a resizable array — O(1) random access, O(n)
insert/delete in the middle, amortized O(1) append) vs \`LinkedList\` (doubly-linked list — O(1) insert/delete
at known position, O(n) random access; rarely the right choice in practice since ArrayList's cache locality
usually wins even for "frequent insertion" workloads unless insertions are truly at arbitrary positions with
no index tracking).

**Map implementations**: \`HashMap\` (O(1) average get/put via hashing into buckets; since Java 8, buckets
that grow beyond a threshold convert from linked list to a red-black tree, bounding worst-case lookup to
O(log n) instead of O(n) under hash-collision attacks) vs \`TreeMap\` (red-black tree, O(log n) always, but
keeps keys sorted — use when you need ordered iteration or range queries) vs \`LinkedHashMap\` (HashMap +
insertion or access order preserved via an internal doubly-linked list — useful for LRU cache
implementations).

**Set implementations**: \`HashSet\` (backed by a HashMap internally), \`TreeSet\` (backed by TreeMap, sorted),
\`LinkedHashSet\` (insertion-order preserving).

**HashMap internals**: Keys are hashed, then the hash is spread (XORed with its own upper bits) to reduce
clustering, then modulo'd against the bucket array size to find a bucket. Collisions within a bucket are
handled via a linked list (or red-black tree once a bucket exceeds 8 entries and the table is large enough).
Resizing (doubling capacity) happens when load factor (default 0.75) is exceeded, and rehashes all entries —
an O(n) operation, which is why pre-sizing a HashMap when you know the approximate final size avoids
repeated resize costs.

**Fail-fast vs fail-safe iterators**: Most collections (ArrayList, HashMap) use fail-fast iterators that
throw \`ConcurrentModificationException\` if the collection is structurally modified during iteration
(detected via a modCount check) — a safety net, not a concurrency guarantee. \`CopyOnWriteArrayList\` and
\`ConcurrentHashMap\` use fail-safe iteration (snapshot-based or weakly consistent), designed for actual
concurrent access.

**Comparable vs Comparator**: \`Comparable.compareTo()\` defines a class's single "natural" ordering;
\`Comparator\` lets you define arbitrary, multiple, external orderings without modifying the class — pass a
Comparator to \`Collections.sort()\`, \`TreeMap\`, or \`PriorityQueue\` for orderings other than natural.`,

  diagram: `flowchart TB
    Key["key.hashCode()"] --> Spread["Spread: h ^ (h >>> 16)"]
    Spread --> Bucket["bucket index = spread & (capacity - 1)"]
    Bucket --> Check{"Bucket has\\n> 8 entries\\nand table large?"}
    Check -->|No| LinkedList["Linked list of entries\\n(O(n) worst case in bucket)"]
    Check -->|Yes| RBTree["Red-black tree\\n(O(log n) worst case)"]`,

  examples: [
    {
      title: 'LRU cache using LinkedHashMap',
      language: 'java',
      code: `class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LRUCache(int capacity) {
        super(16, 0.75f, true); // accessOrder=true: reorders on get(), not just put()
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity; // evict the least-recently-used entry automatically
    }
}`,
      explanation:
        'accessOrder=true makes LinkedHashMap track recency of access, not just insertion — combined with removeEldestEntry, this gives a working LRU cache in ~10 lines.',
    },
    {
      title: 'Comparator for multi-field sorting',
      language: 'java',
      code: `List<Employee> employees = getEmployees();
employees.sort(
    Comparator.comparing(Employee::getDepartment)
              .thenComparing(Employee::getSalary, Comparator.reverseOrder())
);
// Sorts by department ascending, then by salary descending within each department`,
    },
  ],

  productionExample: `Choosing HashMap over TreeMap for a hot lookup path (O(1) vs O(log n) average case)
delivered a measurable latency improvement in a service doing millions of lookups per minute — a good
reminder that "just use TreeMap since it's sorted" is the wrong default when you don't actually need sorted
iteration, since the constant-factor and complexity-class difference compounds at scale.`,

  commonMistakes: [
    'Using LinkedList by default for "frequent insertions" without checking whether ArrayList\'s cache locality actually wins for the real access pattern.',
    'Iterating and structurally modifying a collection in the same loop without an Iterator\'s own remove() method — causes ConcurrentModificationException.',
    'Not pre-sizing a HashMap/ArrayList when the eventual size is roughly known, causing avoidable resize operations.',
    'Using a mutable object as a HashMap key and then mutating a field involved in hashCode() after insertion.',
    'Assuming HashMap iteration order is stable/meaningful — it isn\'t (use LinkedHashMap or TreeMap if order matters).',
  ],

  bestPractices: [
    'Default to ArrayList for lists unless you have a specific, measured reason to use LinkedList.',
    'Default to HashMap/HashSet unless you need sorted order (TreeMap/TreeSet) or insertion/access order (LinkedHashMap/LinkedHashSet).',
    'Pre-size collections with a known approximate final size to avoid resize overhead.',
    'Use `Collections.unmodifiableX()` or `List.of()`/`Map.of()` for read-only collections passed across boundaries, to prevent accidental mutation.',
  ],

  tradeoffs: [
    'ArrayList (fast random access, cache-friendly) vs LinkedList (O(1) insert/delete at a known node, but poor cache locality and O(n) to reach that node anyway in most practical cases).',
    'HashMap (O(1) average, no order) vs TreeMap (O(log n) always, sorted order and range queries).',
  ],

  interviewQuestions: [
    {
      question: 'Explain what happens internally when you call hashMap.put(key, value), including collision handling.',
      answer: `The key's hashCode() is computed, then "spread" (XORed with its own bits shifted right by 16)
to reduce clustering from poor hashCode implementations, then reduced to a bucket index via a bitwise AND
against (capacity - 1). If the bucket is empty, the entry is placed directly. If there's a collision, the
entry is appended to that bucket's linked list (or inserted into a red-black tree if the bucket already has
more than 8 entries and the table is sufficiently large — since Java 8, this bounds worst-case lookup to
O(log n) instead of O(n), mitigating hash-flooding attacks). If the load factor (default 0.75) is exceeded
after insertion, the table resizes (doubles) and rehashes all existing entries.`,
      followUps: [
        'Why does HashMap convert a bucket\'s linked list to a tree, and why only after 8 entries?',
        'What happens to iteration order after a resize?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'hard',
    },
    {
      question: 'When would you choose TreeMap over HashMap despite the worse average-case complexity?',
      answer: `When you need sorted iteration order or range queries (e.g. "give me all entries with keys
between X and Y," floorKey/ceilingKey lookups) — capabilities HashMap simply doesn't provide. If you don't
need ordering, HashMap's O(1) average case is strictly better for pure lookup/insert workloads.`,
      companyTags: ['Amazon', 'Razorpay', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- ArrayList: O(1) random access, amortized O(1) append, O(n) middle insert/delete.
- LinkedList: O(1) insert/delete at a known node, O(n) random access, poor cache locality.
- HashMap: O(1) average get/put, no order guaranteed, treeifies buckets >8 entries.
- TreeMap: O(log n) always, sorted order, supports range queries (floorKey/ceilingKey).
- LinkedHashMap: HashMap + predictable insertion/access order — ideal base for an LRU cache.
- Fail-fast (ArrayList/HashMap) vs fail-safe (CopyOnWriteArrayList/ConcurrentHashMap) iterators.`,

  flashcards: [
    { front: 'ArrayList vs LinkedList — default choice?', back: 'ArrayList, almost always — better cache locality even for many "frequent insertion" workloads.' },
    { front: 'What does HashMap use to bound worst-case bucket lookup since Java 8?', back: 'Treeification — buckets with >8 entries (in a large enough table) convert to a red-black tree, giving O(log n) worst case instead of O(n).' },
    { front: 'How do you build an LRU cache with a built-in collection?', back: 'Extend LinkedHashMap with accessOrder=true and override removeEldestEntry().' },
  ],

  quiz: [
    {
      question: 'Which collection would you choose for a cache needing O(1) average lookup with no ordering requirement?',
      options: ['TreeMap', 'HashMap', 'LinkedList', 'TreeSet'],
      correctIndex: 1,
      explanation: 'HashMap gives O(1) average-case get/put and is the right default when ordering isn\'t needed.',
    },
  ],

  revisionSummary: `Default to ArrayList/HashMap unless you specifically need LinkedList's node-level
insert/delete or TreeMap's sorted order. HashMap treeifies large buckets since Java 8 to bound worst-case
lookup. LinkedHashMap + accessOrder is the standard LRU cache building block.`,

  relatedTopics: ['generics', 'java-fundamentals', 'streams-and-lambdas'],

  externalResources: [
    {
      title: 'Java Collections Framework Overview',
      url: 'https://docs.oracle.com/javase/tutorial/collections/',
      source: 'Oracle',
      description: 'Official tutorial covering the full interface hierarchy and implementation trade-offs.',
    },
    {
      title: 'HashMap Source (OpenJDK)',
      url: 'https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java',
      source: 'OpenJDK GitHub',
      description: 'The actual implementation — worth reading once to see treeification and resizing for real.',
    },
  ],
};
