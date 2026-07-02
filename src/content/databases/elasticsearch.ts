import type { Topic } from '@/types/content';

export const elasticsearch: Topic = {
  slug: 'elasticsearch',
  title: 'Elasticsearch',
  category: 'databases',
  subcategory: 'Databases',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['elasticsearch', 'search', 'full-text-search', 'inverted-index'],
  companies: ['Amazon', 'Flipkart', 'Uber', 'PhonePe'],

  overview: `Elasticsearch is the go-to solution whenever a relational database's search capabilities
(LIKE '%term%' full table scans) stop being adequate — full-text search, faceted/filtered search, log
aggregation and analytics (via the ELK/Elastic stack). Interviewers use this to check whether you understand
it's a fundamentally different data model from a relational DB, not just "a faster search box."`,

  theory: `**Inverted index**: The core data structure behind Elasticsearch's search speed — instead of
mapping documents to their words (like a normal table row), it maps each word (term) to the list of
documents containing it. A search for "kafka microservices" becomes a fast lookup and intersection of two
term lists, rather than scanning every document's text — fundamentally why full-text search on Elasticsearch
is orders of magnitude faster than a SQL LIKE '%term%' scan.

**Analyzers and tokenization**: Before indexing, text goes through an analyzer pipeline: a tokenizer splits
text into terms (usually on whitespace/punctuation), then token filters transform them (lowercasing,
stemming — "running" -> "run", removing stop words like "the"/"a"). The SAME analyzer must be applied
consistently at both index time and query time, or terms won't match even when the underlying words are
the same.

**Document-oriented, denormalized model**: Elasticsearch has no real joins — the standard approach is
denormalizing related data into each document at index time (e.g. embedding a product's category name
directly in the product document rather than joining to a categories index at query time). This trades
storage and update complexity (must reindex/update denormalized copies when the source changes) for query
speed and simplicity.

**Sharding and replication**: An index is split into shards (for horizontal scale, distributing data and
query load across nodes) and each shard has replicas (for read scaling and fault tolerance). Shard count is
set at index creation and can't be easily changed later, so it must be planned with expected data growth in
mind (too few shards limits future scaling; too many adds per-shard overhead).

**Near-real-time, not real-time**: A newly indexed document isn't immediately searchable — Elasticsearch
refreshes its indices periodically (default ~1 second) to make recent writes visible to search, meaning
there's a small window where a just-indexed document won't yet appear in query results. This is an
important distinction from a relational DB's read-your-writes consistency within the same session.

**Relevance scoring (BM25)**: Query results aren't just "matches" — they're ranked by a relevance score
(BM25 by default, replacing the older TF-IDF), considering term frequency in the document, inverse document
frequency across the whole index (rare terms score higher), and document length normalization.`,

  diagram: `flowchart LR
    Doc1["Document 1:\\n'Kafka event streaming'"] --> Index["Inverted Index"]
    Doc2["Document 2:\\n'Kafka microservices'"] --> Index
    Index -->|"term: kafka"| Postings["Postings list: [Doc1, Doc2]"]
    Query["Query: 'kafka'"] --> Postings
    Postings --> Results["Ranked results (BM25 score)"]`,

  examples: [
    {
      title: 'Full-text search query with filtering (bool query)',
      language: 'json',
      code: `{
  "query": {
    "bool": {
      "must": [
        { "match": { "description": "distributed systems" } }
      ],
      "filter": [
        { "term": { "category": "engineering" } },
        { "range": { "publishedDate": { "gte": "2025-01-01" } } }
      ]
    }
  }
}
// "must" clauses affect relevance scoring; "filter" clauses are yes/no and cacheable,
// so filters (exact matches, ranges) belong in "filter", not "must", when relevance isn't the point.`,
    },
  ],

  productionExample: `A product search feature backed by MySQL LIKE queries was timing out under load
as the catalog grew past a few hundred thousand items. Moving to Elasticsearch (denormalizing product,
category, and brand data into a single searchable document per product, with a proper analyzer for
tokenization/stemming) turned multi-second table scans into sub-100ms searches with relevance ranking and
faceted filtering (by category, price range, brand) that would have been awkward to build efficiently in
SQL at all.`,

  commonMistakes: [
    'Using Elasticsearch as a primary transactional data store — it\'s a search/analytics index, not ACID-compliant in the way a relational DB is, and near-real-time visibility isn\'t the same as strong consistency.',
    'Putting exact-match/range filters in a "must" clause instead of "filter", losing the caching benefit and unnecessarily affecting relevance scores.',
    'Not applying the same analyzer consistently at index and query time, causing terms that should match to silently not match.',
    'Under-provisioning shard count at index creation time, since it can\'t be changed without reindexing everything.',
    'Assuming a document is immediately searchable right after indexing, without accounting for the refresh interval.',
  ],

  bestPractices: [
    'Keep Elasticsearch as a secondary, denormalized search index synced from a primary source of truth (relational DB), not the system of record itself.',
    'Use "filter" clauses for exact-match/range conditions that don\'t need relevance scoring, and "must"/"should" for actual relevance-driving text matches.',
    'Design and test analyzers explicitly for your domain\'s vocabulary (stemming, synonyms, stop words) rather than accepting defaults blindly.',
    'Plan shard count based on expected data volume growth, since it\'s effectively fixed after index creation.',
  ],

  tradeoffs: [
    'Elasticsearch (fast full-text search, denormalized, near-real-time) vs a relational DB (strong consistency, joins, but poor full-text search performance at scale).',
    'More shards (better distribution/scale ceiling) vs fewer shards (less per-shard overhead, simpler to operate) — a genuine capacity-planning trade-off made upfront.',
  ],

  interviewQuestions: [
    {
      question: 'Why is Elasticsearch so much faster than a SQL LIKE \'%term%\' query for full-text search?',
      answer: `A SQL LIKE query with a leading wildcard can\'t use a standard B-tree index — it has to scan
every row and check if the pattern matches, which is O(n) in table size. Elasticsearch instead builds an
inverted index at write time: each distinct term maps to the list of documents containing it. A search
becomes a lookup of the term\'s posting list (and an intersection across terms for multi-word queries)
rather than scanning document content at query time — fundamentally a different, much faster access pattern,
at the cost of needing that index built and maintained ahead of time.`,
      followUps: ['What has to happen at index time (analyzers) for this fast lookup to actually match user queries correctly?'],
      companyTags: ['Amazon', 'Flipkart', 'Uber'],
      difficulty: 'medium',
    },
    {
      question: 'Why doesn\'t Elasticsearch support real joins the way a relational database does, and how do you design around that?',
      answer: `Elasticsearch is optimized for fast, distributed reads over a document-oriented,
denormalized model — real joins across shards would be prohibitively expensive at the scale Elasticsearch
targets. The standard approach is to denormalize related data into each document at index time (e.g.
embedding category/brand names directly in a product document), trading some storage and update complexity
(you must update/reindex the denormalized copy whenever the source data changes) for fast, join-free
queries.`,
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Inverted index: term -> list of documents, not document -> terms. Fast for full-text search.
- Analyzers must match between index time and query time, or terms silently won\'t match.
- Denormalize related data into documents — no real joins.
- Shard count is fixed at index creation — plan for growth upfront.
- Near-real-time, not real-time — refresh interval (~1s default) delays new-document visibility.
- Use "filter" for exact/range conditions (cacheable, no scoring impact), "must"/"should" for relevance-driving matches.`,

  flashcards: [
    { front: 'What is an inverted index?', back: 'A mapping from each term to the documents containing it — the core structure behind fast full-text search.' },
    { front: 'Why must analyzers match at index and query time?', back: 'Otherwise the tokenized/stemmed terms produced at query time won\'t match what was actually indexed, causing silent match failures.' },
    { front: 'How does Elasticsearch handle relationships between entities?', back: 'By denormalizing related data into each document at index time — it doesn\'t support real cross-shard joins.' },
  ],

  quiz: [
    {
      question: 'Why is a leading-wildcard SQL LIKE query slow on a large table?',
      options: [
        'SQL doesn\'t support wildcards',
        'It can\'t use a standard index and must scan every row',
        'It requires a join',
        'It only works on numeric columns',
      ],
      correctIndex: 1,
      explanation: 'A leading wildcard prevents standard B-tree index usage, forcing a full table scan to check the pattern against every row.',
    },
  ],

  revisionSummary: `Elasticsearch\'s inverted index makes full-text search fast where SQL LIKE scans
aren\'t. It\'s document-oriented and denormalized (no real joins), near-real-time (refresh interval delay),
and shard count must be planned upfront since it\'s fixed after index creation.`,

  relatedTopics: ['sql-fundamentals', 'query-optimization'],

  externalResources: [
    {
      title: 'Elasticsearch Guide',
      url: 'https://www.elastic.co/guide/index.html',
      source: 'Elastic',
      description: 'Official documentation hub covering mappings, analyzers, and query DSL.',
    },
  ],
};
