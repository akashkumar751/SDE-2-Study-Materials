import type { Topic } from '@/types/content';

export const stacksQueuesDeque: Topic = {
  slug: 'stacks-queues-deque',
  title: 'Stacks, Queues & Deque',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['dsa', 'stack', 'queue', 'deque', 'monotonic-stack'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Stacks and queues aren't just "LIFO/FIFO trivia" — the monotonic stack technique in particular
is a genuinely non-obvious pattern that turns an O(n²) "next greater element" style brute force into O(n),
and is a strong signal of pattern maturity when recognized correctly in an interview.`,

  theory: `**Stack use cases**: Matching/balancing problems (valid parentheses), expression evaluation
(convert infix to postfix, evaluate postfix), backtracking/undo (browser back button), and DFS
implemented iteratively (an explicit stack replacing the call stack's implicit recursion).

**Monotonic stack**: A stack maintained in increasing or decreasing order, used for "next greater/smaller
element" style problems. As you scan left to right, pop elements from the stack that violate the monotonic
property (they've found their "next greater/smaller" — the current element) before pushing the current
element. Each element is pushed and popped at most once, giving O(n) total despite looking like a nested
loop at first glance.

**Queue use cases**: BFS traversal (level-order processing), task scheduling, and any producer-consumer
style buffering (see [[message-queues]] for the production-scale version of this same idea).

**Deque (double-ended queue)**: Supports O(1) insertion/removal at both ends — used for the "sliding window
maximum" pattern (maintain a monotonic deque of indices, front always holds the current window's max) and
for implementing both a stack and a queue with one structure.

**Choosing the right structure**: If a problem needs "process in the order added" -> queue. "Undo the most
recent action" -> stack. "Find max/min within a moving window efficiently" -> monotonic deque.`,

  diagram: `flowchart LR
    Input["[2, 1, 5, 6, 2, 3]"] --> Scan["Scan left to right"]
    Scan --> Stack["Monotonic stack\\n(pop smaller elements before pushing)"]
    Stack --> Result["Next greater element\\nfor each position"]`,

  examples: [
    {
      title: 'Brute force: next greater element, O(n²)',
      language: 'java',
      code: `int[] nextGreaterBrute(int[] nums) {
    int[] result = new int[nums.length];
    Arrays.fill(result, -1);
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[j] > nums[i]) { result[i] = nums[j]; break; }
        }
    }
    return result;
}`,
      explanation: 'For every element, scans forward until a greater one is found — O(n²) worst case (e.g. a strictly decreasing array).',
    },
    {
      title: 'Optimal: monotonic stack, O(n)',
      language: 'java',
      code: `int[] nextGreaterOptimal(int[] nums) {
    int[] result = new int[nums.length];
    Arrays.fill(result, -1);
    Deque<Integer> stack = new ArrayDeque<>(); // holds indices, values decreasing bottom to top

    for (int i = 0; i < nums.length; i++) {
        while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
            result[stack.pop()] = nums[i]; // found this index's "next greater"
        }
        stack.push(i);
    }
    return result;
}`,
      explanation:
        'Each index is pushed once and popped at most once across the entire run — O(n) total, even though there\'s a while loop nested inside the for loop.',
    },
    {
      title: 'Valid Parentheses — stack-based matching',
      language: 'java',
      code: `boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');

    for (char c : s.toCharArray()) {
        if (pairs.containsValue(c)) {
            stack.push(c); // opening bracket
        } else if (pairs.containsKey(c)) {
            if (stack.isEmpty() || stack.pop() != pairs.get(c)) {
                return false; // mismatched or unmatched closing bracket
            }
        }
    }
    return stack.isEmpty(); // true only if every opener was matched and closed
}
// O(n) time, O(n) space.`,
      explanation:
        'The stack naturally models "most recently opened bracket must close first" — the LIFO property IS the matching rule.',
    },
  ],

  productionExample: `A monotonic-deque-based sliding window maximum is directly analogous to computing
a rolling maximum metric (e.g. peak request rate in the last 60 seconds) efficiently — maintaining a deque
of candidate maximums lets you answer "current window max" in O(1) without rescanning the whole window on
every update.`,

  commonMistakes: [
    'Assuming a nested loop with a while inside a for is automatically O(n²) without checking the amortized total work (monotonic stack patterns are a common exception).',
    'Using a stack when the problem actually needs FIFO order (queue), or vice versa.',
    'Not using a deque for sliding-window-max problems, instead recomputing the max from scratch on every window slide.',
    'Off-by-one errors when popping "equal" vs "strictly greater/smaller" elements from a monotonic stack, depending on whether duplicates should be treated specially.',
  ],

  bestPractices: [
    'Recognize "next greater/smaller element" phrasing as a monotonic stack signal immediately.',
    'Use ArrayDeque instead of the legacy Stack class in Java (Stack is synchronized and considered legacy; ArrayDeque is faster and the recommended modern choice for both stack and queue use).',
    'Use a monotonic deque for sliding-window max/min problems instead of recomputing per window.',
  ],

  tradeoffs: [
    'Monotonic stack (O(n), but non-obvious to derive from scratch) vs brute force (O(n²), simple to write) — always prefer monotonic stack once the pattern is recognized.',
  ],

  interviewQuestions: [
    {
      question: 'Explain why a monotonic stack solves "next greater element" in O(n) despite having a nested while loop inside the main for loop.',
      answer: `The key is amortized analysis: although there\'s a while loop inside the for loop, each
element is pushed onto the stack exactly once and popped at most once across the ENTIRE execution — not
once per outer iteration. So the total number of push and pop operations across the whole algorithm is
bounded by O(n), even though any single iteration of the outer loop could, in principle, pop many elements.
This is a classic case where amortized analysis (not worst-case-per-iteration analysis) reveals the true
O(n) complexity.`,
      followUps: ['How would you adapt this to find the "next smaller element" instead?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Stack: matching/balancing, undo, iterative DFS. Queue: BFS, FIFO processing.
- Monotonic stack: "next greater/smaller element" — O(n) via amortized analysis (each element pushed/popped once).
- Deque: sliding window max/min via a monotonic deque of indices.
- Use ArrayDeque over the legacy Stack class in Java.`,

  flashcards: [
    { front: 'Why is a monotonic stack solution O(n) despite a nested while loop?', back: 'Amortized analysis — each element is pushed once and popped at most once across the whole run, not per outer iteration.' },
    { front: 'What data structure efficiently answers sliding-window max queries?', back: 'A monotonic deque of indices, maintaining the current window\'s max at the front.' },
  ],

  quiz: [
    {
      question: 'What is the overall time complexity of a monotonic stack solution to "next greater element," despite its nested loop appearance?',
      options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(2^n)'],
      correctIndex: 2,
      explanation: 'Amortized analysis shows each element is pushed and popped at most once total, giving O(n) overall.',
    },
  ],

  revisionSummary: `Stacks handle matching/undo/iterative-DFS; queues handle FIFO/BFS. Monotonic stacks
solve "next greater/smaller element" in O(n) via amortized analysis. Monotonic deques solve sliding-window
max/min efficiently.`,

  relatedTopics: ['arrays-and-strings', 'graphs-dfs-bfs', 'message-queues'],

  externalResources: [
    { title: 'Stack Problems', url: 'https://leetcode.com/tag/stack/', source: 'LeetCode', description: 'Practice set including monotonic stack problems.' },
  ],
};
