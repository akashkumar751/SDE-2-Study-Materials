import type { Topic } from '@/types/content';

export const queryOptimization: Topic = {
  slug: 'query-optimization',
  title: 'Query Optimization',
  category: 'databases',
  subcategory: 'Databases',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['sql', 'performance', 'indexing', 'n-plus-one'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Query optimization is the single most impactful skill for backend performance work — a slow
endpoint is far more often a query problem than a code problem. This topic covers the practical diagnostic
process and the recurring anti-patterns (N+1 queries especially) that show up in nearly every real
production performance investigation.`,

  theory: `**The N+1 query problem**: Fetching a list of N parent records, then issuing one additional
query per parent to fetch related child data (N+1 total queries) instead of a single join or batch query.
Extremely common with ORMs (Hibernate/JPA lazy loading is the classic culprit) — looks fine in code review
since each individual query is simple, but devastates performance at scale as N grows.

**Reading EXPLAIN output**: Look at rows examined (estimated rows scanned — should be close to rows
actually needed), type/access method (index lookup vs full scan), and key (which index, if any, was
chosen). A query examining far more rows than it returns is a strong signal of a missing or unusable index.

**Covering indexes**: An index that includes every column a query needs (in the WHERE clause, SELECT
list, and ORDER BY) lets the database satisfy the entire query from the index alone, without a bookmark
lookup into the full row — often the single biggest optimization available for a hot read query.

**Query rewriting**: Some logically-equivalent queries perform very differently — e.g. a correlated
subquery (re-executed per outer row) vs an equivalent JOIN (typically much faster since the optimizer can
use set-based execution); SELECT * fetching unneeded columns/bytes vs selecting only needed columns; OR
conditions across different columns (often preventing index use) vs UNION of two indexed queries.

**Batching**: Replacing N individual INSERT/UPDATE statements with a single batched statement (or a
bulk INSERT ... VALUES (...), (...), (...)) dramatically reduces round-trip and per-statement overhead
compared to looping one statement at a time.

**Pagination performance**: Deep OFFSET-based pagination (OFFSET 100000 LIMIT 20) still requires the
database to scan and discard all 100,000 skipped rows even though it returns only 20 — cursor-based
pagination (WHERE id > :last_seen_id ORDER BY id LIMIT 20) avoids this entirely by seeking directly via an
index.`,

  diagram: `flowchart TB
    Bad["N+1 Pattern"] --> Q1["1 query: SELECT * FROM orders"]
    Q1 --> Loop["For each of N orders..."]
    Loop --> QN["...1 query: SELECT * FROM items WHERE order_id = ?"]
    QN -->|"N queries total"| Slow["Slow: N+1 round trips"]

    Good["Fixed: single join / batch fetch"] --> Q2["1 query: SELECT * FROM orders\\nJOIN items ON items.order_id = orders.id"]
    Q2 --> Fast["Fast: 1 round trip"]`,

  examples: [
    {
      title: 'N+1 query bug and the fix',
      language: 'java',
      code: `// BUG: lazy-loaded collection triggers 1 query per order (N+1 total)
List<Order> orders = orderRepository.findAll(); // 1 query
for (Order order : orders) {
    order.getItems().size(); // triggers a SEPARATE query per order due to lazy loading
}

// FIX: fetch join loads orders AND items in a single query
@Query("SELECT o FROM Order o JOIN FETCH o.items")
List<Order> findAllWithItems(); // 1 query total, regardless of N`,
      explanation:
        'JOIN FETCH tells JPA/Hibernate to eagerly load the association in the same query instead of lazily triggering a separate query per parent row.',
    },
    {
      title: 'Rewriting a correlated subquery as a JOIN',
      language: 'sql',
      code: `-- SLOW: correlated subquery re-executes for every row in orders
SELECT o.id, o.total,
       (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
FROM orders o;

-- FASTER: JOIN + GROUP BY lets the optimizer use set-based execution
SELECT o.id, o.total, COUNT(oi.id) AS item_count
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id, o.total;`,
    },
  ],

  productionExample: `A dashboard endpoint listing 50 transactions per page was making 51 database
queries (1 for the list, 50 for each transaction's related account lookup) due to lazy-loaded JPA
associations — invisible in any single query's execution time, but adding up to hundreds of milliseconds of
pure round-trip latency. Switching to a single JOIN FETCH query eliminated 50 of those 51 round trips.`,

  commonMistakes: [
    'Triggering N+1 queries via ORM lazy-loading without realizing it (each query looks fast in isolation).',
    'Assuming a slow endpoint needs a code-level algorithm fix before checking EXPLAIN and query patterns first.',
    'Using SELECT * when only a few columns are needed, preventing the use of a covering index and increasing network/memory overhead.',
    'Using deep offset-based pagination on a large, frequently-queried table instead of cursor-based pagination.',
    'Looping single-row INSERT/UPDATE statements instead of batching them.',
  ],

  bestPractices: [
    'Enable SQL logging (or use an APM tool) in development/staging to catch N+1 patterns before they reach production.',
    'Use EXPLAIN routinely, not just during incident response, on any new or modified query touching a large table.',
    'Select only the columns actually needed, and design covering indexes for genuinely hot read queries.',
    'Batch writes wherever a loop of single-row statements would otherwise be issued.',
    'Prefer cursor-based pagination for large, frequently-paginated datasets.',
  ],

  tradeoffs: [
    'More indexes for read optimization vs slower writes and more storage (every index must be maintained on every write).',
    'Eager fetching (fewer queries, more data transferred per request) vs lazy fetching (more queries, but only fetches what\'s actually accessed).',
  ],

  optimization: `The general diagnostic order: (1) EXPLAIN the slow query to see if an index is missing
or unusable, (2) check for N+1 patterns if the slow path involves an ORM and a collection/list, (3) check
if the query is doing more work than necessary (SELECT *, unnecessary subqueries, missing covering index),
(4) only then consider caching or denormalization as a more invasive fix.`,

  interviewQuestions: [
    {
      question: 'What is the N+1 query problem, and how do you detect and fix it?',
      answer: `It happens when fetching a list of N parent records triggers one additional query per
parent to fetch related data — N+1 queries total instead of one join/batch query. It's especially common
with ORMs using lazy-loaded associations: code that iterates a list and accesses a lazy relationship
(order.getItems()) looks completely normal, but silently fires a separate query per iteration. Detection:
enable SQL logging in development and watch for a suspiciously high, N-proportional query count for a
single logical request; or use an APM tool that flags repeated near-identical queries within one request.
The fix is typically a JOIN FETCH (or the ORM's equivalent eager-loading hint) to retrieve parent and child
data in a single query.`,
      followUps: [
        'Why doesn\'t this show up as an obviously "slow query" in a slow query log?',
        'When would eager loading (avoiding N+1 always) actually be the wrong default?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'medium',
    },
    {
      question: 'A query returns correct results but is slow on a large table. Walk me through your diagnostic process.',
      answer: `Start with EXPLAIN to see the actual execution plan: is an index being used at all (type/
key columns), and how many rows are being examined relative to how many are returned? A large gap there
usually means a missing or wrongly-ordered composite index. If indexing looks fine, check for N+1 query
patterns if the code path involves an ORM. Then check the query itself for inefficiencies — SELECT *
fetching unneeded columns, correlated subqueries that could be rewritten as joins, or deep offset-based
pagination that scans and discards many rows. Only after exhausting query-level fixes would I consider
caching or denormalization, since those add complexity/staleness risk that a proper index or query rewrite
often avoids entirely.`,
      companyTags: ['Amazon', 'Flipkart', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- N+1: 1 query for a list + 1 query per item for related data. Fix with JOIN FETCH / eager loading.
- EXPLAIN first: check rows examined vs returned, and whether/which index is used.
- Covering index: includes every column the query needs — avoids the bookmark lookup entirely.
- Rewrite correlated subqueries as JOINs where possible.
- Batch writes instead of looping single-row statements. Prefer cursor pagination for large tables.`,

  flashcards: [
    { front: 'What is the N+1 query problem?', back: 'Fetching N parent rows then issuing 1 additional query per row for related data, instead of a single join/batch fetch.' },
    { front: 'First diagnostic step for a slow query?', back: 'Run EXPLAIN to check whether/which index is used and how many rows are examined vs returned.' },
    { front: 'What is a covering index?', back: 'An index containing every column a query needs, letting the DB answer the query from the index alone without a row lookup.' },
  ],

  quiz: [
    {
      question: 'What is the most likely cause if fetching a list of 100 orders results in 101 SQL queries?',
      options: ['A missing index', 'The N+1 query problem from lazy-loaded associations', 'A deadlock', 'Incorrect isolation level'],
      correctIndex: 1,
      explanation: 'One query per parent row for related data (100 + 1 = 101) is the classic N+1 pattern, usually from ORM lazy loading.',
    },
  ],

  revisionSummary: `N+1 queries are the most common hidden performance bug, especially with ORMs — fix
with eager loading/JOIN FETCH. Always EXPLAIN before optimizing. Covering indexes and query rewrites
usually beat reaching for caching/denormalization first.`,

  relatedTopics: ['mysql-deep-dive', 'sql-fundamentals', 'performance-optimization'],

  externalResources: [
    {
      title: 'MySQL EXPLAIN Output Reference',
      url: 'https://dev.mysql.com/doc/refman/8.4/en/explain-output.html',
      source: 'MySQL',
      description: 'Official reference for reading every column of an EXPLAIN plan.',
    },
    {
      title: 'Hibernate N+1 Query Problem',
      url: 'https://docs.jboss.org/hibernate/orm/current/userguide/html_single/Hibernate_User_Guide.html#fetching',
      source: 'Hibernate',
      description: "Official Hibernate user guide's fetching chapter — the root cause of most N+1 issues.",
    },
  ],
};
