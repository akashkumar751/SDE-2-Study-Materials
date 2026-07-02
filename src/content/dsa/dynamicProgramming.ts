import type { Topic } from '@/types/content';

export const dynamicProgramming: Topic = {
  slug: 'dynamic-programming',
  title: 'Dynamic Programming',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'advanced',
  estimatedReadMinutes: 24,
  tags: ['dsa', 'dynamic-programming', 'memoization'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Dynamic programming is widely considered the hardest DSA topic to develop real intuition
for, precisely because there's no single trick — it's a systematic way of avoiding redundant work by
caching subproblem solutions, and the actual skill is correctly identifying the subproblem structure and
state, not memorizing specific problems.`,

  theory: `**When DP applies**: A problem has overlapping subproblems (the same smaller subproblem is
solved repeatedly in a naive recursive approach) AND optimal substructure (an optimal solution to the
whole problem can be constructed from optimal solutions to its subproblems). If a problem lacks overlapping
subproblems, plain recursion/divide-and-conquer is already efficient; if it lacks optimal substructure,
DP won't produce a correct answer at all.

**Top-down (memoization) vs bottom-up (tabulation)**: Memoization writes the natural recursive solution,
then caches each subproblem's result (typically in a HashMap or array) so repeated calls with the same
arguments return instantly instead of recomputing. Tabulation builds the solution iteratively from the
smallest subproblems up to the final answer, typically using an array — avoids recursion overhead/stack
depth limits, and often allows further space optimization (see below).

**Identifying the state**: The hardest part of DP is correctly defining "what does dp[i] (or dp[i][j])
represent" — get this wrong and the recurrence relation won't correctly compose subproblems into the
overall answer. A disciplined process: define the state in plain English first, then derive the transition
(how dp[i] relates to smaller states), then figure out the base case(s).

**Space optimization**: Many DP solutions only need the last one or two rows/values of a table to compute
the next one (e.g. Fibonacci-style recurrences) — once you have a working O(n) or O(n²) space tabulation
solution, check whether you actually need the FULL table or just a rolling window of recent values,
often reducing space from O(n) to O(1) or O(n²) to O(n).

**Common DP problem families**: Knapsack-style (0/1 knapsack, subset sum, partition), sequence-based
(longest common subsequence, edit distance, longest increasing subsequence), grid-based (unique paths,
minimum path sum), and interval-based (matrix chain multiplication, palindrome partitioning).`,

  diagram: `flowchart TB
    Naive["Naive recursion: fib(5)"] --> A["fib(4) + fib(3)"]
    A --> B["fib(3) + fib(2)  ...+ fib(2) + fib(1)"]
    B --> C["fib(2) computed TWICE — redundant work"]
    Memo["Memoized: cache fib(2) after first computation"] --> D["Second call: O(1) cache hit"]`,

  examples: [
    {
      title: 'Naive exponential recursion vs memoized (top-down) DP',
      language: 'java',
      code: `// Naive: O(2^n) — recomputes the same subproblems exponentially many times
int fibNaive(int n) {
    if (n <= 1) return n;
    return fibNaive(n - 1) + fibNaive(n - 2);
}

// Memoized: O(n) — each subproblem solved once, cached for reuse
int fibMemo(int n, Map<Integer, Integer> memo) {
    if (n <= 1) return n;
    if (memo.containsKey(n)) return memo.get(n);
    int result = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    memo.put(n, result);
    return result;
}`,
    },
    {
      title: 'Bottom-up tabulation with space optimization',
      language: 'java',
      code: `// Bottom-up, O(n) space
int fibTabulation(int n) {
    if (n <= 1) return n;
    int[] dp = new int[n + 1];
    dp[0] = 0; dp[1] = 1;
    for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

// Space-optimized: O(1) space — only the last two values are ever needed
int fibOptimized(int n) {
    if (n <= 1) return n;
    int prev2 = 0, prev1 = 1;
    for (int i = 2; i <= n; i++) {
        int current = prev1 + prev2;
        prev2 = prev1;
        prev1 = current;
    }
    return prev1;
}`,
      explanation:
        'Once a tabulation solution works correctly, check whether the recurrence only depends on a constant number of previous states — if so, the full O(n) array can be collapsed to O(1) extra variables.',
    },
    {
      title: 'Longest Common Subsequence — 2D DP state, the template for sequence-alignment problems',
      language: 'java',
      code: `int longestCommonSubsequence(String text1, String text2) {
    int m = text1.length(), n = text2.length();
    // dp[i][j] = LCS length using the first i chars of text1 and first j chars of text2
    int[][] dp = new int[m + 1][n + 1];

    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (text1.charAt(i - 1) == text2.charAt(j - 1)) {
                dp[i][j] = dp[i - 1][j - 1] + 1; // characters match: extend the diagonal LCS
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); // skip one char from either string
            }
        }
    }
    return dp[m][n];
}
// O(m*n) time and space. The recurrence is the template behind diff tools,
// edit distance, and DNA sequence alignment — all "align two sequences" problems.`,
      explanation:
        'The state definition ("dp[i][j] = LCS of the first i and first j characters") is what makes the transition obvious: a matching character extends the diagonal by 1, a mismatch means the best answer must come from dropping one character off either string, so take the better of those two smaller subproblems.',
    },
  ],

  productionExample: `The general DP mindset — avoid redundant recomputation by caching intermediate
results keyed by a well-defined state — is exactly the principle behind memoizing expensive, pure
computation results in application code (e.g. caching a computed pricing/scoring result keyed by its
inputs), even outside a formal "DP problem" context.`,

  commonMistakes: [
    'Jumping to code before clearly defining what dp[i] (or dp[i][j]) actually represents in plain English.',
    'Using memoization without a proper base case, causing infinite recursion.',
    'Not recognizing overlapping subproblems in a naive recursive solution, missing an obvious DP opportunity (exponential time when polynomial is achievable).',
    'Applying DP to a problem that actually lacks optimal substructure, producing a plausible-looking but incorrect answer.',
    'Not attempting space optimization after getting a correct O(n) or O(n²) space solution working.',
  ],

  bestPractices: [
    'Always define the DP state in plain English before writing any code or recurrence.',
    'Start with the naive recursive solution to understand the subproblem structure, then add memoization.',
    'Convert to bottom-up tabulation once the recursive structure is clear, to avoid recursion/stack overhead.',
    'Check for space optimization opportunities once a correct solution exists — don\'t stop at the first working version if it\'s using more space than necessary.',
  ],

  tradeoffs: [
    'Top-down memoization (natural to derive from recursion, but recursion overhead/stack depth limits) vs bottom-up tabulation (no recursion overhead, but requires figuring out iteration order upfront).',
    'DP (polynomial time, but O(n) or more extra space typically) vs greedy (when applicable, often less space, but doesn\'t apply to all problems DP handles).',
  ],

  interviewQuestions: [
    {
      question: 'How do you approach a new problem to determine whether dynamic programming applies, and how do you find the DP state?',
      answer: `First check for the two DP prerequisites: overlapping subproblems (does a naive recursive
solution recompute the same smaller inputs repeatedly?) and optimal substructure (can an optimal answer be
built from optimal answers to subproblems?). If both hold, I\'d start by writing the naive recursive
solution first, since its structure directly reveals what the "state" should be — what varies between
recursive calls, and what the recurrence relation looks like in terms of smaller states. I\'d define the
state in plain English (e.g. "dp[i] = the longest increasing subsequence ending at index i") before writing
the actual recurrence, since getting this definition right is the hardest and most error-prone part —
everything else (base cases, transitions, final answer extraction) follows from a correct state
definition.`,
      followUps: ['Once you have a correct O(n²) space DP solution, how would you determine if it can be optimized to O(n) space?'],
      companyTags: ['Amazon', 'Google', 'Microsoft', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- DP requires: overlapping subproblems + optimal substructure.
- Define the state (dp[i] = ?) in plain English BEFORE writing code.
- Top-down (memoization): natural from recursion, cache results. Bottom-up (tabulation): iterative, no recursion overhead.
- Check for space optimization once correct: does the recurrence only need the last K states?`,

  flashcards: [
    { front: 'What two properties must a problem have for DP to apply?', back: 'Overlapping subproblems and optimal substructure.' },
    { front: 'What is the hardest, most important step in solving a DP problem?', back: 'Correctly defining what the DP state (e.g. dp[i]) represents, in plain English, before writing the recurrence.' },
    { front: 'Top-down vs bottom-up DP?', back: 'Top-down: natural recursive solution + memoization cache. Bottom-up: iterative tabulation, no recursion overhead.' },
  ],

  quiz: [
    {
      question: 'What two properties must a problem exhibit for dynamic programming to be applicable?',
      options: [
        'Sortedness and monotonicity',
        'Overlapping subproblems and optimal substructure',
        'A tree structure and no cycles',
        'Linear time complexity and constant space',
      ],
      correctIndex: 1,
      explanation: 'DP relies on overlapping subproblems (to benefit from caching) and optimal substructure (so subproblem solutions compose into the overall optimal answer).',
    },
  ],

  revisionSummary: `DP applies when a problem has overlapping subproblems and optimal substructure.
Define the state in plain English first. Start with naive recursion to reveal subproblem structure, then
memoize (top-down) or tabulate (bottom-up), and check for space optimization afterward.`,

  relatedTopics: ['greedy', 'backtracking', 'arrays-and-strings'],

  externalResources: [
    { title: 'Dynamic Programming Problems', url: 'https://leetcode.com/tag/dynamic-programming/', source: 'LeetCode', description: 'The largest practice set — sort by difficulty and work through it systematically.' },
  ],
};
