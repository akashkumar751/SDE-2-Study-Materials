import type { Topic } from '@/types/content';

export const greedy: Topic = {
  slug: 'greedy',
  title: 'Greedy',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['dsa', 'greedy', 'intervals'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber'],
  frequentlyAsked: true,

  overview: `Greedy algorithms make the locally-optimal choice at each step, hoping it leads to a globally
optimal solution — this works for some problems and fails for others, and the real interview skill is
proving (even informally) WHY a greedy choice is safe for a specific problem, not just guessing it works.`,

  theory: `**When greedy works**: A problem has "optimal substructure" (an optimal solution can be built
from optimal solutions to subproblems) AND the "greedy choice property" (a locally optimal choice at each
step is part of SOME globally optimal solution, so committing to it never rules out reaching the best
overall answer). Both properties need to actually hold — greedy without justification is just a guess.

**Classic proof technique — exchange argument**: To justify a greedy choice, show that any optimal solution
NOT making that choice can be transformed into one that does, without making the solution worse — this
"exchange" shows the greedy choice is always at least as good, justifying always making it.

**Common greedy patterns**:
- **Interval scheduling** (max non-overlapping intervals) — sort by END time, greedily pick the earliest-
  ending interval that doesn't conflict with the last picked one. Sorting by end time (not start time) is
  the crucial, non-obvious insight.
- **Activity selection / meeting rooms** — similar interval-based greedy reasoning.
- **Huffman coding** — repeatedly merge the two lowest-frequency nodes.
- **Fractional knapsack** — sort by value/weight ratio, greedily fill capacity with the highest-ratio
  items first (this greedy approach works for FRACTIONAL knapsack but explicitly does NOT work for 0/1
  knapsack, which requires DP instead — a good example of greedy's limits).

**When greedy fails**: 0/1 knapsack is the textbook counterexample — picking the highest value/weight
ratio item first can lead to a suboptimal overall solution once items can't be split, because an early
greedy choice can block a better combination discovered only by considering the problem holistically (which
is exactly what DP does via exploring all valid combinations implicitly).`,

  diagram: `flowchart LR
    Intervals["Intervals sorted by END time"] --> Pick["Pick first (earliest-ending)"]
    Pick --> Next["Scan for next interval\\nstarting after the last pick's end"]
    Next --> Pick`,

  examples: [
    {
      title: 'Maximum non-overlapping intervals — greedy by earliest end time',
      language: 'java',
      code: `int maxNonOverlapping(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[1] - b[1]); // sort by END time — the key insight

    int count = 0;
    int lastEnd = Integer.MIN_VALUE;
    for (int[] interval : intervals) {
        if (interval[0] >= lastEnd) { // doesn't overlap with the last picked interval
            count++;
            lastEnd = interval[1];
        }
    }
    return count;
}`,
      explanation:
        'Sorting by end time (not start time) is crucial: always greedily picking the interval that ends soonest leaves the maximum room for future intervals, which is the exchange-argument justification for why this greedy choice is safe.',
    },
    {
      title: "Why greedy fails for 0/1 knapsack (works for fractional)",
      language: 'text',
      code: `Items: (value=60, weight=10), (value=100, weight=20), (value=120, weight=30)
Capacity: 50

Greedy by value/weight ratio: item1 (6.0/kg), item2 (5.0/kg), item3 (4.0/kg)
Greedy picks item1 + item2 (weight 30, value 160), then can't fit item3 (weight 30 > remaining 20)
  -> Greedy total: 160

Optimal (0/1, found via DP): item2 + item3 (weight 50, value 220)
  -> Greedy's early commitment to item1 blocked the actually-optimal combination.

(For FRACTIONAL knapsack, greedy by ratio IS optimal — you could take item1 fully,
then partially fill remaining capacity with the next best ratio item.)`,
    },
    {
      title: 'Gas Station — single-pass greedy with a running-total insight',
      language: 'java',
      code: `int canCompleteCircuit(int[] gas, int[] cost) {
    int totalSurplus = 0, runningSurplus = 0, start = 0;

    for (int i = 0; i < gas.length; i++) {
        int diff = gas[i] - cost[i];
        totalSurplus += diff;
        runningSurplus += diff;

        if (runningSurplus < 0) {
            // Every station from 'start' through 'i' is disqualified as a start point:
            // if we couldn't reach 'i' starting from 'start', we can't reach it starting
            // from anything between them either (they'd have even less surplus by 'i').
            start = i + 1;
            runningSurplus = 0;
        }
    }
    return totalSurplus >= 0 ? start : -1; // a valid start exists iff total surplus is non-negative
}
// O(n) single pass — the greedy insight (jump straight past every station in a failed
// run rather than retrying each one individually) is what avoids an O(n^2) brute force.`,
      explanation:
        'The greedy leap is subtle: when the running surplus goes negative at station i, EVERY station between the current start and i can be ruled out in one shot, not just the current start — that\'s what collapses an apparent O(n^2) retry-every-start approach into O(n).',
    },
  ],

  productionExample: `Interval-scheduling-style greedy reasoning shows up directly in meeting-room/
resource-booking systems — choosing which set of non-conflicting bookings maximizes room utilization is
literally the "maximum non-overlapping intervals" problem, and the same sort-by-end-time greedy strategy
applies directly.`,

  commonMistakes: [
    'Sorting intervals by START time instead of END time for the maximum-non-overlapping-intervals problem, producing a suboptimal (or incorrect) answer.',
    'Applying a greedy approach to 0/1 knapsack (or similarly-shaped problems) without recognizing it doesn\'t work there — that\'s a DP problem.',
    'Assuming a greedy solution is correct without any justification (exchange argument or otherwise), when the problem may not actually have the greedy choice property.',
  ],

  bestPractices: [
    'For interval-scheduling problems, sort by END time, not start time.',
    'Before committing to a greedy approach, sanity-check whether the problem has the greedy choice property — if unsure, consider whether a counterexample-prone variant (like 0/1 knapsack) exists.',
    'Use an exchange argument (even informally) to justify why a greedy choice is safe, rather than assuming it based on intuition alone.',
  ],

  tradeoffs: [
    'Greedy (simple, fast, O(n log n) typically for interval problems) vs DP (handles cases where greedy fails, but higher complexity, often O(n²) or more).',
  ],

  interviewQuestions: [
    {
      question: 'Why does sorting by end time (not start time) matter for the maximum non-overlapping intervals problem?',
      answer: `Sorting by end time and greedily picking the earliest-ending compatible interval maximizes
the remaining capacity for future intervals — an interval that ends soonest leaves the most room for
subsequent choices, regardless of when it started. Sorting by start time instead can lead to picking an
interval that starts early but ends very late, blocking many shorter intervals that could otherwise all fit.
The exchange-argument justification: for any optimal solution not following this greedy rule, you can
always swap in the earliest-ending compatible interval without making the solution worse, proving the
greedy choice is safe.`,
      followUps: ['Why does a similar greedy approach fail for the 0/1 knapsack problem, requiring dynamic programming instead?'],
      companyTags: ['Amazon', 'Microsoft', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Greedy requires optimal substructure + greedy choice property — both must actually hold.
- Interval scheduling: sort by END time, greedily pick earliest-ending compatible interval.
- Fractional knapsack: greedy by value/weight ratio works. 0/1 knapsack: greedy fails, needs DP.
- Justify greedy choices with an exchange argument, not just intuition.`,

  flashcards: [
    { front: 'For maximum non-overlapping intervals, what should you sort by?', back: 'End time — always pick the earliest-ending compatible interval to maximize room for future picks.' },
    { front: 'Does greedy work for 0/1 knapsack?', back: 'No — greedy by value/weight ratio can produce a suboptimal answer; 0/1 knapsack requires dynamic programming.' },
  ],

  quiz: [
    {
      question: 'For the "maximum number of non-overlapping intervals" problem, which sort order does the correct greedy solution use?',
      options: ['By start time', 'By end time', 'By interval length', 'No sorting needed'],
      correctIndex: 1,
      explanation: 'Sorting by end time and greedily picking the earliest-ending compatible interval maximizes room for subsequent picks.',
    },
  ],

  revisionSummary: `Greedy works when optimal substructure and the greedy choice property both hold —
justify with an exchange argument. Interval scheduling: sort by end time. Greedy fails for 0/1 knapsack
(needs DP) but works for fractional knapsack.`,

  relatedTopics: ['intervals', 'dynamic-programming', 'backtracking'],

  externalResources: [
    { title: 'Greedy Problems', url: 'https://leetcode.com/tag/greedy/', source: 'LeetCode', description: 'Practice set for greedy-algorithm problems.' },
  ],
};
