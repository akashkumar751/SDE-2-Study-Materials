import type { Topic } from '@/types/content';

export const twoPointerSlidingWindow: Topic = {
  slug: 'two-pointer-sliding-window',
  title: 'Two Pointer & Sliding Window',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['dsa', 'two-pointer', 'sliding-window'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Two pointer and sliding window are the go-to techniques for reducing an O(n²) brute-force
subarray/substring scan to O(n) by avoiding redundant re-examination of elements — extremely common in
interviews because the pattern-recognition signal ("contiguous subarray/substring satisfying a condition")
is very learnable.`,

  theory: `**Two pointer (opposite ends)**: Two pointers starting at opposite ends of a sorted array,
moving inward based on a comparison — classic for "find a pair/triplet with a target sum" in a sorted
array, since moving the low pointer up increases the sum and moving the high pointer down decreases it,
letting you navigate toward the target without rechecking every pair.

**Two pointer (same direction / fast-slow)**: Both pointers move forward, one faster than the other —
used for cycle detection (Floyd's algorithm), removing duplicates in place, or finding the middle of a
linked list.

**Sliding window (fixed size)**: Maintain a window of exactly K elements, sliding it one position at a
time — add the new element entering the window, remove the one leaving it, updating an aggregate (sum,
max, frequency count) incrementally rather than recomputing from scratch each time.

**Sliding window (variable size)**: Expand the window (move right pointer) while a condition holds, shrink
it (move left pointer) when the condition is violated — used for "longest/shortest subarray/substring
satisfying property X" problems (e.g. longest substring without repeating characters).

**The key efficiency insight**: Both patterns avoid the brute-force approach of re-examining a subarray/
substring from scratch for every starting position — instead, they incrementally update state as the
window/pointers move, doing O(1) amortized work per step instead of O(k) work per window.`,

  diagram: `flowchart LR
    subgraph Window["Sliding Window (variable size)"]
        L["left pointer"] --> Mid["window contents"]
        Mid --> R["right pointer"]
    end
    R -->|"expand: condition still holds"| R2["right++"]
    L -->|"shrink: condition violated"| L2["left++"]`,

  examples: [
    {
      title: 'Brute force: longest substring without repeating characters, O(n²) or worse',
      language: 'java',
      code: `int lengthOfLongestSubstringBrute(String s) {
    int maxLen = 0;
    for (int i = 0; i < s.length(); i++) {
        Set<Character> seen = new HashSet<>();
        for (int j = i; j < s.length(); j++) {
            if (seen.contains(s.charAt(j))) break;
            seen.add(s.charAt(j));
            maxLen = Math.max(maxLen, j - i + 1);
        }
    }
    return maxLen;
}`,
      explanation: 'Re-examines substrings starting at every position from scratch — O(n²) in the worst case.',
    },
    {
      title: 'Optimal: variable-size sliding window, O(n)',
      language: 'java',
      code: `int lengthOfLongestSubstringOptimal(String s) {
    Map<Character, Integer> lastSeenIndex = new HashMap<>();
    int maxLen = 0, left = 0;

    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (lastSeenIndex.containsKey(c) && lastSeenIndex.get(c) >= left) {
            left = lastSeenIndex.get(c) + 1; // shrink window past the repeated character
        }
        lastSeenIndex.put(c, right);
        maxLen = Math.max(maxLen, right - left + 1);
    }
    return maxLen;
}`,
      explanation:
        'Each character is visited at most twice (once by right, once when left jumps past it) — O(n) total instead of O(n²), by never re-scanning from a stale starting position.',
    },
    {
      title: 'Container With Most Water — opposite-ends two pointer',
      language: 'java',
      code: `int maxArea(int[] height) {
    int left = 0, right = height.length - 1;
    int maxArea = 0;

    while (left < right) {
        int width = right - left;
        int area = Math.min(height[left], height[right]) * width;
        maxArea = Math.max(maxArea, area);

        // Always move the pointer at the SHORTER line — moving the taller one
        // can only decrease width without any chance of increasing the limiting height.
        if (height[left] < height[right]) left++;
        else right--;
    }
    return maxArea;
}
// O(n) time, O(1) space — vs O(n^2) checking every pair of lines.`,
      explanation:
        'The key insight for opposite-ends two pointer here: moving the shorter line is the only move that could possibly improve the area, since width only shrinks either way.',
    },
  ],

  productionExample: `The sliding-window "maintain running aggregate as the window moves" pattern
directly mirrors real production rate-limiting logic (see [[rate-limiter]]'s sliding window algorithm) —
the same technique for efficiently tracking "how many events in the last N seconds" without rescanning the
entire event history on every check.`,

  commonMistakes: [
    'Re-scanning the window from scratch on every step instead of incrementally updating an aggregate.',
    'Forgetting to shrink the window correctly when a variable-size window\'s condition is violated (off-by-one on the left pointer).',
    'Using two pointers on an unsorted array where the opposite-ends technique requires sortedness to work correctly.',
    'Not resetting/updating auxiliary state (like lastSeenIndex) correctly when the window shrinks.',
  ],

  bestPractices: [
    'Recognize the pattern signal: "contiguous subarray/substring" + "satisfying some condition" strongly suggests sliding window.',
    'For sorted-array pair/triplet-sum problems, reach for opposite-ends two pointer before considering a nested loop.',
    'Maintain aggregates (sums, frequency maps) incrementally as the window moves, rather than recomputing from scratch.',
  ],

  tradeoffs: [
    'Two pointer/sliding window (O(n), but requires sortedness or a specific problem shape) vs brute force (O(n²) or worse, but no such requirements) — always prefer the pattern when the problem shape fits.',
  ],

  interviewQuestions: [
    {
      question: 'How do you recognize when a problem calls for sliding window versus two pointer, versus neither?',
      answer: `Sliding window fits when you\'re looking for a contiguous subarray/substring satisfying
some condition (longest, shortest, or count of such subarrays) — the window expands and shrinks based on
whether the condition holds. Two pointer (opposite ends) fits sorted-array problems looking for pairs/
triplets matching a target relationship, since moving each pointer predictably increases or decreases the
computed value. Neither fits well when the problem requires non-contiguous elements, or when there\'s no
monotonic relationship the pointers can exploit — those cases usually need a different pattern (DP,
hashing, or a graph/tree traversal) instead.`,
      followUps: ['Walk through why the two-pointer technique requires the array to be sorted for the pair-sum problem specifically.'],
      companyTags: ['Amazon', 'Google', 'Microsoft', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Two pointer (opposite ends): sorted array, pair/triplet sum problems.
- Two pointer (fast/slow): cycle detection, linked list middle, in-place dedup.
- Sliding window (fixed size): maintain exactly K elements, incrementally update aggregate.
- Sliding window (variable size): expand while condition holds, shrink when violated — longest/shortest subarray problems.
- Key insight: incrementally update state instead of re-scanning the window from scratch.`,

  flashcards: [
    { front: 'When does opposite-ends two pointer apply?', back: 'Sorted array, pair/triplet-sum-style problems — moving each pointer predictably changes the computed value.' },
    { front: 'What signals a variable-size sliding window problem?', back: '"Longest/shortest contiguous subarray/substring satisfying condition X."' },
    { front: 'What is the key efficiency insight of these patterns?', back: 'Incrementally update state as the window/pointers move, instead of re-scanning from scratch at every position.' },
  ],

  quiz: [
    {
      question: 'What is the time complexity of the optimal sliding-window solution for "longest substring without repeating characters"?',
      options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'],
      correctIndex: 2,
      explanation: 'Each character is visited at most twice across the whole scan, giving O(n) total time.',
    },
  ],

  revisionSummary: `Sliding window and two pointer avoid re-scanning by incrementally updating state as
pointers/windows move, turning O(n²) brute force into O(n). Recognize the pattern: sorted-array pair-sum ->
opposite-ends two pointer; contiguous subarray/substring condition -> sliding window.`,

  relatedTopics: ['arrays-and-strings', 'hashmap-patterns', 'rate-limiter'],

  externalResources: [
    { title: 'Sliding Window Problems', url: 'https://leetcode.com/tag/sliding-window/', source: 'LeetCode', description: 'Practice set for sliding window problems.' },
    { title: 'Two Pointers Problems', url: 'https://leetcode.com/tag/two-pointers/', source: 'LeetCode', description: 'Practice set for two-pointer problems.' },
  ],
};
