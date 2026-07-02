import type { Topic } from '@/types/content';

export const backtracking: Topic = {
  slug: 'backtracking',
  title: 'Backtracking',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['dsa', 'backtracking', 'recursion', 'permutations'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber'],
  frequentlyAsked: true,

  overview: `Backtracking is systematic trial-and-error: build a solution incrementally, and as soon as
you determine a partial solution can't possibly lead to a valid complete one, abandon it (backtrack) and
try the next option — the standard technique for generating all permutations/combinations/valid
configurations (N-Queens, Sudoku, subsets).`,

  theory: `**The core template**: choose (pick an option for the current position) -> explore (recurse
into the next position) -> unchoose (undo the choice before trying the next option, restoring state for the
next iteration of the loop). This "choose-explore-unchoose" pattern is the backbone of essentially every
backtracking solution.

**Pruning**: The real efficiency of backtracking comes from pruning — checking a partial solution's
validity as EARLY as possible and abandoning that branch immediately if it's already invalid, rather than
building out a complete (invalid) solution before checking. A well-pruned N-Queens solution, for example,
checks column/diagonal conflicts as each queen is placed, not after all queens are placed.

**Backtracking vs brute force**: Both eventually explore the same search space in the worst case, but
backtracking is dramatically faster in practice because it abandons invalid partial solutions immediately —
brute force typically generates every complete candidate first, then filters, wasting enormous work on
branches that were doomed from an early, easily-detectable point.

**State management**: Since the same mutable data structure (a list, a board) is typically reused across
recursive calls (for memory efficiency), the "unchoose" step is critical — forgetting to undo a choice
before backtracking corrupts the state for sibling branches, a very common and hard-to-spot bug.

**Common problem shapes**: Generate all permutations/combinations/subsets, N-Queens, Sudoku solver, word
search in a grid, generating valid parentheses combinations — all share the choose-explore-unchoose
structure with problem-specific validity checks.`,

  diagram: `flowchart TB
    Start["Partial solution"] --> Choice1["Try option A"]
    Choice1 --> Valid1{"Still valid?"}
    Valid1 -->|Yes| Recurse["Recurse deeper"]
    Valid1 -->|No| Prune["Prune: abandon immediately"]
    Recurse --> Unchoose["Unchoose A, try option B"]`,

  examples: [
    {
      title: 'Generate all permutations — choose/explore/unchoose template',
      language: 'java',
      code: `List<List<Integer>> permute(int[] nums) {
    List<List<Integer>> result = new ArrayList<>();
    backtrack(nums, new ArrayList<>(), new boolean[nums.length], result);
    return result;
}

private void backtrack(int[] nums, List<Integer> current, boolean[] used, List<List<Integer>> result) {
    if (current.size() == nums.length) {
        result.add(new ArrayList<>(current)); // COPY — current will keep mutating after this
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue; // pruning: skip already-used elements

        current.add(nums[i]);       // choose
        used[i] = true;
        backtrack(nums, current, used, result); // explore
        current.remove(current.size() - 1); // unchoose
        used[i] = false;
    }
}`,
      explanation:
        'Note the new ArrayList<>(current) when adding to result — without copying, every entry in result would just be a reference to the SAME list, which gets mutated (and ends up empty) as backtracking continues.',
    },
    {
      title: 'N-Queens with early pruning (check conflicts as each queen is placed)',
      language: 'java',
      code: `boolean isSafe(int[] positions, int row, int col) {
    for (int prevRow = 0; prevRow < row; prevRow++) {
        int prevCol = positions[prevRow];
        if (prevCol == col) return false; // same column
        if (Math.abs(prevCol - col) == Math.abs(prevRow - row)) return false; // same diagonal
    }
    return true;
}

void solve(int[] positions, int row, int n, List<int[]> solutions) {
    if (row == n) { solutions.add(positions.clone()); return; }
    for (int col = 0; col < n; col++) {
        if (isSafe(positions, row, col)) { // PRUNE before recursing, not after
            positions[row] = col;
            solve(positions, row + 1, n, solutions);
        }
    }
}`,
    },
    {
      title: 'Combination Sum — reusable elements, pruned once the running total overshoots',
      language: 'java',
      code: `List<List<Integer>> combinationSum(int[] candidates, int target) {
    Arrays.sort(candidates); // enables the early-exit prune below
    List<List<Integer>> result = new ArrayList<>();
    backtrack(candidates, target, 0, new ArrayList<>(), result);
    return result;
}

private void backtrack(int[] candidates, int remaining, int start,
                        List<Integer> current, List<List<Integer>> result) {
    if (remaining == 0) { result.add(new ArrayList<>(current)); return; }

    for (int i = start; i < candidates.length; i++) {
        if (candidates[i] > remaining) break; // PRUNE: sorted, so every later candidate is too big too

        current.add(candidates[i]);                          // choose
        backtrack(candidates, remaining - candidates[i], i, current, result); // explore (i, not i+1: reuse allowed)
        current.remove(current.size() - 1);                  // unchoose
    }
}`,
      explanation:
        'Sorting first turns "candidates[i] > remaining" into a hard break instead of a per-element continue — once one candidate is too big, every candidate after it (all larger, since sorted) is guaranteed too big as well, pruning the rest of that loop in O(1) instead of checking each one.',
    },
  ],

  productionExample: `Constraint-satisfaction-style backtracking (with early pruning) is the same
underlying technique used in real scheduling/assignment engines that must satisfy hard constraints (e.g.
"assign shifts such that no one works two overlapping shifts") — abandoning an invalid partial assignment
immediately rather than generating every complete schedule first is exactly what makes such systems
tractable at real scale.`,

  commonMistakes: [
    'Forgetting the "unchoose" step, corrupting shared mutable state for sibling branches in the recursion.',
    'Adding a direct reference to a shared mutable list/collection to the results, instead of a copy, causing all results to reflect only the FINAL state.',
    'Checking validity only after building a complete candidate instead of pruning as early as possible, wasting exponential work on doomed branches.',
    'Not handling duplicate elements correctly in permutation/combination problems, producing duplicate results.',
  ],

  bestPractices: [
    'Always follow the choose-explore-unchoose template explicitly, especially when reusing mutable state across recursive calls.',
    'Copy (not reference) partial solutions when adding them to a results collection.',
    'Prune as early as possible — check validity incrementally as each choice is made, not only once a complete candidate is built.',
    'For problems with duplicate elements, sort first and explicitly skip duplicate choices at the same recursion depth to avoid duplicate results.',
  ],

  tradeoffs: [
    'Backtracking with pruning (much faster in practice, same worst-case complexity as brute force) vs generating all candidates then filtering (simpler to reason about, but wastes enormous work on invalid branches).',
  ],

  interviewQuestions: [
    {
      question: 'Explain the "choose, explore, unchoose" backtracking template and a common bug that arises when implementing it.',
      answer: `The template is: at each step, choose one option for the current position (mutate shared
state), recursively explore what follows from that choice, then unchoose (undo the mutation) before trying
the next option in the loop — this reuses the same data structure across all branches instead of allocating
a new one per branch, which is memory-efficient but requires careful bookkeeping. The most common bug: when
a valid complete solution is found and added to a results collection, adding a direct reference to the
shared mutable list instead of a COPY of it — since backtracking will continue mutating that same list
afterward (removing elements as it unchoses), every entry in the results collection ends up reflecting
whatever the list\'s state happens to be at the very end, typically empty, instead of the actual solution
found at that point.`,
      followUps: ['How would you modify a permutation-generation backtracking solution to correctly handle duplicate input elements without producing duplicate permutations?'],
      companyTags: ['Amazon', 'Microsoft', 'Google'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Backtracking template: choose -> explore (recurse) -> unchoose.
- Pruning: check validity as EARLY as possible, not after building a complete candidate.
- Common bug: adding a reference to shared mutable state to results instead of a copy.
- Applications: permutations/combinations/subsets, N-Queens, Sudoku, word search, valid parentheses generation.`,

  flashcards: [
    { front: 'What is the backtracking template?', back: 'Choose an option, explore (recurse) with it, then unchoose (undo) before trying the next option.' },
    { front: 'Why must you copy (not reference) a partial solution when adding it to results?', back: 'The shared mutable list keeps changing as backtracking continues — a reference would end up reflecting the final (often empty) state instead of the solution found.' },
    { front: 'What makes backtracking faster than brute force in practice?', back: 'Pruning — abandoning invalid partial solutions immediately instead of building out complete candidates before checking validity.' },
  ],

  quiz: [
    {
      question: 'What is the most common bug when adding a found solution to a results list during backtracking?',
      options: [
        'Forgetting to sort the results',
        'Adding a reference to the shared mutable state instead of a copy',
        'Using recursion instead of iteration',
        'Not checking array bounds',
      ],
      correctIndex: 1,
      explanation: 'Since the same list is mutated throughout the backtracking process, storing a reference (not a copy) means every stored "solution" reflects the list\'s final state instead of the state at the time it was found.',
    },
  ],

  revisionSummary: `Backtracking follows choose-explore-unchoose, reusing shared mutable state across
branches. Prune as early as possible for practical efficiency. Always copy (not reference) partial
solutions when storing them as results.`,

  relatedTopics: ['graphs-dfs-bfs', 'dynamic-programming', 'tries'],

  externalResources: [
    { title: 'Backtracking Problems', url: 'https://leetcode.com/tag/backtracking/', source: 'LeetCode', description: 'Practice set for permutations, combinations, and constraint-satisfaction problems.' },
  ],
};
