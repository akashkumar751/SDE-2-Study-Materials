import type { Topic } from '@/types/content';

export const companyGoogle: Topic = {
  slug: 'company-google',
  title: 'Google',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 16,
  tags: ['company-prep', 'google'],
  companies: ['Google'],

  overview: `Google's interview process is DSA-heavy and algorithmically rigorous relative to most
product companies, with a strong emphasis on coding correctness, complexity analysis, and clean
communication of your thought process — system design and Googleyness/leadership rounds matter too, but
DSA depth is usually the tallest bar to clear.`,

  theory: `**Process shape**: Typically a recruiter screen, 1-2 initial technical phone screens (DSA-focused,
live coding), followed by an onsite loop (now often virtual) of 4-5 rounds: 2-3 coding/DSA rounds, one
system design round (for SDE-2+/L4+), and one "Googleyness & Leadership" behavioral round. A hiring
committee reviews the full packet afterward rather than the interviewers deciding individually — meaning
consistent strong signal across ALL rounds matters more than any single standout round.

**Coding round expectations**: Genuinely optimal solutions are expected, not just working ones — interviewers
probe for the most efficient approach, ask you to analyze time/space complexity precisely, and often push
for a follow-up variant of the problem once you solve the base case. Clean, bug-free code written directly
(without an IDE's autocomplete assistance in many cases) is expected.

**System design expectations**: For SDE-2/L4-equivalent, expect a somewhat scoped-down system design
problem compared to a senior-level session, but still expecting capacity estimation, clear API/data model
design, and a coherent discussion of trade-offs — not necessarily distributed-systems depth at extreme
scale.

**Googleyness & Leadership**: Google's behavioral round evaluates collaboration, handling ambiguity, and
"doing the right thing" even without explicit direction — prepare STAR-format stories (see
[[behavioral-questions]]) specifically around ambiguous situations and cross-functional collaboration.

**Prep strategy**: Given the DSA bar, systematic practice across all major patterns (see the DSA section
of this platform) matters more here than for most other companies on this list — aim for genuine pattern
fluency (recognizing which technique applies quickly), not memorized solutions to specific problems.`,

  diagram: `flowchart LR
    Screen["Recruiter Screen"] --> Phone["1-2 Phone Screens\\n(DSA-focused)"]
    Phone --> Onsite["Onsite Loop (4-5 rounds)\\n2-3 Coding + 1 System Design + 1 Googleyness"]
    Onsite --> Committee["Hiring Committee Review"]`,

  examples: [],

  productionExample: `Practicing to explain your reasoning out loud while solving (not just typing
silently) is specifically important for Google's process, since interviewers evaluate communication of
thought process as a distinct signal from just arriving at a correct answer.`,

  commonMistakes: [
    'Jumping to code before discussing approach/complexity out loud with the interviewer.',
    'Stopping at a working-but-suboptimal solution without being pushed (or without proactively) discussing further optimization.',
    'Underpreparing for the Googleyness/Leadership round relative to DSA prep, when it\'s an equally real bar to clear.',
    'Not practicing writing correct code without heavy IDE assistance, if the interview format requires it.',
  ],

  bestPractices: [
    'Practice explaining your approach and complexity analysis out loud, not just solving silently.',
    'Aim for pattern fluency across all major DSA topics rather than memorizing specific problems.',
    'Prepare STAR stories specifically emphasizing ambiguity-handling and cross-functional collaboration for Googleyness.',
    'Practice capacity estimation and clear API/data model design for the system design round.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'What should you prioritize in DSA prep specifically for Google\'s interview bar?',
      answer: `Genuine pattern fluency across all major topics (arrays/strings, trees/graphs, DP, greedy,
etc. — see this platform\'s DSA section) rather than memorizing specific problems, since Google is known for
asking novel or lightly-modified problems and pushing for the fully optimal solution with precise complexity
analysis. Practice explaining your reasoning out loud as you solve, since communication of thought process
is evaluated as a distinct signal, and be ready for a natural follow-up/variant once you solve the base
problem.`,
      companyTags: ['Google'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Process: recruiter screen -> 1-2 DSA phone screens -> onsite (2-3 coding + 1 system design + 1 Googleyness) -> hiring committee review.
- DSA bar is high — aim for pattern fluency and fully optimal solutions with precise complexity analysis.
- System design (SDE-2/L4): capacity estimation, API/data model, trade-off discussion.
- Googleyness & Leadership: STAR stories emphasizing ambiguity-handling and collaboration.
- Consistent strong signal across ALL rounds matters — hiring committee reviews the full packet.`,

  flashcards: [
    { front: 'What makes Google\'s process distinct from most product companies?', back: 'A higher DSA bar with expectation of fully optimal solutions, plus hiring-committee-based decision making (not individual interviewer calls).' },
    { front: 'What is the "Googleyness & Leadership" round evaluating?', back: 'Collaboration, handling ambiguity, and doing the right thing without explicit direction.' },
  ],

  quiz: [
    {
      question: 'What best characterizes Google\'s coding round expectations relative to most product companies?',
      options: ['Working solutions are always sufficient', 'A higher bar for fully optimal solutions with precise complexity analysis', 'No live coding is required', 'System design replaces coding rounds entirely'],
      correctIndex: 1,
      explanation: 'Google is known for pushing candidates toward genuinely optimal solutions and precise complexity analysis, not just working code.',
    },
  ],

  revisionSummary: `Google's process is DSA-heavy with a high bar for optimal solutions and clear
communication, plus a distinct Googleyness/Leadership behavioral round and hiring-committee-based
decisions. Prioritize pattern fluency and out-loud reasoning practice.`,

  relatedTopics: ['dynamic-programming', 'graphs-dfs-bfs', 'behavioral-questions'],

  externalResources: [
    { title: 'Google-Tagged Problems', url: 'https://leetcode.com/company/google/', source: 'LeetCode', description: "Curated practice set of Google's most frequently asked coding questions." },
  ],
};
