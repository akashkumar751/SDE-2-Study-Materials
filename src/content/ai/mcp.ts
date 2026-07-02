import type { Topic } from '@/types/content';

export const mcp: Topic = {
  slug: 'mcp',
  title: 'MCP (Model Context Protocol)',
  category: 'ai-for-backend',
  subcategory: 'AI for Backend Engineers',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['ai', 'mcp', 'tool-use', 'agents'],
  companies: ['Amazon', 'Google', 'Microsoft'],

  overview: `MCP (Model Context Protocol) standardizes how LLM applications connect to external tools and
data sources — for a backend engineer, it's directly relevant because it's essentially an API/integration
protocol design problem: instead of every LLM app building custom, one-off integrations to every tool, MCP
defines a common interface both sides can implement once.`,

  theory: `**The problem MCP solves**: Before a standard protocol, connecting an LLM application to N
different tools/data sources required building N different custom integrations, and each new LLM
application wanting to use those same tools had to rebuild the same integrations again — an M×N integration
problem. MCP standardizes the interface, turning it into an M+N problem: each tool implements the protocol
once (as an "MCP server"), and each LLM application implements the protocol once (as an "MCP client"), and
any client can use any server without custom integration work.

**Client-server architecture**: An MCP server exposes capabilities (tools the LLM can call, resources/data
it can read, prompts it can use) over a standard protocol. An MCP client (the LLM application/host) discovers
and invokes these capabilities on behalf of the model — conceptually similar to how a REST API exposes
endpoints a client can discover and call, but purpose-built for LLM tool-use patterns.

**Tools, Resources, and Prompts**: MCP defines three main primitive types a server can expose — Tools
(functions the model can invoke to take an action or fetch data, analogous to function calling), Resources
(data the client can read and include as context, like a file or database record), and Prompts (reusable,
parameterized prompt templates the server provides).

**Why this matters for backend engineers specifically**: If your organization builds internal tools/APIs
that you want AI assistants (Claude, etc.) to be able to use safely and consistently, building them as MCP
servers means any MCP-compatible client can integrate with them without custom, one-off glue code per
client — the same "build the API once, many consumers use it" principle that motivates REST APIs in the
first place (see [[rest-api-design]]), applied specifically to the LLM-tool-integration problem.

**Security considerations**: An MCP server that exposes tools capable of taking real actions (not just
read-only data) needs the same authorization/least-privilege discipline as any other API surface — an LLM
invoking a tool on a user's behalf should be scoped to exactly what that user is authorized to do, not
broader access just because "the AI is calling it."`,

  diagram: `flowchart LR
    LLMApp["LLM Application\\n(MCP Client)"] -->|"discover & invoke"| MCPServer1["MCP Server: Internal CRM"]
    LLMApp -->|"discover & invoke"| MCPServer2["MCP Server: Ticketing System"]
    LLMApp -->|"discover & invoke"| MCPServer3["MCP Server: Internal Database (read-only)"]`,

  examples: [
    {
      title: 'Conceptual shape of an MCP tool definition (exposed by a server)',
      language: 'json',
      code: `{
  "name": "get_account_balance",
  "description": "Retrieve the current balance for a given account ID",
  "inputSchema": {
    "type": "object",
    "properties": {
      "accountId": { "type": "string", "description": "The account identifier" }
    },
    "required": ["accountId"]
  }
}
// The MCP client (LLM application) can discover this tool's schema and invoke it
// on the model's behalf, passing the accountId argument the model determined from
// the user's request — the server handles auth/authorization for the actual call.`,
    },
  ],

  productionExample: `An internal engineering-tools team building AI-assisted developer workflows
(e.g. "ask the AI to check this service's deployment status") would expose their internal deployment/CI
system as an MCP server specifically so that capability becomes usable by any MCP-compatible AI assistant
without writing custom integration code for each one — the same reasoning that motivates exposing an
internal capability as a proper REST API rather than one-off scripts per consumer.`,

  commonMistakes: [
    'Building a custom, one-off integration between an LLM app and each tool instead of a standard protocol, recreating the M×N integration problem.',
    'Exposing action-taking tools via MCP without the same authorization/least-privilege discipline as any other API surface.',
    'Not scoping a tool\'s permissions to the specific authenticated user on whose behalf the LLM is acting.',
  ],

  bestPractices: [
    'Build internal tool integrations as MCP servers when multiple AI clients/assistants might need the same capability, to avoid redundant one-off integrations.',
    'Apply the same authorization/least-privilege principles to MCP tool exposure as to any other API surface.',
    'Clearly separate read-only Resources from action-taking Tools, and apply extra scrutiny/scoping to the latter.',
  ],

  tradeoffs: [
    'Standard protocol like MCP (reusable across clients, some upfront protocol-compliance work) vs custom one-off integration (faster for a single specific use case, doesn\'t generalize to other clients/tools).',
  ],

  interviewQuestions: [
    {
      question: 'What problem does MCP solve, and why is it structurally similar to the case for building REST APIs?',
      answer: `Without a standard protocol, connecting N tools/data sources to M different LLM
applications requires building M×N custom integrations — every new tool needs custom work for every
application that wants to use it, and vice versa. MCP standardizes the interface both sides implement,
turning this into an M+N problem: any MCP-compliant client can use any MCP-compliant server without custom
glue code. This mirrors exactly why REST APIs exist — instead of every consumer needing a custom
integration with a service\'s internals, a standard interface lets any REST client talk to any REST-
compliant service. MCP applies the same "build the interface once, let any conforming consumer use it"
principle specifically to the LLM tool-use/context-integration problem.`,
      followUps: ['What security considerations are specific to exposing action-taking tools (not just read-only data) via MCP?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- MCP standardizes LLM-to-tool integration, turning an M×N custom-integration problem into M+N.
- MCP servers expose Tools (actions/functions), Resources (readable data), and Prompts (templates).
- MCP clients (LLM applications) discover and invoke server capabilities on the model's behalf.
- Action-taking tools need the same authorization/least-privilege discipline as any API surface.`,

  flashcards: [
    { front: 'What problem does MCP solve?', back: 'Standardizes LLM-to-tool integration, avoiding an M×N custom-integration problem between LLM apps and external tools/data sources.' },
    { front: 'What are the three main primitives an MCP server exposes?', back: 'Tools (invokable actions/functions), Resources (readable data), and Prompts (reusable templates).' },
  ],

  quiz: [
    {
      question: 'Why does MCP reduce integration work compared to custom, one-off connections between each LLM app and each tool?',
      options: [
        'It makes LLMs faster',
        'It standardizes the interface so any compliant client can use any compliant server, turning M×N integrations into M+N',
        'It eliminates the need for authorization',
        'It only works with one specific LLM provider',
      ],
      correctIndex: 1,
      explanation: 'A standard protocol means each side implements it once, rather than every client-tool pair needing custom integration work.',
    },
  ],

  revisionSummary: `MCP standardizes LLM-to-tool integration (Tools, Resources, Prompts), turning an
M×N custom-integration problem into M+N — conceptually similar to why REST APIs exist. Action-taking tools
still need proper authorization/least-privilege scoping.`,

  relatedTopics: ['ai-agents', 'rest-api-design', 'llm-fundamentals'],

  externalResources: [
    { title: 'Model Context Protocol — Official Docs', url: 'https://modelcontextprotocol.io/', source: 'Model Context Protocol', description: 'The official specification and documentation for MCP, the protocol this topic covers.' },
  ],
};
