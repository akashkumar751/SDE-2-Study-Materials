import type { Topic } from '@/types/content';

export const mockDsa: Topic = {
  slug: 'mock-dsa',
  title: 'DSA Mock',
  category: 'mock-interviews',
  subcategory: 'Mock Interviews',
  difficulty: 'advanced',
  estimatedReadMinutes: 30,
  tags: ['mock-interview', 'dsa'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `A structured 45-minute DSA mock covering 2 problems (one medium, one hard), practicing the
full expected interview flow: clarify -> brute force -> optimize -> code -> test -> complexity analysis.
Most candidates lose points not on the algorithm itself, but on skipping steps in this flow under
pressure.`,

  theory: `**The expected DSA interview flow**: (1) Clarify the problem — restate it, ask about edge
cases (empty input, duplicates, negative numbers) and constraints (input size, whether it's sorted) BEFORE
coding. (2) State a brute force approach and its complexity, even briefly, before optimizing — this shows
you can identify a baseline and demonstrates the improvement your optimal solution represents. (3) Optimize
— identify the pattern (see this platform's DSA section) and explain your approach before writing code.
(4) Code it cleanly, thinking out loud. (5) Test against the example and at least one edge case by hand.
(6) State final time/space complexity.

**Common point-losing mistakes under pressure**: Coding immediately without clarifying (missing an edge
case the interviewer expected you to catch), not stating a brute force baseline (looks like you don't
understand the problem's inherent difficulty), and not testing the code against an example before declaring
it done.`,

  diagram: `flowchart LR
    Clarify["1. Clarify"] --> Brute["2. State brute force"]
    Brute --> Optimize["3. Optimize (name the pattern)"]
    Optimize --> Code["4. Code cleanly"]
    Code --> Test["5. Test by hand"]
    Test --> Complexity["6. State complexity"]`,

  examples: [
    {
      title: 'Problem 1 (Medium) — expected flow for "Find the longest substring without repeating characters"',
      language: 'text',
      code: `1. Clarify: ASCII or full Unicode? Empty string input? Case-sensitive?

2. Brute force: for every starting index, scan forward until a repeat is
   found, tracking the max length seen. O(n^2) time, O(k) space (k = alphabet size).

3. Optimize: recognize this as a variable-size sliding window problem
   (see two-pointer-sliding-window) — track last-seen-index of each
   character, shrink the window's left pointer past any repeat found.
   O(n) time, O(k) space.

4-6: Code it, test against "abcabcbb" -> 3, test edge case "" -> 0,
   state final O(n) time / O(k) space.`,
    },
  ],

  productionExample: `The sliding-window "maintain a running window, incrementally update state" pattern
practiced in Problem 1 is the exact same technique behind production rate-limiting logic (see
[[rate-limiter]]) — DSA patterns aren't just interview trivia, they show up directly in real system design.`,

  commonMistakes: [
    'Coding immediately without clarifying edge cases and constraints first.',
    'Skipping the brute-force statement and jumping straight to the optimal approach without showing the baseline.',
    'Not testing the code by hand against the example before declaring it finished.',
    'Forgetting to state final time/space complexity explicitly at the end.',
  ],

  bestPractices: [
    'Always clarify constraints and edge cases before writing any code.',
    'State a brute-force baseline and its complexity before optimizing, even briefly.',
    'Name the pattern you\'re applying (e.g. "this is a sliding window problem") as you explain your approach.',
    'Test your code by hand against the given example and at least one edge case before finishing.',
    'Explicitly state final time/space complexity as your closing statement.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Problem 1 (Medium): Given a string, find the length of the longest substring without repeating characters. Walk through your full approach.',
      answer: `Clarify: assume ASCII, case-sensitive, handle empty string as length 0. Brute force: for
each starting index, scan forward tracking seen characters until a repeat, giving O(n²) time. Optimized:
this is a variable-size sliding window problem — maintain a map of each character\'s last-seen index; as the
right pointer expands, if the current character was seen within the current window, jump the left pointer
past that previous occurrence. This gives O(n) time since each character is visited at most twice across the
whole scan (once by right, once when left jumps past it), O(k) space for the character map. See
[[two-pointer-sliding-window]] for the full code and further discussion.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Google', 'Microsoft', 'Flipkart'],
    },
    {
      question: 'Problem 2 (Hard): Given a list of intervals representing meeting times, find the minimum number of meeting rooms required. Walk through your full approach.',
      answer: `Clarify: are intervals given as [start, end) or [start, end]? Can two meetings touching
exactly at the boundary (one ends when another starts) share a room? Brute force: for each meeting, check
against every other meeting for overlap — O(n²). Optimized: sort meetings by start time, then use a min-heap
of end times representing currently-occupied rooms — for each meeting, if the earliest-ending room (heap
peek) has already ended by this meeting\'s start, reuse that room (pop and push the new end time); otherwise
allocate a new room (just push). The heap\'s final size is the answer. This gives O(n log n) time (dominated
by the sort and heap operations), O(n) space. See [[intervals]] for the full code walkthrough.`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Uber', 'Microsoft', 'PhonePe'],
    },
  ],

  cheatSheet: `- Flow: clarify -> state brute force -> optimize (name the pattern) -> code -> test -> state complexity.
- Never skip clarifying edge cases/constraints before coding.
- Always state a brute-force baseline before jumping to the optimal solution.
- Test by hand against the example before declaring done.`,

  flashcards: [
    { front: 'What is the expected first step in a DSA interview, before any coding?', back: 'Clarify the problem — constraints, edge cases, input assumptions.' },
    { front: 'Why state a brute-force approach even when you know the optimal one?', back: 'It demonstrates you understand the problem\'s baseline difficulty and shows the interviewer the improvement your optimal solution represents.' },
  ],

  quiz: [
    {
      question: 'What should you do immediately after being given a DSA problem, before writing any code?',
      options: ['Start coding the optimal solution immediately', 'Clarify constraints and edge cases', 'Ask for a hint', 'Write test cases only'],
      correctIndex: 1,
      explanation: 'Clarifying constraints and edge cases first prevents missing requirements the interviewer expected you to catch.',
    },
  ],

  revisionSummary: `Practice the full DSA interview flow: clarify, state brute force, optimize (naming
the pattern), code, test by hand, state complexity. Most points are lost by skipping steps under pressure,
not by lacking algorithmic knowledge.`,

  relatedTopics: ['two-pointer-sliding-window', 'intervals', 'heaps-priority-queue'],

  externalResources: [
    { title: 'Pramp — Free Peer Mock Interviews', url: 'https://www.pramp.com/', source: 'Pramp', description: 'Free live peer-to-peer mock interview practice for coding, system design, and behavioral rounds.' },
  ],
};
