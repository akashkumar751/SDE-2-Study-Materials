import type { Topic } from '@/types/content';

export const designLibraryManagement: Topic = {
  slug: 'design-library-management',
  title: 'Design: Library Management System',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['lld', 'machine-coding', 'oop-design'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],

  overview: `Library Management System tests entity-relationship modeling more than tricky algorithms —
the key distinction that separates a strong answer from a weak one is correctly separating "Book" (the
conceptual title/work) from "BookCopy" (a specific physical item that can actually be checked out), which
naive designs conflate into one class.`,

  theory: `**The Book vs BookCopy distinction — the central modeling decision**: A library owns MULTIPLE
physical copies of the same book (same ISBN, title, author), but each individual copy has its own
availability status, condition, and checkout history. Modeling "Book" as the single source of truth for
checkout state is wrong — it can't represent "3 of 5 copies are checked out." The fix: Book holds
shared metadata (title, author, ISBN); BookCopy references a Book and independently tracks its own status
(AVAILABLE, CHECKED_OUT, RESERVED, LOST) and which specific physical item it is (barcode/copy ID).

**Core entities**: Book (metadata), BookCopy (physical instance + status), Member (borrower, has
borrowing limit and history), Librarian (staff, performs checkout/return/administrative actions),
Checkout/Loan (BookCopy + Member + checkout date + due date + return date), Reservation (Member waiting for
a currently-checked-out Book).

**Search**: Members need to search by title, author, or ISBN — this is naturally an index/catalog concern
(map ISBN/author/title -> list of Book), kept separate from the BookCopy availability tracking, since search
result relevance doesn't care about copy-level status (a book that's fully checked out should still appear
in search results, just marked unavailable).

**Checkout/return flow and fines**: Checkout requires finding an AVAILABLE BookCopy of the requested Book,
marking it CHECKED_OUT, and creating a Loan record with a due date. Return marks the copy AVAILABLE again and
calculates any overdue fine (a pluggable FineCalculationStrategy, following the same Strategy-pattern
instinct as [[design-parking-lot]]'s pricing). If a Reservation exists for that Book, the newly-available
copy should be earmarked for the next member in the reservation queue rather than immediately re-offered to
anyone.

**Borrowing limits**: A Member typically has a maximum number of concurrently checked-out books — enforced
at checkout time by checking the member's current active Loan count before allowing a new one.`,

  diagram: `flowchart TB
    Book["Book\\n(title, author, ISBN)"] --> Copy1["BookCopy #1\\n(AVAILABLE)"]
    Book --> Copy2["BookCopy #2\\n(CHECKED_OUT)"]
    Copy2 --> Loan["Loan\\n(member, checkoutDate, dueDate)"]
    Loan --> Member["Member"]
    Book -.waiting list.-> Reservation["Reservation Queue"]
    Reservation --> Member2["Member (next in line)"]`,

  examples: [
    {
      title: 'Book vs BookCopy separation, with checkout enforcing availability and borrowing limits',
      language: 'java',
      code: `class Book {
    private final String isbn, title, author;
    private final List<BookCopy> copies = new ArrayList<>();
}

enum CopyStatus { AVAILABLE, CHECKED_OUT, RESERVED, LOST }

class BookCopy {
    private final String copyId;
    private final Book book;
    private CopyStatus status = CopyStatus.AVAILABLE;
}

class Loan {
    private final BookCopy copy;
    private final Member member;
    private final LocalDate checkoutDate, dueDate;
    private LocalDate returnDate; // null while still checked out
}

class Library {
    private static final int MAX_BOOKS_PER_MEMBER = 5;
    private final Map<String, List<Loan>> activeLoansByMember = new HashMap<>();

    synchronized Loan checkout(Book book, Member member) {
        List<Loan> memberLoans = activeLoansByMember.getOrDefault(member.getId(), List.of());
        if (memberLoans.size() >= MAX_BOOKS_PER_MEMBER) {
            throw new IllegalStateException("Borrowing limit reached");
        }

        BookCopy availableCopy = book.getCopies().stream()
            .filter(c -> c.getStatus() == CopyStatus.AVAILABLE)
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("No copies available"));

        availableCopy.setStatus(CopyStatus.CHECKED_OUT); // atomic within this synchronized method
        Loan loan = new Loan(availableCopy, member, LocalDate.now(), LocalDate.now().plusWeeks(2));
        activeLoansByMember.computeIfAbsent(member.getId(), k -> new ArrayList<>()).add(loan);
        return loan;
    }

    BigDecimal returnCopy(Loan loan, FineCalculationStrategy fineStrategy) {
        loan.getCopy().setStatus(CopyStatus.AVAILABLE);
        loan.setReturnDate(LocalDate.now());
        activeLoansByMember.get(loan.getMember().getId()).remove(loan);
        return fineStrategy.calculateFine(loan); // pluggable, e.g. flat-per-day-overdue
    }
}`,
      explanation:
        'Filtering book.getCopies() for the first AVAILABLE one — rather than treating "Book" as having a single status — is exactly what makes multi-copy checkout correct: five copies of the same Book can be in five different states simultaneously, which a single-status-per-Book design could never represent.',
    },
  ],

  productionExample: `The Book/BookCopy split mirrors a very common real-world modeling pattern: a
"Product" (catalog metadata, e.g. a specific smartphone model) vs individual "Inventory Units" (each with
its own serial number, warehouse location, and status) in an e-commerce or warehouse system — conflating
catalog-level and instance-level state is a recurring LLD anti-pattern across many domains, not just
libraries.`,

  commonMistakes: [
    'Conflating Book and BookCopy into a single class, making it impossible to represent "3 of 5 copies are checked out."',
    'Tracking checkout status as a field on Book instead of on the specific BookCopy.',
    'Not enforcing a per-member borrowing limit at checkout time.',
    'Hardcoding fine calculation logic instead of a pluggable strategy, complicating the inevitable "different fine policy for students vs faculty" follow-up.',
    'Not making the "find an available copy and mark it checked out" step atomic, risking two members being assigned the same copy under concurrency.',
  ],

  bestPractices: [
    'Separate Book (shared metadata) from BookCopy (individual physical instance + status) from the start.',
    'Enforce borrowing limits and copy availability checks at checkout time, atomically.',
    'Use a pluggable FineCalculationStrategy rather than hardcoding overdue-fine logic.',
    'Keep search/catalog indexing (by title/author/ISBN) separate from copy-level availability tracking.',
    'Model reservations so a freed-up copy is earmarked for the next queued member, not first-come-first-served among all members.',
  ],

  tradeoffs: [
    'Book/BookCopy separation (correctly models multi-copy availability, more classes) vs a single Book class with a status field (simpler initially, but structurally incapable of representing partial availability across copies).',
  ],

  interviewQuestions: [
    {
      question: 'A library has 5 physical copies of the same book. How would you model this so checkout correctly tracks which specific copies are available?',
      answer: `I\'d separate the conceptual "Book" (shared metadata: title, author, ISBN) from "BookCopy"
(an individual physical instance, with its own copyId and status: AVAILABLE, CHECKED_OUT, RESERVED, or
LOST). Book holds a list of its BookCopy instances. On checkout, the system searches that Book\'s copies for
one with AVAILABLE status, and if found, atomically marks that SPECIFIC copy as CHECKED_OUT and creates a
Loan record linking that copy, the member, and due date — the other 4 copies remain independently trackable
and unaffected. This correctly represents partial availability (e.g. 3 of 5 copies checked out at once),
which a design that put a single status field directly on Book could never represent, since Book would only
be able to express one status for the entire title regardless of how many physical copies actually exist.`,
      followUps: [
        'How would you handle a reservation queue when a member wants a book that\'s fully checked out?',
        'How would you calculate and apply overdue fines in a way that\'s easy to change later?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Book (shared metadata) vs BookCopy (individual physical instance + status) — the central split.
- Checkout: find an AVAILABLE BookCopy of the Book, atomically mark CHECKED_OUT, create a Loan.
- Enforce per-member borrowing limits at checkout time.
- Use a pluggable FineCalculationStrategy for overdue fines.
- Keep catalog search separate from copy-level availability tracking.`,

  flashcards: [
    { front: 'Why separate Book from BookCopy?', back: 'A library has multiple physical copies of the same book, each with independent availability status — a single Book class can\'t represent "3 of 5 copies checked out."' },
    { front: 'What must checkout do atomically?', back: 'Find an available copy and mark it checked out in one atomic step, to prevent two members being assigned the same physical copy under concurrency.' },
  ],

  quiz: [
    {
      question: 'Why is putting a single "status" field directly on the Book class (instead of on BookCopy) a design flaw?',
      options: [
        'It uses more memory',
        'It cannot represent a library owning multiple copies with independently varying availability',
        'Book should not have any fields',
        'There is no real flaw',
      ],
      correctIndex: 1,
      explanation: 'A library commonly owns multiple copies of the same book; only a per-copy status field can represent that some copies are checked out while others remain available.',
    },
  ],

  revisionSummary: `The central design decision is separating Book (shared metadata) from BookCopy
(individual instance + status), enabling correct multi-copy availability tracking. Checkout must atomically
find-and-claim an available copy, enforce borrowing limits, and use a pluggable fine strategy.`,

  relatedTopics: ['design-parking-lot', 'behavioral-patterns', 'oop-principles'],

  externalResources: [
    { title: 'Single Responsibility Principle', url: 'https://en.wikipedia.org/wiki/Single-responsibility_principle', source: 'Wikipedia', description: 'The principle underlying the Book/BookCopy separation — each class has one reason to change.' },
  ],
};
