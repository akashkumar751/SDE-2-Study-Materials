import type { Topic } from '@/types/content';

export const sqlFundamentals: Topic = {
  slug: 'sql-fundamentals',
  title: 'SQL Fundamentals',
  category: 'databases',
  subcategory: 'Databases',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['sql', 'transactions', 'acid', 'isolation-levels', 'joins'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `SQL fundamentals — especially transactions, isolation levels, and locking — are what separate
engineers who can write a query from engineers who can be trusted with a payments system. This topic focuses
on the conceptual depth interviewers actually probe: not syntax, but what ACID guarantees really mean and
what happens when concurrent transactions interact.`,

  theory: `**ACID**: Atomicity (a transaction's operations all succeed or all roll back, no partial state),
Consistency (a transaction moves the database from one valid state to another, respecting all constraints),
Isolation (concurrent transactions don't see each other's uncommitted intermediate state — degree
controlled by isolation level), Durability (once committed, a transaction's changes survive a crash).

**Isolation levels and the anomalies they prevent**:
- **Read Uncommitted** — no isolation; allows dirty reads (seeing another transaction's uncommitted
  changes). Rarely used in practice.
- **Read Committed** — prevents dirty reads; each query sees only committed data, but two queries in the
  same transaction can see different data if another transaction commits in between (non-repeatable read).
- **Repeatable Read** — prevents dirty and non-repeatable reads; the same row read twice in a transaction
  returns the same data, but a range query might see new rows inserted by another transaction (phantom
  read) — though MySQL's InnoDB actually prevents phantoms at this level via gap locking, going beyond the
  SQL standard's minimum guarantee.
- **Serializable** — the strongest; transactions behave as if executed one at a time, sequentially,
  preventing all anomalies, at the cost of the most locking/contention and lowest concurrency.

**Joins**: INNER JOIN (only matching rows in both tables), LEFT/RIGHT JOIN (all rows from one side, matched
rows from the other, NULL where unmatched), FULL OUTER JOIN (all rows from both sides). Join order and
available indexes are what the query planner uses to decide execution strategy (nested loop, hash join,
merge join) — this is why the same logical query can perform very differently depending on indexing.

**Locking**: Pessimistic locking (SELECT ... FOR UPDATE — acquire a lock before reading, blocking other
transactions from modifying/locking the same row until commit) vs optimistic locking (no lock taken; instead,
check a version/timestamp column at commit time and fail if it changed since read — better concurrency for
low-contention scenarios, but requires explicit conflict handling/retry logic in the application).

**Deadlocks**: Two transactions each holding a lock the other needs, waiting on each other forever. The
database detects this (via a wait-for graph) and forcibly rolls back one transaction (the "victim") to
break the cycle — application code must be prepared to retry a transaction that fails with a deadlock
error, and consistent lock-acquisition ordering across the codebase minimizes how often this happens.

**Normalization vs denormalization**: Normalization (3NF and beyond) eliminates data redundancy and update
anomalies by splitting data into well-structured related tables — correctness-first. Denormalization
deliberately introduces redundancy (duplicating data across tables) to avoid expensive joins on hot read
paths — a performance-first trade-off, common in read-heavy systems and specifically in the read side of
CQRS.`,

  diagram: `flowchart TB
    subgraph Isolation["Isolation Levels (weakest to strongest)"]
        RU["Read Uncommitted\\n(dirty reads allowed)"]
        RC["Read Committed\\n(no dirty reads)"]
        RR["Repeatable Read\\n(no dirty/non-repeatable reads)"]
        S["Serializable\\n(fully isolated, most locking)"]
    end
    RU --> RC --> RR --> S`,

  examples: [
    {
      title: 'Optimistic locking with a version column',
      language: 'sql',
      code: `-- Read the current version alongside the data
SELECT balance, version FROM accounts WHERE id = 123;
-- (application computes new_balance = balance - amount)

-- Update only succeeds if version hasn't changed since the read
UPDATE accounts
SET balance = :new_balance, version = version + 1
WHERE id = 123 AND version = :version_read_earlier;
-- If 0 rows affected: someone else modified this row first — retry or fail the operation.`,
    },
    {
      title: 'Pessimistic locking to prevent a race on a limited-inventory decrement',
      language: 'sql',
      code: `BEGIN;
SELECT quantity FROM inventory WHERE sku = 'ABC123' FOR UPDATE; -- locks the row
-- other transactions trying to SELECT ... FOR UPDATE the same row now block here
UPDATE inventory SET quantity = quantity - 1 WHERE sku = 'ABC123';
COMMIT; -- lock released`,
    },
  ],

  productionExample: `A portfolio-update job reading and writing account balances used optimistic locking
(a version column) rather than row-level pessimistic locks, since contention was low (most updates touch
different accounts) — this avoided unnecessary lock contention for the common case, while still catching
the rare genuine conflict (two concurrent updates to the same account) via the version check failing,
triggering an application-level retry.`,

  commonMistakes: [
    'Using SELECT ... FOR UPDATE (pessimistic locking) by default even when contention is low, adding unnecessary lock contention.',
    'Using optimistic locking without actually handling the retry/conflict case in application code, silently swallowing failed updates.',
    'Not understanding which anomalies a given isolation level actually prevents, leading to subtle bugs assumed to be "impossible" under the chosen level.',
    'Denormalizing prematurely, before profiling shows joins are actually a bottleneck — adding update-anomaly risk for no measured benefit.',
    'Not having a retry strategy for deadlock-related transaction failures, causing user-visible errors for a normally-transient condition.',
  ],

  bestPractices: [
    'Default to Read Committed (or your database\'s default) unless you have a specific reason for stronger isolation, and reach for Serializable only when true serial-equivalent behavior is required.',
    'Use optimistic locking for low-contention, high-throughput scenarios; pessimistic locking for high-contention scenarios where retries would be frequent/expensive.',
    'Establish a consistent lock/resource acquisition order across the codebase to minimize deadlock frequency.',
    'Build deadlock retry logic into any code path that does multi-row locking transactions.',
    'Normalize by default; denormalize deliberately and only where profiling justifies it.',
  ],

  tradeoffs: [
    'Stronger isolation (fewer anomalies, more correctness guarantees) vs weaker isolation (more concurrency, higher throughput).',
    'Pessimistic locking (prevents conflicts outright, but serializes contended access) vs optimistic locking (higher concurrency, but requires explicit conflict handling).',
    'Normalization (no redundancy, correctness-friendly) vs denormalization (faster reads, but redundant data to keep in sync).',
  ],

  interviewQuestions: [
    {
      question: 'Explain the difference between Read Committed and Repeatable Read, with a concrete example of the anomaly each allows or prevents.',
      answer: `Under Read Committed, each individual query within a transaction only sees data committed
before that query started — but if you run the same SELECT twice in the same transaction, and another
transaction commits a change to that data in between, the second SELECT can return different results (a
non-repeatable read). Repeatable Read fixes this: within a transaction, repeated reads of the same row
always return the same data, as if a consistent snapshot were taken at the transaction's start. The
trade-off is Repeatable Read holds this consistency at some concurrency cost, and (per the SQL standard,
though not always in practice — e.g. MySQL InnoDB\'s gap locking) can still allow phantom reads, where a
range query might see new rows another transaction inserted.`,
      followUps: [
        'Why does MySQL\'s InnoDB prevent phantom reads at Repeatable Read even though the SQL standard doesn\'t require it?',
        'What isolation level would you pick for a financial ledger transaction, and why?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'Razorpay'],
      difficulty: 'hard',
    },
    {
      question: 'When would you choose optimistic locking over pessimistic locking, and what does your application code need to handle?',
      answer: `Optimistic locking is preferable when contention is low — most transactions touch
different rows, so taking a pessimistic lock on every read would add unnecessary serialization overhead
for the common case where no conflict would have happened anyway. It works by checking a version/timestamp
column at write time: if it changed since you read it, someone else modified the row first, and your
update affects zero rows. The application MUST explicitly detect this (checking rows-affected == 0) and
either retry the whole read-modify-write cycle or surface a conflict to the user — unlike pessimistic
locking, the database won\'t block/serialize this for you.`,
      companyTags: ['Amazon', 'Razorpay', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- ACID: Atomicity, Consistency, Isolation, Durability.
- Isolation levels (weak to strong): Read Uncommitted -> Read Committed -> Repeatable Read -> Serializable.
- Anomalies: dirty read, non-repeatable read, phantom read — each stronger level prevents more.
- Pessimistic lock (SELECT FOR UPDATE) vs optimistic lock (version column, check-on-write, app must retry).
- Deadlocks: DB detects via wait-for graph, rolls back a victim — app must retry.
- Normalize by default; denormalize deliberately for measured read-performance needs.`,

  flashcards: [
    { front: 'What does Repeatable Read guarantee that Read Committed doesn\'t?', back: 'The same row read twice within a transaction always returns the same data, even if another transaction commits a change in between.' },
    { front: 'Optimistic vs pessimistic locking?', back: 'Pessimistic: lock before reading, blocks others. Optimistic: no lock, check a version at write time, app must retry on conflict.' },
    { front: 'How does a database resolve a deadlock?', back: 'Detects the circular wait via a wait-for graph and forcibly rolls back one transaction (the victim) to break the cycle.' },
  ],

  quiz: [
    {
      question: 'Which isolation level allows a transaction to read another transaction\'s uncommitted changes?',
      options: ['Read Committed', 'Read Uncommitted', 'Repeatable Read', 'Serializable'],
      correctIndex: 1,
      explanation: 'Read Uncommitted is the weakest level and permits dirty reads — seeing uncommitted data from other transactions.',
    },
  ],

  revisionSummary: `ACID underpins transactional correctness. Isolation levels trade concurrency for
protection against dirty/non-repeatable/phantom reads. Prefer optimistic locking for low contention,
pessimistic for high contention. Normalize by default, denormalize only where measured.`,

  relatedTopics: ['mysql-deep-dive', 'query-optimization'],

  externalResources: [
    {
      title: 'MySQL Transaction Isolation Levels',
      url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html',
      source: 'MySQL',
      description: 'Official reference for what each isolation level actually guarantees in InnoDB.',
    },
  ],
};
