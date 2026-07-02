import type { Topic } from '@/types/content';

export const mysqlDeepDive: Topic = {
  slug: 'mysql-deep-dive',
  title: 'MySQL Deep Dive',
  category: 'databases',
  subcategory: 'Databases',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['mysql', 'innodb', 'indexing', 'replication'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `MySQL (InnoDB specifically) is the default relational store across most product companies'
backend stacks. This topic goes past "SQL fundamentals" into MySQL/InnoDB-specific internals — index
structure, replication, and connection pooling — the depth that separates "I've used MySQL" from "I've
diagnosed a production MySQL incident."`,

  theory: `**InnoDB's clustered index**: Every InnoDB table is organized as a B+ tree clustered on its
primary key — the actual row data lives at the leaf nodes of this tree, not in a separate heap file. This
means primary key lookups are extremely fast (the index IS the data), but it also means a poorly-chosen
primary key (e.g. a random UUID) causes expensive page splits and fragmentation as rows are inserted
out of physical order — which is why auto-incrementing or otherwise monotonic primary keys are generally
preferred for InnoDB write performance.

**Secondary indexes**: A secondary index's leaf nodes store the primary key value, not the row itself — so
looking up a row via a secondary index requires a second lookup into the clustered index (a "bookmark
lookup") unless the query is a covering index query (all needed columns are present in the secondary index
itself, avoiding the second lookup entirely).

**Composite index column order matters**: An index on (a, b, c) can efficiently serve queries filtering on
a, or a+b, or a+b+c (left-prefix matching), but NOT a query filtering only on b or c alone — the query
planner can't use the index to skip to arbitrary b values without first fixing a. This is one of the most
common "why isn't my index being used" interview/production questions.

**Replication**: Asynchronous replication (the traditional default — primary commits and returns to the
client without waiting for replicas, replicas apply the binlog independently) offers the best write
latency but risks losing recently-committed data if the primary fails before a replica catches up.
Semi-synchronous replication requires at least one replica to acknowledge receipt (not necessarily
application) of a transaction before the primary considers it committed, reducing (not eliminating) that
data-loss window at some latency cost. Fully synchronous replication (as in Group Replication/InnoDB
Cluster) provides the strongest consistency at the highest latency cost.

**Connection pooling**: Each MySQL connection has real memory/resource overhead server-side, and connection
setup (especially over TLS) has real latency — connection pools (e.g. HikariCP) amortize this by reusing
a fixed set of live connections instead of opening one per request. Pool sizing matters: too small causes
request queuing/timeouts under load; too large can overwhelm the database with more concurrent work than
it can efficiently handle (counterintuitively, a smaller, well-tuned pool often outperforms a very large one
under contention, since the DB itself has limited parallelism for a given hardware profile).

**EXPLAIN and the query planner**: EXPLAIN shows the execution plan MySQL's optimizer chose — which
index (if any) is used, estimated rows examined, join type (ref/range/ALL, where ALL means a full table
scan). This is the primary tool for diagnosing why a query is slow, and often reveals a missing or
wrongly-ordered composite index.`,

  diagram: `flowchart TB
    subgraph Clustered["Clustered Index (Primary Key) B+ Tree"]
        PK["Leaf nodes contain FULL ROW DATA"]
    end
    subgraph Secondary["Secondary Index B+ Tree"]
        SEC["Leaf nodes contain PRIMARY KEY value only"]
    end
    Secondary -->|"bookmark lookup\\n(unless covering index)"| Clustered`,

  examples: [
    {
      title: 'Composite index left-prefix matching',
      language: 'sql',
      code: `CREATE INDEX idx_user_status_date ON orders (user_id, status, created_at);

-- Uses the index efficiently (left-prefix: user_id, then user_id+status)
SELECT * FROM orders WHERE user_id = 42;
SELECT * FROM orders WHERE user_id = 42 AND status = 'PENDING';
SELECT * FROM orders WHERE user_id = 42 AND status = 'PENDING' AND created_at > '2026-01-01';

-- Does NOT use this index efficiently (skips user_id, the leftmost column)
SELECT * FROM orders WHERE status = 'PENDING';`,
    },
    {
      title: 'Reading an EXPLAIN plan to spot a missing index',
      language: 'sql',
      code: `EXPLAIN SELECT * FROM orders WHERE customer_email = 'user@example.com';
-- type: ALL, rows: 500000, key: NULL
-- "type: ALL" = full table scan; "key: NULL" = no index used.
-- Fix: CREATE INDEX idx_customer_email ON orders (customer_email);
-- Re-running EXPLAIN afterward should show type: ref, key: idx_customer_email, rows: ~1`,
    },
  ],

  productionExample: `A slow-query investigation on an order-lookup endpoint found EXPLAIN reporting a
full table scan (type: ALL) on a table with millions of rows, despite an existing composite index — the
query filtered on the second column of the index without the first, so the index couldn\'t be used via
left-prefix matching. Reordering the index (or adding a new one matching the actual query pattern) turned
the scan into an indexed lookup, cutting query time by orders of magnitude.`,

  commonMistakes: [
    'Using a random (non-monotonic) primary key like a UUID on a high-write InnoDB table, causing page splits and fragmentation.',
    'Creating a composite index in the wrong column order relative to actual query filter patterns, silently making it unusable for common queries.',
    'Not running EXPLAIN before assuming a slow query needs a code-level fix rather than an indexing fix.',
    'Sizing a connection pool far larger than the database can efficiently parallelize, causing more contention rather than more throughput.',
    'Relying on asynchronous replication for data that truly cannot tolerate any loss, without understanding the failover data-loss window this implies.',
  ],

  bestPractices: [
    'Prefer auto-incrementing or otherwise monotonic primary keys for InnoDB tables under write load.',
    'Order composite index columns to match actual query filter patterns (most selective/most commonly-filtered-alone column first, when patterns allow).',
    'Use EXPLAIN routinely on new or slow queries, not just during incident response.',
    'Size connection pools based on measured database capacity, not an arbitrarily large number "to be safe."',
    'Use semi-synchronous or synchronous replication for data where the async data-loss window is genuinely unacceptable.',
  ],

  tradeoffs: [
    'Asynchronous replication (best write latency, risk of data loss on failover) vs semi-sync/sync (safer, higher write latency).',
    'More indexes (faster reads for those query patterns) vs fewer indexes (faster writes, since every index must be updated on every write, less storage).',
    'Larger connection pool (more concurrent request handling, up to a point) vs smaller pool (less DB-side contention, sometimes higher net throughput).',
  ],

  debugging: `Use EXPLAIN (and EXPLAIN ANALYZE where available) to see the actual chosen execution
plan. Check the slow query log for queries exceeding a latency threshold in production. Monitor
connection pool saturation (active vs idle connections) as an early sign of undersized pooling or a slow
downstream query holding connections too long.`,

  optimization: `Add covering indexes for hot read queries where the join/lookup overhead of the
clustered-index bookmark lookup itself is the bottleneck. Batch writes where possible to amortize
per-statement overhead. Consider read replicas for read-heavy workloads to offload the primary.`,

  interviewQuestions: [
    {
      question: 'Why does an auto-incrementing primary key generally perform better than a random UUID for a high-write InnoDB table?',
      answer: `InnoDB stores table data physically ordered by primary key (the clustered index) — inserting
rows in increasing primary-key order appends to the end of the B+ tree efficiently. A random UUID primary
key causes each insert to land at a random position within the tree, forcing frequent page splits and
leaving the data physically fragmented across disk, which hurts both insert throughput and later range-scan
performance. This is a MySQL/InnoDB-specific consideration — a monotonic key isn\'t universally "better,"
it\'s specifically better for InnoDB\'s clustered-index storage model.`,
      followUps: ['How would you get UUID-like external identifiers while keeping a monotonic internal primary key?'],
      companyTags: ['Amazon', 'Flipkart', 'Razorpay'],
      difficulty: 'medium',
    },
    {
      question: 'You have an index on (user_id, status, created_at) but a query filtering only on status is slow. Why, and how would you fix it?',
      answer: `Composite indexes support left-prefix matching — this index can efficiently serve queries
filtering on user_id alone, user_id+status, or all three columns, but not on status alone, since the
index is physically sorted by user_id first. A query filtering only on status can\'t use this index to
narrow the search (it would need to scan the whole index or the whole table), so MySQL likely falls back
to a full table scan. The fix is either reordering the index (if status-only queries are common enough to
justify (status, user_id, created_at) or a dedicated index) or adding a separate index specifically on
status if that access pattern is common and distinct from the existing one\'s use case.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- InnoDB clustered index: primary key IS the data\'s physical order (B+ tree leaves hold full rows).
- Secondary index: leaf holds PK value only -> bookmark lookup into clustered index (unless covering).
- Composite index: left-prefix matching only — column order must match query filter patterns.
- EXPLAIN: check type (ALL = full scan, bad) and key (which index, if any, was used).
- Async replication: fastest, risk of data loss on failover. Semi-sync/sync: safer, slower.`,

  flashcards: [
    { front: 'Why prefer auto-increment PKs over UUIDs in InnoDB?', back: 'InnoDB\'s clustered index physically orders rows by PK — monotonic keys avoid page splits/fragmentation on insert.' },
    { front: 'What does "left-prefix matching" mean for composite indexes?', back: 'An index on (a,b,c) serves queries on a, a+b, or a+b+c, but not b or c alone.' },
    { front: 'What does EXPLAIN "type: ALL" mean?', back: 'A full table scan — no usable index was found for the query.' },
  ],

  quiz: [
    {
      question: 'An index exists on (user_id, status). Which query can efficiently use this index?',
      options: [
        'WHERE status = \'ACTIVE\'',
        'WHERE user_id = 5',
        'A query filtering only on created_at',
        'None of these',
      ],
      correctIndex: 1,
      explanation: 'Composite indexes support left-prefix matching — filtering on user_id (the leftmost column) alone can use the index; status alone cannot.',
    },
  ],

  revisionSummary: `InnoDB clusters data by primary key — prefer monotonic keys. Composite indexes only
serve left-prefix query patterns. Use EXPLAIN to diagnose slow queries before assuming a code-level fix.
Async replication is fastest but risks data loss on failover; semi-sync/sync trade latency for safety.`,

  relatedTopics: ['sql-fundamentals', 'query-optimization'],

  externalResources: [
    {
      title: 'InnoDB Storage Engine Documentation',
      url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-storage-engine.html',
      source: 'MySQL',
      description: 'Official docs on the clustered index, locking, and replication internals.',
    },
    {
      title: 'MySQL Replication',
      url: 'https://dev.mysql.com/doc/refman/8.4/en/replication.html',
      source: 'MySQL',
      description: 'Official reference for async, semi-sync, and group replication configurations.',
    },
  ],
};
