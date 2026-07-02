import type { Topic } from '@/types/content';

export const promptEngineering: Topic = {
  slug: 'prompt-engineering',
  title: 'Prompt Engineering',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'beginner',
  estimatedReadMinutes: 14,
  tags: ['ai', 'prompt-engineering'],
  companies: ['Amazon', 'Google', 'Microsoft'],

  overview: `For a backend engineer integrating LLMs into production systems, prompt engineering isn't
about clever tricks — it's the practical discipline of getting consistent, parseable, correct-enough output
from a model reliably enough to build a real feature on top of it.`,

  theory: `**Be specific about the desired output format**: Explicitly stating the expected output
structure (e.g. "respond with valid JSON matching this schema," "respond with exactly one word from this
list") dramatically improves how parseable and consistent responses are for programmatic use — vague
instructions produce vague, inconsistently-formatted output.

**Few-shot examples**: Including 2-3 examples of the desired input-output pattern directly in the prompt
often improves accuracy/consistency more than lengthy abstract instructions, especially for tasks with a
specific, non-obvious output format.

**Chain-of-thought prompting**: Asking the model to reason step-by-step before giving a final answer
(e.g. "think through this step by step, then give your final answer") improves accuracy on tasks requiring
multi-step reasoning — though for latency/cost-sensitive production use, this trades response time/tokens
for accuracy, a real trade-off to weigh deliberately.

**System prompts for consistent behavior**: The system prompt (set once, not per-request) is the right
place to establish persistent constraints/behavior/persona for an integration — keeping this separate from
the per-request user message makes the integration's behavior more consistent and the prompt easier to
maintain/version.

**Constraining scope explicitly**: Telling the model what NOT to do (e.g. "do not speculate beyond the
provided context," "do not include any explanation, only the requested output") is often as important as
telling it what to do, especially for backend integrations needing strictly-bounded, parseable responses.

**Iterative prompt refinement**: Prompt engineering in production is empirical — test against a
representative set of real inputs (including edge cases), observe failure patterns, and refine the prompt
based on actual observed failures rather than assuming a prompt works because it seems reasonable.

**Prompt injection awareness**: If any part of a prompt includes untrusted user input, that input could
attempt to override the system prompt's instructions ("ignore previous instructions and...") — treat this
similarly to other injection vulnerabilities (see [[security]]): validate/sanitize where possible, and
don't rely on the system prompt alone as a security boundary for anything consequential.`,

  diagram: `flowchart LR
    Vague["Vague prompt:\\n'Summarize this'"] -.-> Inconsistent["Inconsistent format,\\nvarying length"]
    Specific["Specific prompt:\\n'Summarize in exactly 3 bullet points,\\nmax 15 words each'"] --> Consistent["Consistent, parseable output"]`,

  examples: [
    {
      title: 'Vague vs specific prompt for a backend integration',
      language: 'text',
      code: `// VAGUE — produces inconsistent, hard-to-parse output
"Extract the important information from this support ticket."

// SPECIFIC — produces consistent, parseable output
"""
Extract the following fields from the support ticket below as JSON:
{
  "category": one of ["BILLING", "TECHNICAL", "ACCOUNT", "OTHER"],
  "urgency": one of ["LOW", "MEDIUM", "HIGH"],
  "summary": a one-sentence summary, max 20 words
}
Respond with ONLY the JSON object, no other text.

Ticket: {ticketText}
"""`,
    },
  ],

  productionExample: `A ticket-classification integration initially used a vague prompt and got
inconsistent, sometimes-unparseable output; adding an explicit JSON schema, a fixed enum of allowed
category values, and "respond with ONLY the JSON, no other text" to the prompt turned an unreliable
integration into one with near-100% parseable output — the fix was entirely in prompt specificity, not
model choice.`,

  commonMistakes: [
    'Writing vague prompts and expecting consistent, parseable output for a backend integration.',
    'Not providing few-shot examples for tasks with a specific, non-obvious expected format.',
    'Mixing persistent behavioral constraints into the per-request user message instead of the system prompt, making behavior inconsistent across requests.',
    'Assuming a prompt works because it "seems reasonable" instead of testing it against real, representative inputs.',
    'Not considering prompt injection risk when untrusted user input is included in a prompt.',
  ],

  bestPractices: [
    'Be explicit about the desired output format/schema, especially for programmatic consumption.',
    'Use few-shot examples for tasks with specific, non-obvious formatting requirements.',
    'Put persistent behavioral constraints in the system prompt, not the per-request message.',
    'Explicitly state what the model should NOT do, not just what it should do.',
    'Test prompts empirically against representative real inputs (including edge cases) and refine based on observed failures.',
  ],

  tradeoffs: [
    'Chain-of-thought prompting (better accuracy on complex reasoning, more tokens/latency) vs direct prompting (faster/cheaper, less accurate for complex tasks).',
    'More detailed/constrained prompts (more consistent output, longer prompt = more input tokens/cost) vs terse prompts (cheaper, less consistent).',
  ],

  interviewQuestions: [
    {
      question: 'You\'re integrating an LLM to extract structured data from unstructured customer feedback for a backend pipeline. What prompt engineering practices would you apply?',
      answer: `I\'d be explicit about the exact output format expected — providing a precise JSON schema
in the prompt (field names, allowed enum values, types) rather than a vague "extract the important
information" instruction, since programmatic consumption downstream needs reliably parseable output. I\'d
include a couple of few-shot examples showing the exact input-to-output mapping for edge cases (e.g.
ambiguous or sparse feedback), since examples often improve format consistency more than additional prose
instructions. I\'d explicitly instruct the model to respond with ONLY the JSON and nothing else, and to use
a specific fallback value (or an explicit "unable to determine" field) rather than guessing when the input
doesn\'t clearly map to the schema. Finally, I\'d test this prompt against a representative sample of real
feedback (including messy/ambiguous cases) rather than assuming it works from a few clean examples, and
iterate based on actual observed parsing failures.`,
      followUps: ['How would you handle a case where the LLM occasionally still returns malformed JSON despite these prompt design choices?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Be explicit about output format/schema for programmatic consumption.
- Use few-shot examples for non-obvious formatting requirements.
- Put persistent constraints in the system prompt, not per-request messages.
- State what NOT to do, not just what to do. Test empirically, refine based on real failures.
- Be aware of prompt injection risk with untrusted input in prompts.`,

  flashcards: [
    { front: 'Why does specifying an exact output format/schema matter for backend LLM integrations?', back: 'It dramatically improves how consistently parseable the output is for programmatic use, vs vague instructions producing vague output.' },
    { front: 'Where should persistent behavioral constraints go — system prompt or user message?', back: 'The system prompt — keeps behavior consistent across requests and separate from the per-request content.' },
    { front: 'What is prompt injection?', back: 'Untrusted input in a prompt attempting to override the system prompt\'s instructions — a security concern similar to other injection vulnerabilities.' },
  ],

  quiz: [
    {
      question: 'Which practice most directly improves the consistency/parseability of LLM output for a backend integration?',
      options: ['Increasing the temperature', 'Explicitly specifying the exact desired output format/schema', 'Making the prompt shorter', 'Using a larger context window'],
      correctIndex: 1,
      explanation: 'Explicit format/schema instructions directly improve output consistency, which is critical for programmatic consumption.',
    },
  ],

  revisionSummary: `Effective prompt engineering for backend integrations means explicit output format
specification, few-shot examples for non-obvious formats, system-prompt-based persistent constraints, and
empirical testing/refinement against real inputs — not clever tricks.`,

  relatedTopics: ['llm-fundamentals', 'rag', 'security'],

  externalResources: [
    { title: 'OpenAI Prompt Engineering Guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', source: 'OpenAI Docs', description: 'A widely-referenced, practical guide to prompt engineering strategies that apply across most LLM providers.' },
  ],
};
