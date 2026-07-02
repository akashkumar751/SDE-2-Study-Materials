import type { Topic } from '@/types/content';

export const llmFundamentals: Topic = {
  slug: 'llm-fundamentals',
  title: 'LLM Fundamentals',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['ai', 'llm', 'tokens', 'context-window'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `By 2026, backend engineers at most product companies are expected to have working knowledge
of LLMs — not to become ML researchers, but because LLM-powered features (chatbots, summarization,
classification) are now a standard part of backend systems, and integrating them correctly requires
understanding their real constraints and failure modes, not treating them as a magic API.`,

  theory: `**Tokens, not words**: LLMs process text as tokens (roughly 3/4 of a word on average in
English, but varying by language/content) — pricing, rate limits, and context windows are all measured in
tokens, not characters or words, which matters for capacity/cost estimation of an LLM-integrated feature.

**Context window**: The maximum amount of text (input + output combined) a model can process in a single
request, measured in tokens. Exceeding it means truncation or an error — this is a hard architectural
constraint for any feature processing long documents/conversations, driving techniques like chunking and
RAG (see [[rag]]) when the relevant information exceeds the context window.

**Temperature and sampling**: Temperature controls randomness in the model's output — low temperature
(near 0) makes output more deterministic/focused (appropriate for factual/structured tasks like
classification or code generation), high temperature makes output more creative/varied (appropriate for
brainstorming/creative writing). For production backend integrations needing consistent, parseable output,
low temperature is almost always the right choice.

**Hallucination**: LLMs generate plausible-sounding text based on learned patterns, not verified facts —
they can confidently state incorrect information with no built-in signal distinguishing "confident and
correct" from "confident and wrong." This is why production LLM features handling factual claims need
grounding (RAG, citing sources) rather than trusting the model's raw output for anything consequential.

**Prompt structure and system/user/assistant roles**: Most LLM APIs structure a conversation as a sequence
of messages with roles — system (sets overall behavior/constraints, not visible to the end user),
user (the actual request), assistant (the model's prior responses, for multi-turn context). Getting the
system prompt right is often the highest-leverage lever for controlling output quality/format/tone in a
production integration.

**Latency and streaming**: LLM responses can take seconds for longer outputs — streaming (returning tokens
incrementally as they're generated, rather than waiting for the full response) is standard for
user-facing chat features, since perceived latency matters more than total completion time for interactive
UX.

**Cost model**: Most commercial LLM APIs charge per token (input and output tokens, often at different
rates) — a production feature's cost scales with both request volume AND the length of prompts/responses,
making prompt efficiency (not padding prompts with unnecessary context) a real cost lever, not just a
performance one.`,

  diagram: `flowchart LR
    System["System prompt\\n(sets behavior/constraints)"] --> Model["LLM"]
    User["User message"] --> Model
    Model -->|"streamed tokens"| Response["Response\\n(low temp = deterministic,\\nhigh temp = creative)"]`,

  examples: [
    {
      title: 'Structuring an LLM API call for a deterministic backend classification task',
      language: 'java',
      code: `ChatRequest request = ChatRequest.builder()
    .model("claude-sonnet-5")
    .temperature(0.0) // deterministic — this is a classification task, not creative writing
    .systemPrompt("""
        You classify support tickets into exactly one category:
        BILLING, TECHNICAL, ACCOUNT, OTHER.
        Respond with ONLY the category name, nothing else.
        """)
    .userMessage(ticketText)
    .maxTokens(10) // the response should be a single word — cap output length accordingly
    .build();

String category = llmClient.send(request).getContent().trim();`,
      explanation:
        'Low temperature and a constrained system prompt (plus a small maxTokens cap) make this integration behave predictably and cheaply for a well-defined classification task, rather than treating the LLM as an open-ended chat.',
    },
  ],

  productionExample: `A backend feature summarizing long customer support threads for internal agents
needed to account for the context window limit directly — threads exceeding the model's context window
required chunking/summarization-of-summaries rather than naively feeding the whole thread in, and the system
prompt was tuned specifically to produce a consistent, parseable summary format the downstream UI could
render reliably.`,

  commonMistakes: [
    'Using high temperature for tasks needing consistent, structured, parseable output (classification, data extraction).',
    'Not accounting for the context window limit when processing long documents/conversations, causing silent truncation.',
    'Trusting raw LLM output for factual claims without any grounding/verification, risking hallucinated information reaching users.',
    'Not capping maxTokens appropriately, leading to unexpectedly long (and costly) responses for tasks that should have short, bounded output.',
    'Underestimating cost by not accounting for both input AND output token volume at realistic request rates.',
  ],

  bestPractices: [
    'Use low temperature for deterministic/structured backend tasks; reserve higher temperature for genuinely creative use cases.',
    'Design around the context window limit explicitly — chunk or use RAG for content that could exceed it.',
    'Ground factual claims via retrieval/citations (see [[rag]]) rather than trusting raw model output for consequential information.',
    'Invest in system prompt design as a primary lever for controlling output quality and format.',
    'Stream responses for user-facing interactive features to improve perceived latency.',
  ],

  tradeoffs: [
    'Low temperature (consistent, predictable, less creative) vs high temperature (more varied/creative, less predictable) — choose based on whether the task needs determinism.',
    'Larger context window usage (more context, more accurate for the given request) vs cost/latency (more input tokens = more cost and often more latency).',
  ],

  interviewQuestions: [
    {
      question: 'You\'re integrating an LLM into a backend service for a well-defined classification task. What settings and design choices would you make, and why?',
      answer: `I\'d use a low (near-zero) temperature, since classification needs consistent, deterministic
output rather than creative variation — the same input should reliably produce the same category. I\'d
invest in a precise system prompt that clearly constrains the expected output format (e.g. "respond with
ONLY the category name from this fixed list"), since the system prompt is the highest-leverage lever for
controlling output format/quality. I\'d also cap maxTokens tightly, since a classification response should
be very short, which both prevents unexpectedly long/costly responses and gives a natural signal if the
model starts producing unexpected output. Finally, I\'d add validation on the response (checking it matches
one of the expected category strings) rather than blindly trusting the LLM\'s output to always conform to
the requested format.`,
      followUps: ['How would your design change if this were a customer-facing chat feature instead of an internal classification task?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- LLMs process tokens (~3/4 word average), not words — pricing/limits are token-based.
- Context window: hard limit on input+output tokens per request — drives chunking/RAG for long content.
- Temperature: low = deterministic/structured tasks, high = creative tasks.
- Hallucination: LLMs generate plausible text, not verified facts — ground factual claims via retrieval.
- Stream responses for interactive UX; cap maxTokens and use precise system prompts for backend integrations.`,

  flashcards: [
    { front: 'What determines LLM pricing/rate limits — words or tokens?', back: 'Tokens — roughly 3/4 of a word on average in English, but this varies.' },
    { front: 'When should you use low vs high temperature?', back: 'Low temperature for deterministic/structured tasks (classification); high temperature for creative tasks.' },
    { front: 'What is hallucination, and how do you mitigate it for factual claims?', back: 'LLMs generate plausible but potentially false text; mitigate via grounding (RAG, citations) rather than trusting raw output.' },
  ],

  quiz: [
    {
      question: 'For a backend classification task requiring consistent, repeatable output, what temperature setting is most appropriate?',
      options: ['High (close to 1.0)', 'Low (close to 0.0)', 'Temperature doesn\'t affect consistency', 'It depends only on the model size'],
      correctIndex: 1,
      explanation: 'Low temperature makes output more deterministic and repeatable, which is what a classification task needs.',
    },
  ],

  revisionSummary: `LLMs operate on tokens with a fixed context window. Use low temperature for
deterministic backend tasks. Never trust raw output for factual claims without grounding — hallucination is
a fundamental LLM limitation, not an occasional bug.`,

  relatedTopics: ['rag', 'embeddings-vector-db', 'prompt-engineering'],

  externalResources: [
    { title: 'Claude Platform Documentation', url: 'https://docs.anthropic.com/en/home', source: 'Anthropic Docs', description: 'Official documentation covering LLM fundamentals like context windows, tokens, and model behavior.' },
  ],
};
