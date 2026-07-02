import type { Topic } from '@/types/content';

export const designTicTacToe: Topic = {
  slug: 'design-tic-tac-toe',
  title: 'Design: Tic-Tac-Toe',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'beginner',
  estimatedReadMinutes: 12,
  tags: ['lld', 'machine-coding', 'oop-design'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],

  overview: `Tic-Tac-Toe is usually the FIRST LLD question asked (often as a warm-up before a harder one)
because it's small enough to fully finish in 20-30 minutes, but still tests board representation choices,
win-detection efficiency, and generalizing to an NxN board — a very common immediate follow-up.`,

  theory: `**Core entities**: Board (grid + win-checking logic), Player (symbol + name), Game (owns board,
players, turn order, win/draw detection), Move (row, col, player).

**Board representation choice**: A char[][] or Enum[][] grid is the obvious naive choice, but it makes win
detection O(n) per check (scanning a full row/column/diagonal) even though only ONE row/column/diagonal
could possibly have changed after a single move. A better representation tracks running counts per row,
column, and both diagonals, updated incrementally on each move — turning win detection into O(1) per move
instead of O(n) per move (O(n) total over the whole game either way, but the O(1)-per-move version is the
answer that shows you thought about efficiency, not just correctness).

**O(1) win detection via running counts**: Maintain int[] rowCount, colCount, and two diagonal counters,
where each player's mark contributes +1 (or -1 for the other player, using values like +1/-1 rather than
0/1/2 for the two players) to the relevant row/col/diagonal counters. After each move, check ONLY the
row/column (and diagonal, if applicable) that the move touched — if any counter reaches ±n (board size), that
player has won. This avoids re-scanning the whole board on every move.

**Generalizing to NxN**: Because the O(1) approach already only depends on n (board size) rather than
hardcoded 3x3 logic, generalizing from 3x3 to NxN requires zero changes to the win-detection algorithm — it's
already parameterized by n. This is the most common follow-up, and a design that anticipated it (rather than
hardcoding "check exactly 3 in a row") handles it for free.

**Draw detection**: Track a simple move counter; if it reaches n*n with no winner, the game is a draw —
no need for any board scanning.`,

  diagram: `flowchart LR
    Move["Player X moves at (1,2)"] --> Update["rowCount[1] += 1\\ncolCount[2] += 1"]
    Update --> Check{"Does any updated\\ncounter == n?"}
    Check -->|Yes| Win["Player X wins"]
    Check -->|No| Continue["Game continues"]`,

  examples: [
    {
      title: 'Tic-Tac-Toe with O(1) win detection via running row/col/diagonal counts',
      language: 'java',
      code: `class TicTacToe {
    private final int n;
    private final int[] rows, cols;
    private int diagonal, antiDiagonal;
    private int movesPlayed;

    TicTacToe(int n) {
        this.n = n;
        rows = new int[n];
        cols = new int[n];
    }

    // player: 1 for the first player, -1 for the second — signed so a shared counter
    // can represent "n of player 1" (= +n) or "n of player 2" (= -n) without two separate arrays.
    int move(int row, int col, int player) {
        rows[row] += player;
        cols[col] += player;
        if (row == col) diagonal += player;
        if (row + col == n - 1) antiDiagonal += player;
        movesPlayed++;

        if (Math.abs(rows[row]) == n || Math.abs(cols[col]) == n
                || Math.abs(diagonal) == n || Math.abs(antiDiagonal) == n) {
            return player; // this move just won the game
        }
        return movesPlayed == n * n ? 0 : -2; // 0 = draw, -2 = game continues (sentinel)
    }
}
// O(1) per move: only the row/column/diagonal actually touched by this move
// is checked — no full-board scan is ever needed, and this works unchanged for any n.`,
      explanation:
        'Using signed +1/-1 contributions (instead of separate counters per player) means a single rows[] and cols[] array works for both players — a counter that reaches +n means player 1 swept that line, -n means player 2 did, cutting the state in half versus tracking each player\'s counts separately.',
    },
  ],

  productionExample: `The core efficiency insight — maintain incremental running aggregates updated per
event, instead of re-scanning all data after every change — is the same principle behind maintaining a
running total/count in a dashboard or analytics feature (e.g. an order-count-per-region metric updated on
each new order) rather than re-aggregating the entire dataset on every single update.`,

  commonMistakes: [
    'Scanning the full row/column/diagonal after every move (O(n) per move) instead of maintaining running counts (O(1) per move).',
    'Hardcoding win-checking logic for exactly 3-in-a-row, making the common "generalize to NxN" follow-up require a rewrite instead of already working.',
    'Using 0/1/2 (or separate boolean grids per player) instead of signed +1/-1 contributions, doubling the state needed for no benefit.',
    'Forgetting the anti-diagonal (row + col == n - 1) in addition to the main diagonal (row == col).',
    'Not tracking a simple move counter for O(1) draw detection, instead re-scanning the board for empty cells.',
  ],

  bestPractices: [
    'Maintain running row/column/diagonal counts, updated incrementally per move, for O(1) win detection.',
    'Use signed contributions (+1 / -1) so one set of counters serves both players.',
    'Design the win-check to be naturally parameterized by board size n from the start, so NxN generalization requires no changes.',
    'Track a simple move counter for O(1) draw detection instead of scanning for empty cells.',
  ],

  tradeoffs: [
    'Running counters (O(1) per move, slightly more state to maintain) vs full board scan per move (O(n) per move, simpler to write but noticeably slower for large n or long games).',
  ],

  interviewQuestions: [
    {
      question: 'Design Tic-Tac-Toe with an efficient win-checking algorithm. How would your design change if the board size became NxN?',
      answer: `I\'d avoid scanning the full board after every move and instead maintain running counts per
row, column, and both diagonals, updated incrementally as each move is made. Each player\'s move contributes
a signed value (+1 for player one, -1 for player two) to the relevant row/column/diagonal counters — after
updating, I only need to check whether the counter for the row/column (and diagonal, if applicable) that
this specific move touched has reached +n or -n, which means that player has won. This makes each move O(1)
instead of O(n) for a full-line scan. Because this design was already parameterized by board size n from the
start — never hardcoded to "check for exactly 3 in a row" — extending it to an NxN board requires zero
changes to the win-detection logic itself, only the board size parameter changes.`,
      followUps: [
        'How would you support an undo-last-move feature?',
        'How would you extend this to detect a win condition that isn\'t a straight line (e.g. a 2x2 block)?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Maintain running row[]/col[]/diagonal/antiDiagonal counts — O(1) win check per move.
- Use signed +1/-1 contributions so one counter array serves both players.
- Parameterize win-checking by n from the start — makes NxN generalization free.
- Track a move counter for O(1) draw detection instead of scanning for empty cells.`,

  flashcards: [
    { front: 'Why maintain running row/col/diagonal counts instead of scanning the board after each move?', back: 'It turns win detection into O(1) per move (only checking the line the move touched) instead of O(n) per move.' },
    { front: 'Why use signed +1/-1 contributions per player?', back: 'A single counter array serves both players — reaching +n means player 1 won that line, -n means player 2 did.' },
  ],

  quiz: [
    {
      question: 'Why does the running-counter approach to Tic-Tac-Toe win detection generalize to an NxN board with no algorithm changes?',
      options: [
        'It doesn\'t generalize without changes',
        'The win check was already parameterized by board size n, not hardcoded to 3',
        'NxN boards don\'t need win detection',
        'It only works for 3x3 boards',
      ],
      correctIndex: 1,
      explanation: 'Because the counters check against n (not a hardcoded 3), the same logic works unchanged for any board size.',
    },
  ],

  revisionSummary: `Maintain running row/column/diagonal counters (signed +1/-1 per player) updated
incrementally per move for O(1) win detection, parameterized by board size n so NxN generalization requires
no algorithm changes. Track a move counter for O(1) draw detection.`,

  relatedTopics: ['design-chess-game', 'oop-principles', 'arrays-and-strings'],

  externalResources: [
    { title: 'Design Tic-Tac-Toe — LeetCode 348', url: 'https://leetcode.com/problems/design-tic-tac-toe/', source: 'LeetCode', description: 'The algorithmic core of this LLD question, framed as a standalone coding problem.' },
  ],
};
