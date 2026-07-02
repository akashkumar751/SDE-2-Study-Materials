import type { Topic } from '@/types/content';

export const aiAgents: Topic = {
  slug: 'ai-agents',
  title: 'AI Agents',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['ai', 'agents', 'tool-use', 'orchestration'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `AI agents extend a single LLM call into a loop where the model can take actions (call tools,
read results, decide next steps) to accomplish a multi-step task — for backend engineers, building/
integrating agents is fundamentally an orchestration and reliability-engineering problem, since the same
concerns from distributed systems (retries, idempotency, timeouts, observability) apply directly.`,

  theory: `**The agent loop**: Unlike a single-turn LLM call (input -> output), an agent runs a loop:
the model receives a goal and available tools, decides which tool to call (if any) and with what
arguments, the surrounding system executes that tool call and returns the result to the model, and the
model decides whether it's done or needs another step — repeating until the task completes or a stopping
condition (max iterations, explicit completion signal) is reached.

**Tool calling / function calling**: The mechanism letting a model request a specific action (e.g. "call
searchDatabase(query='...')") in a structured, parseable format rather than free text — the surrounding
application code executes the actual function and feeds the result back into the next model call. This is
the foundational primitive both simple tool-use and full agent loops are built on (see [[mcp]] for the
standardized protocol for exposing tools).

**Why agent reliability engineering matters**: An agent making multiple sequential LLM calls and tool
invocations has more failure points than a single API call — a tool call can fail transiently, the model
can misinterpret a tool's result, or the loop can run longer than expected. Production agent systems need
the same reliability patterns as any distributed system: timeouts per step, retry logic for transient tool
failures, a maximum iteration/step cap to prevent runaway loops, and idempotent tool implementations (since
retries are likely) — this is exactly why backend/distributed-systems experience transfers directly to
building reliable agents.

**Guardrails and human-in-the-loop**: For agents that can take consequential actions (sending money,
modifying production data), a review/approval step before executing high-risk tool calls is standard
practice — the agent proposes an action, a human or a rule-based check approves it before execution,
rather than fully autonomous execution of anything the model decides.

**Observability for agents**: Because an agent's behavior is less deterministic than traditional code
(the model's tool-selection decisions can vary), logging/tracing every step of the agent loop (which tool
was called, with what arguments, what result came back, what the model decided next) is essential for
debugging unexpected behavior — directly analogous to distributed tracing (see
[[observability-monitoring]]) but for a model's decision path instead of a service call chain.`,

  diagram: `flowchart TB
    Goal["User goal"] --> Model["LLM decides next action"]
    Model -->|"tool call"| Execute["Execute tool\\n(with timeout/retry)"]
    Execute -->|"result"| Model
    Model -->|"task complete"| Done["Return final answer"]
    Model -->|"max iterations reached"| Stop["Stop loop, report incomplete"]`,

  examples: [
    {
      title: 'A basic agent loop with iteration cap and per-step timeout',
      language: 'java',
      code: `String runAgent(String goal, List<Tool> availableTools) {
    List<Message> conversation = new ArrayList<>();
    conversation.add(new Message("user", goal));

    for (int step = 0; step < MAX_ITERATIONS; step++) {
        ModelResponse response = llmClient.send(conversation, availableTools);

        if (response.isFinalAnswer()) {
            return response.getContent();
        }

        ToolCall toolCall = response.getToolCall();
        ToolResult result;
        try {
            result = executeWithTimeout(toolCall, Duration.ofSeconds(10)); // per-step timeout
        } catch (TimeoutException | ToolExecutionException e) {
            result = ToolResult.error(e.getMessage()); // feed the failure back — model can retry/adapt
        }

        conversation.add(new Message("assistant", toolCall));
        conversation.add(new Message("tool", result));
    }
    return "Task incomplete: exceeded maximum iterations"; // prevents a runaway loop
}`,
      explanation:
        'The iteration cap and per-step timeout are exactly the kind of reliability guardrails a distributed-systems background naturally brings to agent design — without them, a confused model could loop indefinitely or hang on a stuck tool call.',
    },
  ],

  productionExample: `An internal support-automation agent that could look up account information and
draft (but not send) responses used a human-approval gate before any customer-facing action, and logged
every tool call/result in the agent loop for debugging — exactly mirroring the guardrail and observability
patterns any backend engineer would apply to a multi-step distributed workflow with real-world side
effects.`,

  commonMistakes: [
    'Building an agent loop without a maximum iteration cap, risking runaway loops on unexpected model behavior.',
    'Not making tool implementations idempotent, when retries (due to transient failures) are a near-certainty in a multi-step agent loop.',
    'Allowing an agent to take high-risk, irreversible actions autonomously without a human-in-the-loop approval step.',
    'Not logging/tracing each step of the agent loop, making unexpected behavior nearly impossible to debug after the fact.',
    'Treating agent reliability as a purely "AI" problem rather than applying standard distributed-systems reliability patterns (timeouts, retries, idempotency).',
  ],

  bestPractices: [
    'Apply standard reliability patterns to agent loops: per-step timeouts, retry logic for transient tool failures, and a maximum iteration cap.',
    'Make tool implementations idempotent, since retries within an agent loop are common.',
    'Add human-in-the-loop approval for consequential/irreversible actions rather than full autonomy.',
    'Log/trace every step of the agent loop (tool calls, arguments, results, model decisions) for debuggability.',
  ],

  tradeoffs: [
    'Fully autonomous agents (faster, no human bottleneck, higher risk for consequential actions) vs human-in-the-loop (safer for high-risk actions, adds latency/friction).',
  ],

  interviewQuestions: [
    {
      question: 'You\'re building a production AI agent that can take real actions (e.g. modifying customer account data). What reliability and safety measures would you put in place?',
      answer: `I\'d treat this fundamentally as a distributed-systems reliability problem with an LLM
decision-maker in the loop. Reliability measures: a per-step timeout on every tool call (a stuck downstream
call shouldn\'t hang the whole agent indefinitely), retry logic for transient tool failures (with the tool
implementations designed to be idempotent, since retries are likely), and a maximum iteration cap to
prevent a confused model from looping indefinitely. For safety, given that this agent can modify real
customer data, I\'d add a human-in-the-loop approval step before executing any consequential/irreversible
action — the agent proposes the action, a human (or a strict rule-based check for lower-risk cases)
approves before it actually executes. Finally, I\'d log every step of the agent\'s loop (which tool was
called, with what arguments, what result came back, what the model decided next) since agent behavior is
less deterministic than traditional code and debugging unexpected behavior requires that full trace.`,
      followUps: ['How would you decide which actions need human approval versus which can execute fully autonomously?'],
      companyTags: ['Amazon', 'Google', 'Uber', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Agent loop: model decides action -> system executes tool -> result fed back -> repeat until done.
- Apply standard reliability patterns: per-step timeouts, retries, idempotent tools, max iteration cap.
- Human-in-the-loop approval for consequential/irreversible actions.
- Log/trace every agent step for debuggability — agent behavior is less deterministic than traditional code.`,

  flashcards: [
    { front: 'What is the core structure of an agent loop?', back: 'Model decides an action -> system executes the tool -> result fed back to the model -> repeat until done or max iterations.' },
    { front: 'Why must agent tool implementations be idempotent?', back: 'Retries (due to transient failures) are common in multi-step agent loops, so repeated tool execution must be safe.' },
    { front: 'What backend/distributed-systems skills transfer directly to building reliable agents?', back: 'Timeouts, retries, idempotency, max iteration caps, and observability/tracing.' },
  ],

  quiz: [
    {
      question: 'Why should a production agent loop have a maximum iteration cap?',
      options: [
        'To save on LLM token costs only',
        'To prevent a runaway loop if the model gets confused or stuck in a repetitive pattern',
        'It is not actually necessary',
        'To comply with LLM provider terms of service',
      ],
      correctIndex: 1,
      explanation: 'Without a cap, unexpected model behavior could cause the agent to loop indefinitely, similar to an unbounded retry loop in traditional distributed systems.',
    },
  ],

  revisionSummary: `Agents extend LLM calls into a loop of tool use and decision-making. Apply standard
distributed-systems reliability patterns (timeouts, retries, idempotency, iteration caps) and add
human-in-the-loop approval for consequential actions. Log every step for debuggability.`,

  relatedTopics: ['mcp', 'llm-fundamentals', 'production-debugging'],

  externalResources: [
    { title: 'Building Effective AI Agents', url: 'https://www.anthropic.com/research/building-effective-agents', source: 'Anthropic', description: "Anthropic's own engineering guide to agent architecture patterns and when (not) to use them." },
  ],
};
