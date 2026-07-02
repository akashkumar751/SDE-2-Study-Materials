import type { Topic } from '@/types/content';

export const heapsPriorityQueue: Topic = {
  slug: 'heaps-priority-queue',
  title: 'Heaps & Priority Queue',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['dsa', 'heap', 'priority-queue', 'top-k'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Heaps power every "top K" and "K-th largest/smallest" style problem, and priority queues are
the standard building block for scheduling and graph algorithms (Dijkstra, Prim's). The core skill being
tested is recognizing when you don't need to fully sort data — you only need the top/bottom K, which a
heap does far more efficiently.`,

  theory: `**Heap fundamentals**: A binary heap is a complete binary tree maintaining the heap property
(min-heap: parent <= children; max-heap: parent >= children), stored efficiently in an array. Insert and
extract-min/max are both O(log n); peek at the min/max is O(1).

**Top-K pattern**: To find the K largest elements among n, you don't need to sort all n (O(n log n)) —
maintain a min-heap of size K, and for each new element, if it's larger than the heap's minimum (the
current Kth largest so far), pop the min and push the new element. This keeps the heap size bounded at K,
giving O(n log K) total — significantly better than O(n log n) when K << n.

**Why a min-heap for "K largest" (not a max-heap)**: A min-heap of size K lets you cheaply check and evict
the smallest of your current top-K candidates in O(log K) — the heap's root is always the weakest member of
your current top-K set, exactly what you need to compare against and evict.

**K-way merge**: Merging K sorted lists efficiently uses a min-heap seeded with the first element of each
list; repeatedly extract the min, then push the next element from that same list — O(N log K) where N is
total elements, much better than merging lists pairwise (O(N*K)).

**Two-heap technique (median maintenance)**: Maintaining a running median of a stream uses a max-heap for
the lower half of numbers seen and a min-heap for the upper half, keeping them balanced in size — the median
is then O(1) to read (either the top of the larger heap, or the average of both tops if equal size), with
O(log n) insertion.`,

  diagram: `flowchart LR
    Stream["Incoming stream of numbers"] --> MaxHeap["Max-Heap\\n(lower half)"]
    Stream --> MinHeap["Min-Heap\\n(upper half)"]
    MaxHeap -->|"top = largest of lower half"| Median["Median\\n(O(1) to read)"]
    MinHeap -->|"top = smallest of upper half"| Median`,

  examples: [
    {
      title: 'Brute force: K largest elements via full sort, O(n log n)',
      language: 'java',
      code: `int[] kLargestBrute(int[] nums, int k) {
    int[] sorted = nums.clone();
    Arrays.sort(sorted); // O(n log n) — sorts the ENTIRE array just to get the top K
    return Arrays.copyOfRange(sorted, sorted.length - k, sorted.length);
}`,
      explanation: 'Sorting the whole array is wasteful when only K elements are actually needed.',
    },
    {
      title: 'Optimal: min-heap of size K, O(n log K)',
      language: 'java',
      code: `int[] kLargestOptimal(int[] nums, int k) {
    PriorityQueue<Integer> minHeap = new PriorityQueue<>(); // natural ordering = min-heap
    for (int num : nums) {
        minHeap.offer(num);
        if (minHeap.size() > k) {
            minHeap.poll(); // evict the current smallest of the top-K candidates
        }
    }
    return minHeap.stream().mapToInt(Integer::intValue).toArray();
}`,
      explanation:
        'The heap never grows beyond size K, so each insertion/eviction is O(log K) instead of O(log n) — a real difference when K is much smaller than n.',
    },
    {
      title: 'Merge K Sorted Lists — heap-based K-way merge',
      language: 'java',
      code: `ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> minHeap = new PriorityQueue<>((a, b) -> a.val - b.val);
    for (ListNode head : lists) {
        if (head != null) minHeap.offer(head);
    }

    ListNode dummy = new ListNode(-1);
    ListNode tail = dummy;
    while (!minHeap.isEmpty()) {
        ListNode smallest = minHeap.poll();
        tail.next = smallest;
        tail = tail.next;
        if (smallest.next != null) minHeap.offer(smallest.next); // push the next node from the SAME list
    }
    return dummy.next;
}
// O(N log K) time (N = total nodes, K = number of lists), O(K) space for the heap.
// Merging pairwise instead would cost O(N*K) — the heap avoids repeatedly re-comparing all K lists.`,
      explanation:
        'The heap always holds one candidate "next smallest" node per list — pulling the true minimum and replacing it with that same list\'s next node is the essence of K-way merge.',
    },
  ],

  productionExample: `The "top-K with a bounded min-heap" pattern is directly used in production for
things like "top 10 slowest queries in the last hour" dashboards — maintaining a bounded heap as new
latency samples arrive is far cheaper than sorting the full sample set on every dashboard refresh.`,

  commonMistakes: [
    'Sorting the entire dataset when only the top/bottom K elements are actually needed.',
    'Using a max-heap instead of a min-heap (or vice versa) for the top-K pattern, inverting the eviction logic.',
    'Not bounding the heap size, letting it grow to n and losing the O(log K) advantage entirely.',
    'Forgetting Java\'s PriorityQueue is a min-heap by default — needing Collections.reverseOrder() for a max-heap.',
  ],

  bestPractices: [
    'Recognize "top K" / "Kth largest" phrasing as a bounded-heap signal instead of reaching for a full sort.',
    'Use a min-heap bounded to size K for "K largest" problems (and the reverse for "K smallest").',
    'Use the two-heap technique for running-median/streaming-median problems.',
    'Use a heap-based K-way merge instead of pairwise merging for combining many sorted lists.',
  ],

  tradeoffs: [
    'Bounded heap (O(n log K), only need K elements) vs full sort (O(n log n), simpler if K is close to n anyway).',
  ],

  interviewQuestions: [
    {
      question: 'How would you find the K largest elements in a stream of n numbers more efficiently than sorting?',
      answer: `Maintain a min-heap bounded to size K. For each incoming number, add it to the heap; if the
heap\'s size exceeds K, remove the minimum (poll()) — this keeps the heap always holding your current best K
candidates, with the heap\'s root being the weakest (smallest) of them, which is exactly what you need to
compare new candidates against. This gives O(n log K) total time and O(K) space, versus O(n log n) time
(and needing to hold all n elements) for a full sort — a significant improvement when K is much smaller
than n, which is the common case for "top 10" style queries against large datasets.`,
      followUps: ['How would you adapt this approach if the data arrives as a continuous stream rather than a fixed array?'],
      companyTags: ['Amazon', 'Microsoft', 'Uber', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Heap: O(log n) insert/extract-min/max, O(1) peek.
- Top-K largest: bounded min-heap of size K, O(n log K) — evict the min when size exceeds K.
- K-way merge: min-heap seeded with each list\'s head, O(N log K).
- Running median: two heaps (max-heap for lower half, min-heap for upper half), O(log n) insert, O(1) median read.
- Java PriorityQueue is a min-heap by default — use Collections.reverseOrder() for max-heap behavior.`,

  flashcards: [
    { front: 'Why use a min-heap (not max-heap) for finding K largest elements?', back: 'The min-heap\'s root is always the weakest of your current top-K candidates — exactly what you compare new elements against for eviction.' },
    { front: 'What is the time complexity of bounded-heap top-K vs full sort?', back: 'Bounded heap: O(n log K). Full sort: O(n log n) — heap wins when K << n.' },
    { front: 'How do you maintain a running median efficiently?', back: 'Two heaps: a max-heap for the lower half and a min-heap for the upper half, kept balanced in size.' },
  ],

  quiz: [
    {
      question: 'Finding the 10 largest elements among 1 million numbers is most efficiently done with:',
      options: ['Sorting all 1 million numbers', 'A min-heap bounded to size 10', 'A max-heap holding all 1 million numbers', 'Linear scan with no auxiliary structure'],
      correctIndex: 1,
      explanation: 'A min-heap bounded to size K=10 gives O(n log K) time and O(K) space, far better than a full O(n log n) sort.',
    },
  ],

  revisionSummary: `Heaps give O(log n) insert/extract for maintaining ordered candidates efficiently.
Use a bounded min-heap for top-K problems, a heap for K-way merges, and two heaps for streaming median
maintenance — all avoiding a full sort when only partial ordering information is actually needed.`,

  relatedTopics: ['arrays-and-strings', 'graphs-dfs-bfs', 'shortest-path'],

  externalResources: [
    { title: 'Heap (Priority Queue) Problems', url: 'https://leetcode.com/tag/heap-priority-queue/', source: 'LeetCode', description: 'Practice set for top-K and heap-based problems.' },
  ],
};
