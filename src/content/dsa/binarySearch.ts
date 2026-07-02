import type { Topic } from '@/types/content';

export const binarySearch: Topic = {
  slug: 'binary-search',
  title: 'Binary Search',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['dsa', 'binary-search'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Binary search is deceptively simple to state and notoriously easy to get subtly wrong
(off-by-one bugs, infinite loops) — and its real power in interviews is recognizing it applies far beyond
"search a sorted array," to any problem with a monotonic (search-space-halving) property, including
"binary search on the answer" for optimization problems.`,

  theory: `**The core requirement**: Binary search works on any search space with a monotonic property —
a boolean condition that's false for a prefix of the space and true for the rest (or vice versa), so
checking the midpoint always tells you which half to discard. A sorted array is the most obvious example,
but "binary search on the answer" applies this same idea to a range of possible answers (e.g. "minimum
capacity needed to ship packages within D days" — as capacity increases, feasibility flips from false to
true at some threshold).

**Classic pitfalls**: Integer overflow computing mid = (low + high) / 2 for very large indices — use
mid = low + (high - low) / 2 instead. Off-by-one errors in loop condition (low <= high vs low < high) and
in how low/high update (mid vs mid+1/mid-1) depending on whether you're searching for exact match,
first/last occurrence, or an insertion point.

**Variants**:
- **Exact match**: standard binary search, returns the index or -1.
- **First/last occurrence** (with duplicates): after finding a match, keep searching the same half to find
  the boundary, rather than returning immediately.
- **Search insertion point**: find where an element WOULD be inserted to keep the array sorted (used in
  Collections.binarySearch's negative-return convention, and in "lower bound"/"upper bound" style problems).
- **Binary search on the answer**: define a feasibility check function, then binary search over the range
  of possible answers to find the threshold where feasibility flips.`,

  diagram: `flowchart LR
    Space["Sorted search space\\n[low ... high]"] --> Mid["Check mid"]
    Mid -->|"condition true"| Right["Discard right half\\n(or left, depending on direction)"]
    Mid -->|"condition false"| Left["Discard the other half"]
    Right --> Repeat["Repeat on remaining half"]
    Left --> Repeat`,

  examples: [
    {
      title: 'Standard binary search — avoiding the overflow and off-by-one pitfalls',
      language: 'java',
      code: `int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2; // avoids overflow vs (low + high) / 2
        if (arr[mid] == target) return mid;
        else if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1; // not found
}`,
    },
    {
      title: 'Binary search on the answer: minimum capacity to ship packages within D days',
      language: 'java',
      code: `int shipWithinDays(int[] weights, int days) {
    int low = Arrays.stream(weights).max().getAsInt(); // min possible: largest single package
    int high = Arrays.stream(weights).sum();            // max possible: ship everything in one day

    while (low < high) {
        int mid = low + (high - low) / 2;
        if (daysNeeded(weights, mid) <= days) {
            high = mid; // mid capacity works — try to do better (search left half)
        } else {
            low = mid + 1; // mid capacity insufficient — need more capacity
        }
    }
    return low;
}

int daysNeeded(int[] weights, int capacity) {
    int days = 1, currentLoad = 0;
    for (int w : weights) {
        if (currentLoad + w > capacity) { days++; currentLoad = 0; }
        currentLoad += w;
    }
    return days;
}`,
      explanation:
        'This isn\'t searching an array at all — it\'s binary searching over the RANGE OF POSSIBLE ANSWERS (capacity values), using a feasibility check (daysNeeded) that\'s monotonic: higher capacity always needs fewer or equal days.',
    },
    {
      title: 'Find First and Last Position — boundary search with duplicates',
      language: 'java',
      code: `int[] searchRange(int[] nums, int target) {
    return new int[]{ findBound(nums, target, true), findBound(nums, target, false) };
}

private int findBound(int[] nums, int target, boolean findFirst) {
    int low = 0, high = nums.length - 1, result = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) {
            result = mid; // record a match, but KEEP SEARCHING the same side for a tighter bound
            if (findFirst) high = mid - 1; else low = mid + 1;
        } else if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return result;
}
// O(log n) time — two binary searches, not a linear scan once the target is found.`,
      explanation:
        'The trick is not stopping at the first match: after recording it, keep narrowing toward the same side (left for the first occurrence, right for the last) instead of returning immediately.',
    },
  ],

  productionExample: `"Binary search on the answer" generalizes directly to capacity-planning style
production questions — e.g. finding the minimum number of servers needed to handle a given load within an
SLA, by binary searching over server counts and checking feasibility (simulated or estimated latency) at
each candidate count, rather than exhaustively testing every possible count.`,

  commonMistakes: [
    'Computing mid as (low + high) / 2, risking integer overflow for very large indices.',
    'Using the wrong loop condition (low <= high vs low < high) for the specific variant being solved, causing infinite loops or missed elements.',
    'Not recognizing "binary search on the answer" applicability for optimization problems phrased as "minimum/maximum X such that condition Y holds."',
    'Off-by-one errors when searching for first/last occurrence with duplicate values.',
  ],

  bestPractices: [
    'Always compute mid as low + (high - low) / 2 to avoid overflow.',
    'Be deliberate about loop condition and boundary updates based on the specific variant (exact match vs first/last occurrence vs insertion point).',
    'Recognize monotonic feasibility conditions in optimization problems as a "binary search on the answer" opportunity.',
    'Test binary search implementations against edge cases: empty array, single element, target not present, duplicates.',
  ],

  tradeoffs: [
    'Binary search (O(log n), requires sorted/monotonic structure) vs linear scan (O(n), works on any unsorted structure) — always prefer binary search when the monotonic property holds.',
  ],

  interviewQuestions: [
    {
      question: 'A problem asks for the minimum value of X such that some condition holds, and you can check the condition for a given X in reasonable time. How would you approach it?',
      answer: `This is a strong signal for "binary search on the answer": instead of searching an array,
binary search over the range of possible values of X. The key requirement is that the condition must be
monotonic with respect to X — if it holds for some value, it holds for all values on one side of it (e.g.
"is capacity C sufficient" becomes more true as C increases). Define a feasibility-check function, then
binary search the range [minPossibleX, maxPossibleX], narrowing based on whether the midpoint value
satisfies the condition, until convergence on the minimum (or maximum) X where the condition first holds.`,
      followUps: ['How do you verify a problem\'s condition is actually monotonic before applying this technique?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Binary search requires a monotonic (halving) property, not necessarily a literal sorted array.
- mid = low + (high - low) / 2 — avoids overflow.
- Exact match, first/last occurrence, and insertion point each need slightly different loop/boundary logic.
- "Minimum/maximum X such that condition holds" -> binary search on the answer, using a feasibility check function.`,

  flashcards: [
    { front: 'Why compute mid as low + (high - low) / 2 instead of (low + high) / 2?', back: 'Avoids integer overflow when low and high are both very large.' },
    { front: 'What is "binary search on the answer"?', back: 'Binary searching over a range of POSSIBLE ANSWERS using a monotonic feasibility check, not over a literal array.' },
    { front: 'What problem phrasing signals binary search on the answer?', back: '"Minimum/maximum X such that condition Y holds," where feasibility is monotonic in X.' },
  ],

  quiz: [
    {
      question: 'What property must a search space have for binary search to apply, beyond just being an array?',
      options: ['It must contain only integers', 'It must have a monotonic (halving) property for the condition being checked', 'It must be exactly sorted numerically', 'It must have fewer than 1000 elements'],
      correctIndex: 1,
      explanation: 'Binary search generalizes to any space with a monotonic feasibility condition, not just literal sorted arrays.',
    },
  ],

  revisionSummary: `Binary search requires a monotonic property, not necessarily a sorted array. Avoid
overflow with mid = low + (high-low)/2. Recognize "minimum/maximum X such that condition holds" as binary
search on the answer, using a feasibility check function.`,

  relatedTopics: ['arrays-and-strings', 'trees-and-bst'],

  externalResources: [
    { title: 'Binary Search Problems', url: 'https://leetcode.com/tag/binary-search/', source: 'LeetCode', description: 'Includes both classic search and "binary search on the answer" problems.' },
  ],
};
