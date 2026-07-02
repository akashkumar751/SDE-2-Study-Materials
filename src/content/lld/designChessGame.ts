import type { Topic } from '@/types/content';

export const designChessGame: Topic = {
  slug: 'design-chess-game',
  title: 'Design: Chess Game',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['lld', 'machine-coding', 'oop-design', 'polymorphism'],
  companies: ['Amazon', 'Microsoft', 'Google'],
  frequentlyAsked: true,

  overview: `Chess is the classic "test real polymorphism, not just inheritance syntax" LLD question —
each piece type has genuinely different movement rules, and the entire design quality hinges on whether
move validation is expressed through polymorphic dispatch (each Piece knows its own legal moves) or a giant
switch statement (the naive, heavily-penalized approach).`,

  theory: `**Core entities**: Board (8x8 grid of Cell/Square), Piece (abstract base — King, Queen, Rook,
Bishop, Knight, Pawn as subclasses), Player, Move (from-cell, to-cell, piece, captured piece if any), Game
(owns board, players, turn state, move history).

**Polymorphic move validation — the central design decision**: Each Piece subclass implements its own
canMove(from, to, board) — a Rook checks straight-line movement with no pieces in between, a Knight checks
its distinctive L-shape (which, unlike every other piece, CAN jump over occupied squares), a Bishop checks
diagonal movement. This means Game/Board never need to know "if piece is a Rook, check X; if Knight, check
Y" — that's exactly the kind of type-checking conditional polymorphism is meant to eliminate.

**Check/checkmate detection**: After every candidate move, simulate it and check whether the moving
player's own King would be in check (attacked by any opposing piece) — a move that leaves your own King in
check is illegal, even if it looks locally valid for that piece. Checkmate = the king is in check AND no
legal move exists that removes the check (tried exhaustively across all of that player's pieces).

**Special-case moves as the interview's real depth test**: Castling (King + Rook move together, several
preconditions: neither has moved, squares between are empty, king isn't moving through check), en passant
(pawn-specific capture with a one-move window), and pawn promotion (reaching the back rank) are exactly the
follow-ups interviewers ask to see if the "simple" polymorphic design actually generalizes, or if it was too
rigid to accommodate exceptions.

**Move history / undo**: Storing a Move history (not just current board state) enables undo, and is
required infrastructure for both en passant (needs to know the immediately preceding move) and any "show
game replay" feature.`,

  diagram: `flowchart TB
    Game["Game"] --> Board["Board (8x8 Cells)"]
    Game --> Players["Player 1, Player 2"]
    Game --> History["Move History"]
    Board --> Cell["Cell(row, col)"]
    Cell --> Piece["Piece (abstract)"]
    Piece --> Rook & Bishop & Knight & Queen & King & Pawn
    Rook -.overrides.-> CanMove["canMove(from, to, board)"]
    Knight -.overrides.-> CanMove`,

  examples: [
    {
      title: 'Piece hierarchy with polymorphic move validation — no type-switching',
      language: 'java',
      code: `abstract class Piece {
    protected final Color color;
    Piece(Color color) { this.color = color; }
    abstract boolean canMove(Cell from, Cell to, Board board); // each subtype defines its own rule
}

class Rook extends Piece {
    Rook(Color color) { super(color); }
    boolean canMove(Cell from, Cell to, Board board) {
        if (from.row() != to.row() && from.col() != to.col()) return false; // must be straight-line
        return board.isPathClear(from, to); // no pieces in between
    }
}

class Knight extends Piece {
    Knight(Color color) { super(color); }
    boolean canMove(Cell from, Cell to, Board board) {
        int rowDiff = Math.abs(from.row() - to.row());
        int colDiff = Math.abs(from.col() - to.col());
        return (rowDiff == 2 && colDiff == 1) || (rowDiff == 1 && colDiff == 2);
        // NOTE: deliberately does NOT check isPathClear — a knight is the one
        // piece allowed to jump over occupied squares, which is exactly why
        // this logic belongs on Knight itself, not in a shared Board method.
    }
}

class Board {
    private final Cell[][] grid = new Cell[8][8];

    boolean isPathClear(Cell from, Cell to) {
        int rowStep = Integer.signum(to.row() - from.row());
        int colStep = Integer.signum(to.col() - from.col());
        int r = from.row() + rowStep, c = from.col() + colStep;
        while (r != to.row() || c != to.col()) {
            if (grid[r][c].getPiece() != null) return false;
            r += rowStep; c += colStep;
        }
        return true;
    }
}

class Game {
    boolean makeMove(Cell from, Cell to) {
        Piece piece = from.getPiece();
        if (piece == null || !piece.canMove(from, to, board)) return false; // polymorphic dispatch, no switch
        if (wouldLeaveOwnKingInCheck(piece, from, to)) return false; // simulate, then validate
        applyMove(from, to);
        return true;
    }
}`,
      explanation:
        'Notice Game.makeMove() never inspects what TYPE of piece is at "from" — it just calls piece.canMove(), and the correct subclass logic runs via polymorphic dispatch. This is the single design decision that most distinguishes a strong chess LLD answer from a weak one.',
    },
  ],

  productionExample: `The core lesson — "replace type-checking conditionals with polymorphic dispatch so
each type owns its own behavior" — is the same instinct behind the Strategy/Visitor patterns used in real
rule-engine code (e.g. a pricing or eligibility engine with many product-type-specific rules): a chess piece
hierarchy IS a rule engine where the "rule" is "what moves are legal for this piece type."`,

  commonMistakes: [
    'Writing Board or Game with a switch/if-else on piece type ("if piece instanceof Rook... else if instanceof Knight...") instead of polymorphic canMove().',
    'Forgetting that a Knight is the one piece that ignores isPathClear() — applying the shared path-clear check universally.',
    'Validating a move as legal for the piece type without also checking whether it would leave the mover\'s own King in check.',
    'Not maintaining move history, making en passant and undo/replay impossible to implement correctly later.',
    'Treating castling/en passant/promotion as afterthoughts bolted onto a rigid design instead of anticipating that special-case moves exist.',
  ],

  bestPractices: [
    'Give each Piece subclass its own canMove() — never centralize movement rules in Board/Game via type-switching.',
    'Always simulate a candidate move and re-check "is MY king now in check" before finalizing it as legal.',
    'Store full move history from the start — required for en passant, undo, and replay features.',
    'Explicitly design for special-case moves (castling, en passant, promotion) rather than treating the "normal" piece movement rules as the entire scope.',
  ],

  tradeoffs: [
    'Polymorphic per-piece canMove() (extensible, no central type-switch, more classes) vs a single Board method with a switch on piece type (fewer classes initially, but violates Open/Closed and gets unwieldy fast).',
  ],

  interviewQuestions: [
    {
      question: 'How would you design the class hierarchy for chess pieces so that adding move validation doesn\'t require a giant switch statement in the Board class?',
      answer: `Define an abstract Piece base class with an abstract canMove(from, to, board) method, and
one concrete subclass per piece type (Rook, Bishop, Knight, Queen, King, Pawn), each overriding canMove()
with its own specific movement rule — a Rook checks straight-line movement with a clear path, a Knight
checks its L-shaped offset (and deliberately does NOT check for a clear path, since it's the one piece
allowed to jump over occupied squares), a Bishop checks diagonal movement. The Board and Game classes then
never need to know or check what specific type of piece is being moved — they simply call
piece.canMove(from, to, board) and let polymorphic dispatch invoke the correct subclass's logic. This means
adding a new piece variant (or a chess variant with custom pieces) requires only a new Piece subclass, with
zero changes to Board or Game — directly following the Open/Closed Principle, versus a switch-statement
approach where every new piece type requires modifying a shared, growing conditional.`,
      followUps: [
        'How would you implement check and checkmate detection on top of this design?',
        'How would you handle special moves like castling and en passant without breaking the polymorphic design?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Google'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Piece (abstract) -> Rook/Bishop/Knight/Queen/King/Pawn, each overriding canMove().
- NEVER type-switch on piece type in Board/Game — that's what polymorphism is for.
- Knight is the one piece that skips the isPathClear() check (it jumps).
- A move is only legal if it doesn't leave the mover's own King in check — simulate before finalizing.
- Store move history: required for en passant, undo, and replay.`,

  flashcards: [
    { front: 'What single design decision most distinguishes a strong chess LLD answer?', back: 'Polymorphic canMove() per Piece subclass, instead of a type-switching if/else chain in Board or Game.' },
    { front: 'Why does Knight NOT use the shared isPathClear() check?', back: 'A Knight is the only piece allowed to jump over occupied squares — applying the shared path-clear check to it would be incorrect.' },
    { front: 'What must be checked in addition to a piece\'s own canMove() rule?', back: 'Whether the move would leave the mover\'s own King in check — such a move is illegal even if canMove() returns true.' },
  ],

  quiz: [
    {
      question: 'Why does a Knight\'s canMove() implementation deliberately skip the board\'s isPathClear() check?',
      options: [
        'It\'s a bug that should be fixed',
        'A Knight is the one piece allowed to jump over occupied squares',
        'Knights can only move one square at a time',
        'isPathClear() doesn\'t apply to any piece',
      ],
      correctIndex: 1,
      explanation: 'The Knight\'s L-shaped move is explicitly allowed to jump over pieces in between — this is a genuine rule difference, correctly expressed via that subclass\'s own canMove() logic.',
    },
  ],

  revisionSummary: `Chess LLD centers on polymorphic canMove() per Piece subclass instead of
type-switching. Validate moves in two steps: the piece's own movement rule, then whether the move leaves the
mover's own King in check. Maintain move history for en passant, undo, and replay.`,

  relatedTopics: ['oop-principles', 'design-tic-tac-toe', 'behavioral-patterns'],

  externalResources: [
    { title: 'Open/Closed Principle', url: 'https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle', source: 'Wikipedia', description: 'The OOP principle this design directly demonstrates via polymorphic Piece subclasses.' },
  ],
};
