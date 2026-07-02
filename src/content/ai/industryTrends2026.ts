import type { Topic } from '@/types/content';

export const industryTrends2026: Topic = {
  slug: 'industry-trends-2026',
  title: 'Industry Trends 2026',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'beginner',
  estimatedReadMinutes: 14,
  tags: ['ai', 'industry-trends', 'career'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],

  overview: `Interviewers at every level increasingly ask a version of "what do you think about AI's
impact on software engineering" — not to test AI trivia, but to gauge whether you have a grounded,
practical perspective versus either dismissive skepticism or uncritical hype. This topic is about forming
that grounded perspective, tied to what actually matters for an SDE-2 backend role.`,

  theory: `**AI-assisted development is now baseline expected, not optional**: Using AI coding assistants
(Claude Code, GitHub Copilot, etc.) effectively is increasingly treated as a baseline productivity
expectation similar to knowing your IDE well, not a specialized or optional skill — interviewers may ask how
you use these tools as part of your actual workflow, and a thoughtful answer (what you delegate vs. what
you still do carefully yourself) is a positive signal.

**LLM-powered features are now standard product surface area**: Chat interfaces, summarization,
semantic search, and agentic automation are now common feature requests for backend teams — meaning
practical familiarity with LLM integration (tokens, context windows, RAG, prompt engineering — see
[[llm-fundamentals]], [[rag]], [[prompt-engineering]]) is increasingly relevant to "regular" backend work,
not just specialized ML roles.

**The shift from "can it work" to "can it be trusted/operated reliably"**: Early LLM feature adoption
focused on novelty; production maturity now focuses on reliability engineering for AI features — grounding
(RAG) to reduce hallucination, evaluation/testing frameworks for non-deterministic outputs, cost management,
and the same observability discipline (see [[observability-monitoring]]) applied to agent/LLM call chains
as to any other production system.

**Backend fundamentals remain the differentiator, not a commodity**: As AI tools handle more
boilerplate/routine code generation, the judgment-heavy skills (system design, understanding trade-offs,
debugging production issues, security) become relatively MORE valuable, not less — this platform's own
emphasis on depth over syntax memorization reflects that shift.

**Agentic systems and MCP-style tool standardization**: The move from single-turn LLM calls toward
agents that can take multi-step actions (see [[ai-agents]]) via standardized tool-integration protocols
(see [[mcp]]) is a significant architectural shift for how AI gets integrated into real systems — treating
this as fundamentally a distributed-systems reliability problem (not a purely ML problem) is a differentiated
perspective for a backend engineer to bring.

**What NOT to say in an interview**: Avoid both extremes — dismissing AI tools as hype/unreliable (signals
you haven't engaged with the actual state of the field) and claiming AI will "replace" the need for
fundamentals (signals you haven't actually used these tools seriously enough to know their real
limitations). A grounded, specific answer beats a strong opinion in either direction.`,

  diagram: `flowchart LR
    Trend1["AI-assisted coding\\n(baseline expected)"] --> Judgment["Judgment/fundamentals\\nbecome MORE valuable"]
    Trend2["LLM features in products\\n(standard, not niche)"] --> Judgment
    Trend3["Agentic systems + MCP\\n(distributed-systems problem)"] --> Judgment`,

  examples: [
    {
      title: 'A grounded (not hype-driven, not dismissive) interview answer framework',
      language: 'text',
      code: `Question: "What's your take on AI's impact on software engineering?"

Weak answer (dismissive): "It's overhyped, doesn't actually work well for real code."
Weak answer (uncritical hype): "AI will replace most engineers within a few years."

Stronger answer (grounded, specific):
"I use [specific AI coding tool] daily for [specific concrete use cases —
boilerplate, test generation, exploring an unfamiliar codebase], but I still
review generated code carefully for [specific concerns — security,
correctness under edge cases] rather than merging it blindly. On the product
side, I've [built/would build] LLM features using RAG for grounding rather
than raw model calls, since hallucination is a real, known limitation, and I
treat agent-based systems as fundamentally a reliability-engineering problem
similar to any distributed system — timeouts, retries, observability."`,
    },
  ],

  productionExample: `Framing an AI feature integration (e.g. an internal support chatbot) around
concrete engineering discipline — RAG for grounding, evaluation sets to test consistency, observability
for the agent/LLM call chain, human-in-the-loop for consequential actions — rather than "we added an AI
chatbot" is exactly the kind of grounded, specific perspective that differentiates a strong SDE-2 answer on
this topic from a generic one.`,

  commonMistakes: [
    'Giving a dismissive ("it\'s all hype") or uncritically enthusiastic ("AI will replace engineers") answer instead of a grounded, specific one.',
    'Having no concrete personal experience with AI coding tools to draw on when asked about this topic.',
    'Treating "we use an LLM" as sufficient without discussing the reliability engineering (grounding, evaluation, observability) around it.',
    'Assuming backend fundamentals matter less because AI tools exist, rather than more (since judgment becomes the differentiator as routine code generation gets automated).',
  ],

  bestPractices: [
    'Develop genuine, specific personal experience with AI coding tools rather than a generic opinion.',
    'Frame AI feature integration around engineering discipline (grounding, evaluation, observability, reliability) rather than novelty.',
    'Emphasize that backend fundamentals (system design, debugging, security) become MORE valuable, not less, as routine code generation is automated.',
    'Treat agentic/AI-tool-integration architecture (MCP, agents) as a distributed-systems problem, bringing your existing reliability-engineering instincts to it.',
  ],

  tradeoffs: [
    'Heavy AI-assisted development (faster for routine work, requires careful review discipline) vs fully manual development (slower, but no review-of-generated-code overhead) — most production teams land on "AI-assisted with careful review," not either extreme.',
  ],

  interviewQuestions: [
    {
      question: 'How do you use AI coding assistants in your actual day-to-day workflow, and where do you NOT rely on them?',
      answer: `A strong answer is specific and honest about both sides: concrete tasks where AI
assistance genuinely speeds things up (boilerplate, exploring an unfamiliar part of a codebase, generating
a first draft of tests, summarizing a large diff), and where you still apply careful manual judgment
regardless of what a tool suggests (security-sensitive code, complex business logic correctness,
architectural decisions, anything you can\'t fully verify quickly). The goal is demonstrating you\'ve
actually integrated these tools into real practice with a clear sense of their current limitations, rather
than either avoiding them entirely or trusting them uncritically.`,
      followUps: ['Tell me about a time an AI coding suggestion was wrong or misleading — how did you catch it?'],
      companyTags: ['Amazon', 'Google', 'Microsoft', 'Uber'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- AI-assisted coding is now a baseline expected skill, not a specialized one.
- LLM features (chat, search, summarization, agents) are standard product surface area for backend teams.
- Production maturity focus has shifted from "can it work" to "can it be trusted/operated reliably."
- Backend fundamentals (system design, debugging, security) become MORE valuable, not less, as routine code generation is automated.
- Treat agentic/MCP-based AI integration as a distributed-systems reliability problem.`,

  flashcards: [
    { front: 'What kind of answer should you avoid when asked about AI\'s impact on software engineering?', back: 'Both dismissive ("it\'s hype") and uncritically enthusiastic ("it replaces engineers") — give a grounded, specific answer instead.' },
    { front: 'Why do backend fundamentals become MORE valuable as AI automates routine code generation?', back: 'Judgment-heavy skills (system design, debugging, trade-off reasoning) become the actual differentiator once routine work is automated.' },
  ],

  quiz: [
    {
      question: 'What is generally the strongest type of answer to give in an interview when asked about AI\'s impact on engineering?',
      options: [
        'A strongly dismissive opinion',
        'A strongly enthusiastic, hype-driven opinion',
        'A grounded, specific answer based on real personal experience with the tools',
        'Avoiding the question entirely',
      ],
      correctIndex: 2,
      explanation: 'A specific, grounded answer based on genuine experience signals real engagement with the field, unlike either extreme.',
    },
  ],

  revisionSummary: `AI-assisted development is now baseline expected. LLM features are standard product
surface area, with production focus shifting to reliability engineering (grounding, evaluation,
observability). Backend fundamentals become MORE valuable, not less, as routine code generation automates.`,

  relatedTopics: ['llm-fundamentals', 'ai-agents', 'mcp'],

  externalResources: [
    { title: 'Anthropic Newsroom', url: 'https://www.anthropic.com/news', source: 'Anthropic', description: 'A good source to track for how quickly the AI-for-engineering landscape continues to shift.' },
  ],
};
