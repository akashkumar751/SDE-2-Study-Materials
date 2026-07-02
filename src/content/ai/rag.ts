import type { Topic } from '@/types/content';

export const rag: Topic = {
  slug: 'rag',
  title: 'RAG',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['ai', 'rag', 'retrieval-augmented-generation'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `RAG (Retrieval-Augmented Generation) is the standard architecture for grounding an LLM's
answers in your actual data instead of relying on the model's trained-in (and potentially outdated or
hallucinated) knowledge — for a backend engineer, RAG is fundamentally a search/retrieval system design
problem with an LLM step bolted on the end, not primarily an ML problem.`,

  theory: `**Why RAG exists**: LLMs have two limitations RAG directly addresses: (1) knowledge cutoff —
they don't know about your private data or anything after their training cutoff; (2) hallucination — they
can state plausible-sounding but incorrect information with no built-in fact-checking. RAG retrieves
relevant, verified information from your own data store and includes it in the prompt, so the model
generates its answer grounded in that retrieved content instead of purely from its training data.

**The RAG pipeline**: (1) Ingest — chunk your documents and embed each chunk (see
[[embeddings-vector-db]]), storing them in a vector store. (2) Retrieve — embed the user's query, find the
most similar chunks via vector search. (3) Augment — construct a prompt including the retrieved chunks as
context alongside the user's question. (4) Generate — send this augmented prompt to the LLM, which answers
using the provided context rather than (only) its trained-in knowledge.

**Chunking strategy matters enormously**: Chunks too large dilute relevance (a huge chunk containing the
answer buried among lots of irrelevant text still "matches" but wastes context window and can confuse the
model); chunks too small lose necessary context (a fact split across chunk boundaries). Overlapping chunks
(a sliding window with some shared content between adjacent chunks) helps avoid losing information right at
a chunk boundary.

**Retrieval quality is the actual bottleneck**: If retrieval fetches the wrong chunks, the LLM will
confidently generate a wrong (or irrelevantly-grounded) answer regardless of how good the model is — most
RAG system quality problems trace back to retrieval (chunking, embedding model choice, similarity
threshold), not the generation step. This is why "add re-ranking" (a second, more precise pass over the
initially retrieved candidates) is a common quality improvement.

**Grounding and citations**: A well-designed RAG system can cite which retrieved chunks/sources informed
its answer, letting users verify claims — a meaningful trust/verifiability improvement over an ungrounded
LLM response with no traceable source.

**RAG vs fine-tuning**: Fine-tuning bakes new knowledge/behavior into model weights (expensive, needs
retraining as data changes, better for teaching STYLE/format). RAG keeps knowledge external and retrievable
at query time (cheaper to keep current, better for FACTUAL grounding against frequently-changing data) —
these are complementary, not competing, techniques for different problems.`,

  diagram: `flowchart TB
    Docs["Your documents"] --> Chunk["Chunk"]
    Chunk --> EmbedIngest["Embed each chunk"]
    EmbedIngest --> VectorStore[("Vector Store")]

    Query["User query"] --> EmbedQuery["Embed query"]
    EmbedQuery --> Retrieve["Retrieve top-K similar chunks"]
    VectorStore --> Retrieve
    Retrieve --> Augment["Augment prompt with retrieved chunks"]
    Augment --> LLM["LLM generates grounded answer"]`,

  examples: [
    {
      title: 'A basic RAG query flow',
      language: 'java',
      code: `String userQuery = "What is our refund policy for annual subscriptions?";

float[] queryEmbedding = embeddingClient.embed(userQuery);
List<Chunk> retrievedChunks = vectorStore.query(queryEmbedding, /* topK */ 5);

String context = retrievedChunks.stream()
    .map(Chunk::getText)
    .collect(Collectors.joining("\\n\\n"));

String prompt = """
    Answer the user's question using ONLY the context below.
    If the context doesn't contain the answer, say so explicitly
    rather than guessing.

    Context:
    %s

    Question: %s
    """.formatted(context, userQuery);

String answer = llmClient.send(prompt);`,
      explanation:
        'Explicitly instructing the model to say "I don\'t know" when the context is insufficient, rather than guessing, is a key prompt-design lever for reducing hallucination in a RAG system.',
    },
  ],

  productionExample: `An internal support-documentation chatbot used RAG specifically so answers were
grounded in the company's actual, current internal documentation rather than the LLM's general training
knowledge (which would be generic and potentially outdated) — retrieval quality (correctly chunking and
indexing the docs) turned out to matter far more to answer quality than which specific LLM model was used
for generation.`,

  commonMistakes: [
    'Treating RAG as primarily an LLM/prompt problem when retrieval quality is usually the actual bottleneck.',
    'Chunking documents without considering chunk size/overlap trade-offs, hurting retrieval quality.',
    'Not instructing the model to explicitly acknowledge when retrieved context is insufficient, encouraging it to guess/hallucinate instead.',
    'Confusing RAG and fine-tuning as competing rather than complementary techniques.',
    'Not providing citations/traceability back to source chunks, reducing answer verifiability.',
  ],

  bestPractices: [
    'Invest engineering effort in retrieval quality (chunking strategy, embedding model choice, re-ranking) — it\'s usually the actual bottleneck, not the LLM.',
    'Explicitly instruct the model to acknowledge insufficient context rather than guessing.',
    'Provide source citations/traceability in RAG-generated answers where possible.',
    'Use overlapping chunks to avoid losing information right at a chunk boundary.',
    'Choose RAG for frequently-changing/factual knowledge; consider fine-tuning (possibly alongside RAG) for teaching style/format.',
  ],

  tradeoffs: [
    'RAG (knowledge stays current/retrievable, but adds retrieval-pipeline complexity and latency) vs fine-tuning (bakes knowledge into weights, expensive to update, better for style/behavior than facts).',
    'Larger topK retrieval (more context, more likely to include the answer, but dilutes relevance and uses more context window/cost) vs smaller topK (more focused, risks missing the answer entirely).',
  ],

  interviewQuestions: [
    {
      question: 'Design a RAG system for answering questions against a company\'s internal documentation. What are the key design decisions, and where would you expect quality problems to actually originate?',
      answer: `The pipeline: chunk the documentation (with a chosen chunk size and some overlap between
chunks to avoid losing information at boundaries), embed each chunk, and store them in a vector database.
At query time, embed the user\'s question, retrieve the top-K most similar chunks, and construct a prompt
that includes those chunks as context alongside the question, explicitly instructing the model to answer
only from the provided context and to say so if the context doesn\'t contain the answer (reducing
hallucination). In practice, most quality issues in a system like this trace back to RETRIEVAL, not
generation — poor chunking (too coarse or too fine), a mismatched embedding model, or an insufficient topK
value causing the actually-relevant chunk to never even reach the model. I\'d prioritize evaluating and
tuning retrieval quality specifically (possibly adding a re-ranking step) before assuming a "better" LLM
would fix answer quality problems.`,
      followUps: [
        'How would you evaluate whether your RAG system\'s retrieval step is actually working well?',
        'When would you consider fine-tuning in addition to RAG for this use case?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- RAG pipeline: chunk + embed docs -> store in vector DB -> embed query -> retrieve top-K -> augment prompt -> generate.
- Retrieval quality is usually the actual bottleneck, not the LLM itself.
- Chunk size/overlap materially affects retrieval quality — too large dilutes relevance, too small loses context.
- Instruct the model to acknowledge insufficient context rather than guessing, to reduce hallucination.
- RAG (current, retrievable knowledge) vs fine-tuning (baked into weights, better for style) — complementary, not competing.`,

  flashcards: [
    { front: 'What two LLM limitations does RAG address?', back: 'Knowledge cutoff (no access to private/recent data) and hallucination (confident but incorrect answers).' },
    { front: 'Where do most RAG quality problems actually originate?', back: 'Retrieval (chunking, embedding choice, topK), not the generation/LLM step.' },
    { front: 'RAG vs fine-tuning — complementary or competing?', back: 'Complementary — RAG for current factual grounding, fine-tuning for teaching style/format/behavior.' },
  ],

  quiz: [
    {
      question: 'A RAG-based chatbot gives incorrect answers. Where should you look first for the root cause?',
      options: ['Always switch to a bigger LLM', 'The retrieval step (chunking, embedding, topK)', 'Increase the temperature setting', 'Add more system prompt instructions only'],
      correctIndex: 1,
      explanation: 'Most RAG quality issues trace back to retrieval fetching the wrong or insufficient context, not the generation model itself.',
    },
  ],

  revisionSummary: `RAG grounds LLM answers in retrieved, verified data to address knowledge cutoff and
hallucination. Retrieval quality (chunking, embeddings, topK) is usually the actual bottleneck. Instruct
models to acknowledge insufficient context rather than guessing.`,

  relatedTopics: ['embeddings-vector-db', 'llm-fundamentals', 'prompt-engineering'],

  externalResources: [
    { title: 'What is RAG? — Retrieval-Augmented Generation Explained', url: 'https://aws.amazon.com/what-is/retrieval-augmented-generation/', source: 'AWS', description: "A clear, vendor-neutral-in-spirit explanation of the RAG pattern this topic covers." },
  ],
};
