import type { Topic } from '@/types/content';

export const arraysAndStrings: Topic = {
  slug: 'arrays-and-strings',
  title: 'Arrays & Strings',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'beginner',
  estimatedReadMinutes: 20,
  tags: ['dsa', 'arrays', 'strings'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Arrays and strings are the substrate almost every other DSA pattern builds on top of — most
"pattern" topics (two pointer, sliding window, prefix sums) are really just specific techniques applied to
array/string problems. This topic covers the foundational techniques that don't fit neatly into a named
pattern: prefix sums, in-place manipulation, and string-specific gotchas.`,

  theory: `**Prefix sums**: Precompute cumulative sums so any range-sum query becomes O(1) instead of O(n) —
prefix[i] = sum of elements[0..i-1], and sum(i, j) = prefix[j+1] - prefix[i]. The single highest-leverage
technique for "range sum" style problems.

**In-place manipulation**: Many array problems (remove duplicates, move zeroes) can be solved O(1) extra
space using a slow/fast pointer to overwrite the array in place, avoiding an O(n) auxiliary array.

**String immutability (Java-specific)**: Since Java Strings are immutable, repeated concatenation in a
loop is O(n²) — use StringBuilder for any string-building loop (see [[java-fundamentals]]).

**Character frequency via arrays**: For lowercase-only alphabets, a fixed-size int[26] array is often
faster and simpler than a HashMap<Character, Integer> for frequency counting — avoids hashing overhead
entirely.

**Common gotchas**: Off-by-one errors in loop bounds, not handling empty-array/single-element edge cases,
and integer overflow when summing large arrays (use long for sums of int arrays that could exceed
Integer.MAX_VALUE).`,

  diagram: `flowchart LR
    Arr["[2, 4, 1, 5, 3]"] --> Prefix["prefix = [0, 2, 6, 7, 12, 15]"]
    Prefix -->|"sum(1,3) = prefix[4]-prefix[1]"| Result["7 + 1 + 5 = 13... = prefix[4]-prefix[1] = 12-2 = 10"]`,

  examples: [
    {
      title: 'Brute force: range sum query recomputed every time',
      language: 'java',
      code: `int rangeSum(int[] arr, int i, int j) { // O(n) per query
    int sum = 0;
    for (int k = i; k <= j; k++) sum += arr[k];
    return sum;
}`,
      explanation: 'Correct, but O(n) per query — if there are Q queries, total cost is O(n * Q).',
    },
    {
      title: 'Optimal: prefix sum array, O(1) per query after O(n) preprocessing',
      language: 'java',
      code: `int[] buildPrefix(int[] arr) {
    int[] prefix = new int[arr.length + 1];
    for (int i = 0; i < arr.length; i++) {
        prefix[i + 1] = prefix[i] + arr[i];
    }
    return prefix;
}

int rangeSum(int[] prefix, int i, int j) { // O(1) per query
    return prefix[j + 1] - prefix[i];
}`,
      explanation:
        'O(n) one-time preprocessing, then every subsequent range-sum query is O(1) — a huge win when there are many queries against the same array.',
    },
    {
      title: 'Maximum Subarray Sum — brute force O(n²)',
      language: 'java',
      code: `int maxSubArrayBrute(int[] nums) {
    int maxSum = Integer.MIN_VALUE;
    for (int i = 0; i < nums.length; i++) {
        int sum = 0;
        for (int j = i; j < nums.length; j++) {
            sum += nums[j];
            maxSum = Math.max(maxSum, sum);
        }
    }
    return maxSum;
}`,
      explanation: 'Checks every contiguous subarray explicitly — O(n²) time.',
    },
    {
      title: "Maximum Subarray Sum — Kadane's Algorithm, O(n)",
      language: 'java',
      code: `int maxSubArrayOptimal(int[] nums) {
    int maxSum = nums[0];
    int currentSum = nums[0];
    for (int i = 1; i < nums.length; i++) {
        // Either extend the previous subarray, or start fresh at nums[i] —
        // never worth extending a subarray whose running sum has gone negative.
        currentSum = Math.max(nums[i], currentSum + nums[i]);
        maxSum = Math.max(maxSum, currentSum);
    }
    return maxSum;
}
// O(n) time, O(1) space. Dry run on [-2,1,-3,4,-1,2,1,-5,4]:
// currentSum tracks 4,-1,2,1 -> maxSum settles at 6 (subarray [4,-1,2,1]).`,
      explanation:
        "Kadane's algorithm is a single-pass DP in disguise: dp[i] = max(nums[i], dp[i-1] + nums[i]), tracked with O(1) space since only the previous state is needed.",
    },
  ],

  productionExample: `Prefix-sum-style precomputation is the same underlying idea behind materialized
running-total columns in analytics dashboards (e.g. cumulative AUM over time) — precompute once, answer
range queries instantly instead of re-aggregating from raw data on every request.`,

  commonMistakes: [
    'Recomputing a range sum/aggregate from scratch on every query instead of precomputing a prefix array.',
    'Using String concatenation with + inside a loop instead of StringBuilder.',
    'Off-by-one errors in prefix array indexing (forgetting prefix has length n+1, not n).',
    'Not considering integer overflow when summing potentially large arrays.',
  ],

  bestPractices: [
    'Reach for prefix sums whenever a problem involves many range-sum/range-aggregate queries against a static array.',
    'Use StringBuilder for any string-building loop in Java.',
    'Use a fixed-size frequency array instead of a HashMap when the alphabet is small and known (e.g. lowercase letters).',
    'Always consider empty-array and single-element edge cases explicitly.',
  ],

  tradeoffs: [
    'Prefix sums (O(1) queries, O(n) preprocessing and extra space) vs recomputing each query (no preprocessing, but O(n) per query) — worth it whenever there are more than ~O(1) queries against the same static data.',
  ],

  interviewQuestions: [
    {
      question: 'How would you answer many range-sum queries against the same array efficiently?',
      answer: `Precompute a prefix sum array once in O(n): prefix[i] holds the sum of all elements before
index i. Any range sum from index i to j (inclusive) is then prefix[j+1] - prefix[i], answerable in O(1)
per query after the O(n) preprocessing — turning what would be O(n) per query (and O(n*Q) total for Q
queries) into O(n + Q) total.`,
      followUps: ['How would you extend this to handle 2D range-sum queries (a submatrix sum)?', 'What if the array can be updated between queries — does prefix sum still work efficiently?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Prefix sum: O(n) preprocessing, O(1) range-sum queries. sum(i,j) = prefix[j+1] - prefix[i].
- Use StringBuilder for string-building loops (Java Strings are immutable).
- Fixed-size int[26] array often beats HashMap for lowercase-letter frequency counting.
- Watch for integer overflow on large-array sums; use long where needed.`,

  flashcards: [
    { front: 'How do you compute a range sum in O(1) after preprocessing?', back: 'Build a prefix sum array; sum(i,j) = prefix[j+1] - prefix[i].' },
    { front: 'Why use StringBuilder instead of String + in a loop?', back: 'Java Strings are immutable — each concatenation creates a new object, making a loop O(n²) instead of O(n).' },
  ],

  quiz: [
    {
      question: 'After building a prefix sum array, what is the time complexity of a single range-sum query?',
      options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
      correctIndex: 2,
      explanation: 'A prefix sum array reduces any range-sum query to a single subtraction, O(1) per query.',
    },
  ],

  revisionSummary: `Prefix sums turn O(n)-per-query range sums into O(1) after O(n) preprocessing. Use
StringBuilder for string-building loops. Fixed-size frequency arrays beat HashMaps for small alphabets.`,

  relatedTopics: ['two-pointer-sliding-window', 'hashmap-patterns', 'intervals'],

  externalResources: [
    { title: 'Array Problems', url: 'https://leetcode.com/tag/array/', source: 'LeetCode', description: 'Practice set for array-based problems, sortable by difficulty.' },
  ],
};
