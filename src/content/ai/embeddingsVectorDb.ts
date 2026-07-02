import type { Topic } from '@/types/content';

export const embeddingsVectorDb: Topic = {
  slug: 'embeddings-vector-db',
  title: 'Embeddings & Vector DBs',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['ai', 'embeddings', 'vector-database', 'semantic-search'],
  companies: ['Amazon', 'Google', 'Uber'],
  frequentlyAsked: true,

  overview: `Embeddings and vector databases are the infrastructure behind semantic search and RAG — for
a backend engineer, the key shift is understanding that "search" no longer means only exact/keyword
matching (see [[elasticsearch]]), but also similarity in MEANING, which requires a fundamentally different
storage and query approach.`,

  theory: `**What an embedding is**: A numeric vector (typically hundreds to thousands of dimensions)
representing the semantic meaning of a piece of text (or image, audio), produced by an embedding model.
Texts with similar meaning produce vectors that are close together in this high-dimensional space, even if
they share no exact words — e.g. "car" and "automobile" would embed to nearby vectors despite zero
lexical overlap.

**Similarity metrics**: Cosine similarity (angle between two vectors — most common for text embeddings,
insensitive to vector magnitude) and Euclidean distance (straight-line distance) are the standard ways to
measure how "close" two embeddings are, which translates to how semantically similar the underlying content
is.

**Vector databases**: Purpose-built stores (Pinecone, Weaviate, Milvus, or vector-search extensions to
existing databases like pgvector for Postgres) optimized for Approximate Nearest Neighbor (ANN) search —
finding the K vectors closest to a query vector efficiently, which becomes computationally expensive with
exact search at scale (millions+ of vectors) and high dimensionality.

**Why "approximate" nearest neighbor**: Exact nearest-neighbor search in high-dimensional space is
expensive (effectively requiring comparison against most/all stored vectors, since high-dimensional space
resists efficient exact indexing the way low-dimensional data does). ANN algorithms (like HNSW — Hierarchical
Navigable Small World graphs) trade a small amount of recall accuracy for a massive speedup, which is an
acceptable trade-off for most semantic search use cases (missing the 11th-most-similar result occasionally
is rarely noticeable).

**Chunking strategy**: Long documents are typically split into smaller chunks before embedding (since
embedding models also have input limits, and a whole-document embedding would be too coarse to
retrieve specific relevant sections) — chunk size and overlap between chunks are real design decisions
affecting retrieval quality, covered further in [[rag]].

**When to use a vector DB vs a traditional search index**: Vector DBs excel at semantic/similarity search
("find content similar in meaning"); traditional search indexes like Elasticsearch excel at exact/keyword/
filtered search. Many real systems combine both (hybrid search) — using keyword search for precision on
exact terms and vector search for semantic recall, then merging/re-ranking results.`,

  diagram: `flowchart LR
    Text["'How do I reset my password?'"] --> Embed["Embedding Model"]
    Embed --> Vector["[0.12, -0.45, 0.88, ...]"]
    Vector --> VectorDB["Vector DB\\n(ANN index)"]
    VectorDB -->|"nearest neighbors"| Similar["'I forgot my login credentials'\\n(semantically similar, no shared words)"]`,

  examples: [
    {
      title: 'Embedding text and querying a vector store for semantically similar content',
      language: 'java',
      code: `float[] queryEmbedding = embeddingClient.embed("How do I reset my password?");

List<SearchResult> results = vectorStore.query(
    queryEmbedding,
    /* topK */ 5,
    /* similarityMetric */ SimilarityMetric.COSINE
);
// results contains the 5 most semantically similar stored documents,
// which might include "I forgot my login credentials" even though
// it shares almost no exact words with the query.`,
    },
  ],

  productionExample: `A support-ticket-routing feature used embeddings to find similar HISTORICAL
tickets for a new incoming ticket (to suggest a likely resolution based on how similar past tickets were
handled), which keyword search alone couldn\'t achieve well since users phrase the same underlying problem
in very different words — exactly the semantic-similarity gap embeddings are designed to close.`,

  commonMistakes: [
    'Using exact/keyword search (Elasticsearch alone) for a use case that fundamentally needs semantic similarity matching.',
    'Embedding entire long documents as a single vector instead of chunking, producing overly coarse retrieval.',
    'Not considering hybrid search (combining keyword + vector) when a use case genuinely benefits from both exact and semantic matching.',
    'Choosing exact nearest-neighbor search at a scale where ANN would be dramatically faster with negligible practical accuracy loss.',
  ],

  bestPractices: [
    'Use vector search for "similar in meaning" queries; use traditional search indexes for exact/keyword/filtered queries.',
    'Consider hybrid search (keyword + vector, merged/re-ranked) when both precision on exact terms and semantic recall matter.',
    'Chunk long documents thoughtfully before embedding — chunk size/overlap materially affects retrieval quality.',
    'Use ANN algorithms (HNSW-based vector DBs) rather than exact search once vector counts are large.',
  ],

  tradeoffs: [
    'Vector/semantic search (finds meaning-similar content, misses exact keyword precision) vs keyword search (exact precision, misses semantic similarity) — hybrid combines both at added complexity.',
    'ANN (fast, tiny recall trade-off) vs exact nearest-neighbor search (perfectly accurate, but expensive at scale).',
  ],

  interviewQuestions: [
    {
      question: 'Why would you use a vector database instead of a traditional search index like Elasticsearch for a "find similar content" feature?',
      answer: `Traditional search indexes are optimized for exact/keyword matching — they excel when users
search using terms that literally appear in the target content. But "similar in meaning" queries (find
content conceptually related to this text, even with completely different wording) require comparing
semantic representations, not keywords. Embeddings capture that semantic meaning as vectors, and a vector
database is purpose-built for efficiently finding the nearest vectors to a query vector (via Approximate
Nearest Neighbor search) at scale — something a keyword-based index has no native way to do. For many real
systems, the best answer is actually hybrid search: use both, since exact keyword precision and semantic
recall solve different, complementary problems.`,
      followUps: ['Why is Approximate (not exact) Nearest Neighbor search the standard approach for vector databases at scale?'],
      companyTags: ['Amazon', 'Google', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Embedding: numeric vector representing semantic meaning; similar meaning -> nearby vectors.
- Cosine similarity: standard metric for text embedding similarity.
- Vector DB: purpose-built for ANN (Approximate Nearest Neighbor) search at scale.
- Chunk long documents before embedding — whole-document embeddings are too coarse for precise retrieval.
- Hybrid search (keyword + vector) often beats either alone.`,

  flashcards: [
    { front: 'What does an embedding represent?', back: 'The semantic meaning of text (or other content) as a numeric vector — similar meaning produces nearby vectors.' },
    { front: 'Why use Approximate (not exact) Nearest Neighbor search?', back: 'Exact search in high-dimensional space at scale is expensive; ANN trades a small recall loss for a massive speedup.' },
    { front: 'Vector search vs keyword search — when to use each?', back: 'Vector search: semantic/meaning similarity. Keyword search: exact term matching. Many systems combine both (hybrid search).' },
  ],

  quiz: [
    {
      question: 'Two pieces of text share almost no exact words but have very similar meaning. Which search approach would successfully find them as related?',
      options: ['Keyword search alone', 'Vector/semantic search using embeddings', 'Neither approach', 'SQL LIKE queries'],
      correctIndex: 1,
      explanation: 'Embeddings capture semantic meaning, so texts with similar meaning produce nearby vectors even without shared exact words.',
    },
  ],

  revisionSummary: `Embeddings capture semantic meaning as vectors; vector DBs use ANN search to find
similar content at scale. Use vector search for meaning-based similarity, keyword search for exact
matching, and hybrid search when both matter.`,

  relatedTopics: ['rag', 'llm-fundamentals', 'elasticsearch'],

  externalResources: [
    { title: 'What is a Vector Database?', url: 'https://www.pinecone.io/learn/vector-database/', source: 'Pinecone', description: 'A clear, thorough explanation of vector databases, ANN indexing, and use cases.' },
  ],
};
