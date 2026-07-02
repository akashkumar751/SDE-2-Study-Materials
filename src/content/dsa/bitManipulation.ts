import type { Topic } from '@/types/content';

export const bitManipulation: Topic = {
  slug: 'bit-manipulation',
  title: 'Bit Manipulation',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['dsa', 'bit-manipulation'],
  companies: ['Amazon', 'Microsoft', 'Google'],

  overview: `Bit manipulation problems test comfort with low-level operations that are rarely used
day-to-day but occasionally unlock elegant O(1)-space, single-pass solutions where the "obvious" approach
needs extra memory — a good signal of comfort with how numbers are actually represented.`,

  theory: `**Core operations**: AND (&) — both bits 1; OR (|) — either bit 1; XOR (^) — exactly one bit 1
(bits differ); NOT (~) — flips all bits; shifts (<<, >>) — multiply/divide by powers of 2.

**XOR's special properties**: x ^ x = 0 (anything XORed with itself cancels out), x ^ 0 = x (identity),
and XOR is commutative/associative — order doesn't matter. This is why XOR solves "find the single number
that appears once while everything else appears twice": XOR-ing the entire array cancels every paired
value, leaving only the unpaired one.

**Isolating the lowest set bit**: n & (-n) isolates the lowest set (1) bit of n — the basis of the Fenwick
tree's index-traversal logic (see [[segment-fenwick-tree]]) and of Brian Kernighan's algorithm for counting
set bits.

**Brian Kernighan's algorithm**: n & (n - 1) clears the lowest set bit of n. Repeating this until n becomes
0 counts the number of set bits in O(number of set bits) instead of O(number of bits total) — faster than
checking every bit position individually when the number of set bits is small.

**Bit masks for state/subset representation**: A single integer can represent a set of up to 32 (or 64)
boolean flags/subset membership — checking, setting, and clearing a specific bit (via &, |, and ~
respectively) is O(1), which is why bitmasking is common in DP-over-subsets problems (see
[[dynamic-programming]]) representing "which items have been used so far" as a single integer instead of a
boolean array.

**Common gotchas**: Signed vs unsigned right shift in Java (>> is arithmetic/sign-extending, >>> is
logical/zero-filling) — using the wrong one on a negative number gives a very different, often unintended
result.`,

  diagram: `flowchart LR
    Arr["[4, 1, 2, 1, 2]"] --> XOR["4^1^2^1^2"]
    XOR --> Cancel["1^1=0, 2^2=0"]
    Cancel --> Result["Remaining: 4 (the single number)"]`,

  examples: [
    {
      title: 'Find the single number appearing once (all others appear twice) using XOR',
      language: 'java',
      code: `int singleNumber(int[] nums) {
    int result = 0;
    for (int num : nums) {
        result ^= num; // every paired value cancels out (x ^ x = 0); identity (x ^ 0 = x) leaves the unpaired one
    }
    return result;
}
// O(n) time, O(1) space — no HashMap/HashSet needed at all.`,
    },
    {
      title: "Brian Kernighan's algorithm — count set bits in O(set bits), not O(total bits)",
      language: 'java',
      code: `int countSetBits(int n) {
    int count = 0;
    while (n != 0) {
        n = n & (n - 1); // clears the lowest set bit each iteration
        count++;
    }
    return count;
}`,
      explanation:
        'n - 1 flips all bits after (and including) the lowest set bit; ANDing with the original n clears exactly that lowest set bit, so the loop runs exactly as many times as there are set bits — not once per total bit position.',
    },
    {
      title: 'Counting Bits for every number 0..n — bit tricks combined with DP',
      language: 'java',
      code: `int[] countBits(int n) {
    int[] dp = new int[n + 1];
    for (int i = 1; i <= n; i++) {
        // dp[i] = dp[i >> 1] + (i & 1): drop the lowest bit (i >> 1), reuse its
        // already-computed set-bit count, then add back 1 if the dropped bit was set.
        dp[i] = dp[i >> 1] + (i & 1);
    }
    return dp;
}
// O(n) total for ALL n answers — calling Brian Kernighan's per-number would be
// O(n log n); this reuses each smaller subproblem's answer exactly once, like any DP.`,
      explanation:
        'This is the bit-manipulation topic and the DP topic (see [[dynamic-programming]]) meeting directly: i >> 1 is always a strictly smaller, already-solved subproblem, so instead of recomputing set bits from scratch for every i, each answer is built in O(1) from one already-known smaller answer.',
    },
  ],

  productionExample: `Bitmask-based feature flags (a single integer or long representing which of up to
32/64 features are enabled for a user) is a real production use of the "bits as a compact set" idea — O(1)
check/set/clear of any individual flag via bitwise operations, far more compact than a boolean array or a
Set<String> of enabled feature names.`,

  commonMistakes: [
    'Using >> (arithmetic/sign-extending) when >>> (logical/zero-filling) was intended for a negative number, or vice versa.',
    'Reaching for a HashSet-based solution for "find the unpaired element" when XOR gives an O(1)-space alternative.',
    'Not recognizing n & (n-1) as a fast way to clear the lowest set bit, iterating over every bit position instead.',
    'Off-by-one errors when converting between bit position and its corresponding power-of-2 value.',
  ],

  bestPractices: [
    'Recognize "find the element that appears an odd number of times while others appear an even number of times" as an XOR signal.',
    'Use n & (n-1) (Brian Kernighan\'s) for counting set bits when the number of set bits is expected to be small relative to total bit width.',
    'Use bitmasks to represent small sets/subsets compactly in DP-over-subsets problems.',
    'Be deliberate about >> vs >>> in Java when working with potentially-negative numbers.',
  ],

  tradeoffs: [
    'Bit manipulation (O(1) extra space, but less readable/more error-prone) vs HashMap/HashSet-based approaches (more readable, O(n) extra space) — bit tricks are worth it primarily when space is genuinely constrained or the problem is naturally bit-shaped.',
  ],

  interviewQuestions: [
    {
      question: 'Given an array where every element appears twice except one, find the single element using O(1) extra space.',
      answer: `XOR every element in the array together. XOR is commutative and associative, so the order
doesn\'t matter; any value that appears twice cancels itself out (x ^ x = 0), and XOR-ing with 0 leaves a
value unchanged (x ^ 0 = x). After XOR-ing the entire array, everything that appeared in a pair has
cancelled to 0, leaving only the single unpaired element as the final result — O(n) time, O(1) space, with
no auxiliary HashMap/HashSet needed at all.`,
      followUps: ['How would this approach need to change if two elements were unpaired instead of one?'],
      companyTags: ['Amazon', 'Microsoft', 'Google'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- XOR: x^x=0, x^0=x — solves "find the unpaired element" in O(1) space.
- n & (-n): isolates the lowest set bit. n & (n-1): clears the lowest set bit (Brian Kernighan's).
- Bitmasks compactly represent small sets/subsets for DP-over-subsets problems.
- Java: >> is sign-extending (arithmetic), >>> is zero-filling (logical) — know which one you need.`,

  flashcards: [
    { front: 'How does XOR find the single unpaired element in an array?', back: 'XOR-ing all elements cancels every paired value (x^x=0) via commutativity/associativity, leaving only the unpaired one.' },
    { front: 'What does n & (n-1) do?', back: 'Clears the lowest set bit of n — the basis of Brian Kernighan\'s set-bit-counting algorithm.' },
    { front: '>> vs >>> in Java?', back: '>> is arithmetic (sign-extending); >>> is logical (zero-filling) — matters for negative numbers.' },
  ],

  quiz: [
    {
      question: 'What is x XOR x always equal to?',
      options: ['x', '1', '0', 'Undefined'],
      correctIndex: 2,
      explanation: 'XOR-ing any value with itself always cancels out to 0, which is the key property enabling the "find unpaired element" trick.',
    },
  ],

  revisionSummary: `XOR's self-cancelling property (x^x=0) solves "find the unpaired element" in O(1)
space. n & (n-1) clears the lowest set bit for efficient bit-counting. Bitmasks compactly represent small
sets for DP-over-subsets problems.`,

  relatedTopics: ['segment-fenwick-tree', 'dynamic-programming'],

  externalResources: [
    { title: 'Bit Manipulation Problems', url: 'https://leetcode.com/tag/bit-manipulation/', source: 'LeetCode', description: 'Practice set for XOR tricks and bitmask problems.' },
  ],
};
