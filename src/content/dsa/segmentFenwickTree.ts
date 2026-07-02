import type { Topic } from '@/types/content';

export const segmentFenwickTree: Topic = {
  slug: 'segment-fenwick-tree',
  title: 'Segment Tree & Fenwick Tree',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['dsa', 'segment-tree', 'fenwick-tree', 'bit'],
  companies: ['Amazon', 'Google', 'Microsoft'],

  overview: `Segment trees and Fenwick trees (Binary Indexed Trees) solve the "range query + point/range
update" problem — something a plain prefix sum array (see [[arrays-and-strings]]) can't do efficiently once
UPDATES are involved, since updating a prefix sum array requires recomputing every subsequent prefix.`,

  theory: `**Why prefix sums aren't enough**: A prefix sum array gives O(1) range-sum queries, but updating
a single element requires updating every prefix sum after it — O(n) per update. If a problem needs BOTH
frequent range queries AND frequent updates, prefix sums no longer work efficiently.

**Fenwick Tree (Binary Indexed Tree)**: A clever, compact structure using the binary representation of
indices to support both point update and prefix-sum query in O(log n), using only O(n) extra space and a
surprisingly small amount of code (each operation is a loop that adds/subtracts the lowest set bit). Simpler
to implement than a segment tree, but limited to associative, invertible operations (like sum) — less
flexible for range-min/max queries.

**Segment Tree**: A binary tree where each node represents the aggregate (sum, min, max, etc.) of a range
of the array; leaves represent individual elements. Both range query and point/range update are O(log n).
More flexible than a Fenwick tree (works for any associative operation, including non-invertible ones like
min/max), at the cost of more code and roughly 2x the memory.

**When to choose which**:
- Need range SUM with point updates -> Fenwick tree (simpler, less code).
- Need range MIN/MAX, or more complex range operations (range updates with lazy propagation) -> Segment
  tree (more general).
- No updates at all, just queries against a static array -> plain prefix sum array (simplest, no need for
  either tree structure).`,

  diagram: `flowchart TB
    Root["Segment Tree Root\\n(aggregate of [0,7])"] --> Left["[0,3]"]
    Root --> Right["[4,7]"]
    Left --> LL["[0,1]"]
    Left --> LR["[2,3]"]
    Right --> RL["[4,5]"]
    Right --> RR["[6,7]"]`,

  examples: [
    {
      title: 'Fenwick Tree — point update and prefix sum query in O(log n)',
      language: 'java',
      code: `class FenwickTree {
    private final int[] tree; // 1-indexed internally

    FenwickTree(int n) { tree = new int[n + 1]; }

    void update(int i, int delta) { // add delta at position i (1-indexed)
        for (; i < tree.length; i += i & (-i)) { // move to next index covering this position
            tree[i] += delta;
        }
    }

    int prefixSum(int i) { // sum of elements [1..i]
        int sum = 0;
        for (; i > 0; i -= i & (-i)) { // move to the parent range
            sum += tree[i];
        }
        return sum;
    }

    int rangeSum(int l, int r) { return prefixSum(r) - prefixSum(l - 1); }
}`,
      explanation:
        'i & (-i) isolates the lowest set bit, which determines exactly which "ranges" each index in the Fenwick tree is responsible for — this compact bit trick is what gives both operations O(log n) with minimal code.',
    },
    {
      title: 'Segment Tree — range minimum query with point update',
      language: 'java',
      code: `class SegmentTree {
    private final int[] tree;
    private final int n;

    SegmentTree(int[] arr) {
        n = arr.length;
        tree = new int[4 * n]; // 4n is a safe upper bound for a complete binary tree over n leaves
        build(arr, 1, 0, n - 1);
    }

    private void build(int[] arr, int node, int lo, int hi) {
        if (lo == hi) { tree[node] = arr[lo]; return; }
        int mid = (lo + hi) / 2;
        build(arr, 2 * node, lo, mid);
        build(arr, 2 * node + 1, mid + 1, hi);
        tree[node] = Math.min(tree[2 * node], tree[2 * node + 1]);
    }

    void update(int index, int value) { update(1, 0, n - 1, index, value); }

    private void update(int node, int lo, int hi, int index, int value) {
        if (lo == hi) { tree[node] = value; return; }
        int mid = (lo + hi) / 2;
        if (index <= mid) update(2 * node, lo, mid, index, value);
        else update(2 * node + 1, mid + 1, hi, index, value);
        tree[node] = Math.min(tree[2 * node], tree[2 * node + 1]); // recompute on the way back up
    }

    int queryMin(int l, int r) { return query(1, 0, n - 1, l, r); }

    private int query(int node, int lo, int hi, int l, int r) {
        if (r < lo || hi < l) return Integer.MAX_VALUE; // no overlap
        if (l <= lo && hi <= r) return tree[node]; // total overlap
        int mid = (lo + hi) / 2; // partial overlap — recurse both halves
        return Math.min(query(2 * node, lo, mid, l, r), query(2 * node + 1, mid + 1, hi, l, r));
    }
}
// Both update() and query() are O(log n): each recurses down one root-to-leaf
// path (query visits at most two such paths, still O(log n) total).`,
      explanation:
        'Swapping the aggregate function (Math.min here vs sum for a Fenwick tree) is the whole reason segment trees are more general — the same build/update/query shape works for min, max, GCD, or any associative operation, which a Fenwick tree cannot do for non-invertible operations like min/max.',
    },
  ],

  productionExample: `Range-query-with-updates is a common pattern in analytics/leaderboard systems where
you need "sum/count of events in a range" that must reflect NEW events arriving continuously — a Fenwick
tree lets both the update (new event arrives) and the query (range aggregate) stay fast, which a
recompute-from-scratch or plain-prefix-sum approach couldn't sustain under frequent updates.`,

  commonMistakes: [
    'Using a plain prefix sum array for a problem that also requires frequent updates, causing O(n) per update.',
    'Choosing a Fenwick tree for range MIN/MAX queries, where it doesn\'t naturally apply (Fenwick trees work best for invertible operations like sum).',
    'Off-by-one errors from mixing 0-indexed and 1-indexed conventions (Fenwick trees are conventionally 1-indexed internally).',
    'Reaching for a segment tree/Fenwick tree when the problem has NO updates at all — a simple prefix sum array would suffice with less code.',
  ],

  bestPractices: [
    'Use a plain prefix sum array when there are no updates — simplest possible solution for that case.',
    'Use a Fenwick tree for range-sum queries combined with point updates — simpler than a segment tree for this specific case.',
    'Use a segment tree for range min/max or when you need more general range-update capabilities (with lazy propagation).',
    'Be consistent about 0-indexed vs 1-indexed conventions, since Fenwick trees are conventionally implemented 1-indexed.',
  ],

  tradeoffs: [
    'Fenwick tree (simpler, less code, but limited to invertible/associative operations like sum) vs segment tree (more general, supports min/max/range updates, more code and memory).',
    'Either tree structure (O(log n) query+update) vs plain prefix sum (O(1) query, but O(n) update) — choose based on whether updates are actually needed.',
  ],

  interviewQuestions: [
    {
      question: 'You need to support both range-sum queries and point updates on an array efficiently. Why won\'t a plain prefix sum array work, and what would you use instead?',
      answer: `A prefix sum array gives O(1) range-sum queries, but updating a single element requires
recomputing every prefix sum from that index onward — O(n) per update in the worst case, since the array
represents CUMULATIVE sums that all shift when one element changes. A Fenwick tree (Binary Indexed Tree)
solves this by representing the array as a set of overlapping ranges determined by each index\'s binary
representation, so both point update and prefix-sum query become O(log n) — a much better fit when both
operations happen frequently, at the cost of prefix sum's simpler O(1) query.`,
      followUps: ['When would you choose a segment tree over a Fenwick tree for this same kind of problem?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Plain prefix sum: O(1) query, O(n) update — use only when there are no updates.
- Fenwick tree: O(log n) query AND update, for sum-like (invertible) operations. Uses i & (-i) bit trick.
- Segment tree: O(log n) query AND update, general (works for min/max, range updates with lazy propagation).
- Choose Fenwick for simplicity with sums; segment tree for generality (min/max, range updates).`,

  flashcards: [
    { front: 'Why doesn\'t a plain prefix sum array work well with frequent updates?', back: 'Updating one element requires recomputing every subsequent prefix sum — O(n) per update.' },
    { front: 'Fenwick tree vs segment tree — when to choose each?', back: 'Fenwick: simpler, for sum-like range queries with point updates. Segment tree: more general, for min/max or complex range updates.' },
  ],

  quiz: [
    {
      question: 'What is the time complexity of both query and update operations on a Fenwick tree or segment tree?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'Both structures achieve O(log n) for range query and point/range update, unlike a plain prefix sum array\'s O(n) update cost.',
    },
  ],

  revisionSummary: `Use a Fenwick tree or segment tree when a problem needs BOTH range queries AND
updates efficiently — plain prefix sums only handle the query side well. Fenwick trees are simpler for
sum-like operations; segment trees generalize to min/max and range updates.`,

  relatedTopics: ['arrays-and-strings', 'trees-and-bst', 'bit-manipulation'],

  externalResources: [
    { title: 'Segment Tree Problems', url: 'https://leetcode.com/tag/segment-tree/', source: 'LeetCode', description: 'Practice set for range-query-with-update problems.' },
  ],
};
