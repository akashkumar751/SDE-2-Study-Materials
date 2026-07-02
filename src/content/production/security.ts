import type { Topic } from '@/types/content';

export const security: Topic = {
  slug: 'security',
  title: 'Security',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['security', 'owasp', 'injection', 'xss'],
  companies: ['Amazon', 'Razorpay', 'CRED', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Application security questions at SDE-2 level focus on the OWASP-style vulnerabilities every
backend engineer is expected to prevent by default — SQL injection, XSS, broken authentication — since
these are the vulnerabilities that actually show up in real breaches, not exotic edge cases.`,

  theory: `**SQL Injection**: Occurs when untrusted input is concatenated directly into a SQL query string,
letting an attacker inject their own SQL logic. Prevention: always use parameterized queries/prepared
statements (the query structure is fixed at compile time; user input is only ever bound as a VALUE, never
interpreted as SQL syntax) — never string-concatenate user input into a query.

**Cross-Site Scripting (XSS)**: Occurs when untrusted input is rendered into a page as HTML/JavaScript
without escaping, letting an attacker's script execute in another user's browser session. Prevention:
context-aware output encoding (escape HTML entities when rendering into HTML, escape differently for
JavaScript contexts), and Content-Security-Policy headers as defense in depth.

**Cross-Site Request Forgery (CSRF)**: Exploits a browser's automatic cookie-attachment to trick a user's
browser into making an unwanted authenticated request to your site from a malicious page. Prevention:
CSRF tokens (a value tied to the user's session that must be present and match on state-changing requests)
— largely a concern for cookie/session-based auth, not header-based JWT auth (see [[spring-security]]).

**Broken authentication/authorization**: Weak password policies, missing rate limiting on login (enabling
credential stuffing), and — very commonly — authorization checks that verify a user is authenticated but
forget to verify they're authorized for the SPECIFIC resource being accessed (e.g. /api/orders/123 checking
"is this user logged in" but not "does this user actually own order 123") — a broken object-level
authorization (BOLA/IDOR) vulnerability.

**Secrets management**: Never commit secrets (API keys, DB passwords) to source control; use a secrets
manager or environment-injected configuration, and rotate secrets periodically. A leaked secret in git
history remains a risk even after being "removed" in a later commit, since it's still in the repository's
history.

**Defense in depth**: No single control should be the only thing standing between an attacker and a
breach — input validation, output encoding, parameterized queries, least-privilege access, and monitoring/
alerting should layer together, so a failure in any single control doesn't immediately mean compromise.`,

  diagram: `flowchart LR
    Input["Untrusted user input"] --> Validate["Input validation"]
    Validate --> Params["Parameterized queries\\n(prevents SQL injection)"]
    Validate --> Encode["Output encoding\\n(prevents XSS)"]
    Params --> DB[("Database")]
    Encode --> Browser["Rendered safely in browser"]`,

  examples: [
    {
      title: 'SQL injection vulnerability and the parameterized query fix',
      language: 'java',
      code: `// VULNERABLE: user input concatenated directly into the query
String query = "SELECT * FROM users WHERE username = '" + username + "'";
// Attacker input: ' OR '1'='1  ->  query becomes "...WHERE username = '' OR '1'='1'"
// which matches EVERY row, potentially bypassing authentication entirely.

// SAFE: parameterized query — input is bound as a VALUE, never interpreted as SQL syntax
PreparedStatement stmt = connection.prepareStatement(
    "SELECT * FROM users WHERE username = ?"
);
stmt.setString(1, username); // safe regardless of what username contains`,
    },
    {
      title: 'Broken Object-Level Authorization (BOLA/IDOR) and the fix',
      language: 'java',
      code: `// VULNERABLE: checks authentication, but not authorization for THIS specific resource
@GetMapping("/orders/{orderId}")
public Order getOrder(@PathVariable String orderId, Authentication auth) {
    return orderRepository.findById(orderId); // any authenticated user can view ANY order by guessing IDs
}

// SAFE: verifies the authenticated user actually owns this specific resource
@GetMapping("/orders/{orderId}")
public Order getOrder(@PathVariable String orderId, Authentication auth) {
    Order order = orderRepository.findById(orderId);
    if (!order.getUserId().equals(auth.getPrincipal().getUserId())) {
        throw new ForbiddenException(); // authenticated, but not authorized for THIS resource
    }
    return order;
}`,
    },
  ],

  productionExample: `A fintech API layer enforced object-level authorization checks (not just
authentication) on every resource-specific endpoint specifically because BOLA/IDOR vulnerabilities are
among the most common real-world API security issues — an attacker who\'s a legitimate authenticated user
could otherwise enumerate resource IDs (like sequential order/account numbers) and access other users\' data
purely because authentication alone was checked, not per-resource authorization.`,

  commonMistakes: [
    'Concatenating user input directly into SQL queries instead of using parameterized queries.',
    'Rendering untrusted input into HTML without context-appropriate output encoding, enabling XSS.',
    'Checking only "is this user authenticated" without checking "is this user authorized for THIS specific resource" (BOLA/IDOR).',
    'Committing secrets to source control, even temporarily.',
    'Relying on a single security control instead of defense in depth.',
  ],

  bestPractices: [
    'Always use parameterized queries/prepared statements — never string-concatenate user input into SQL.',
    'Apply context-aware output encoding for any untrusted data rendered into HTML/JavaScript.',
    'Check object-level authorization explicitly on every resource-specific endpoint, not just authentication.',
    'Use a secrets manager or environment-injected config; never commit secrets to source control.',
    'Layer multiple security controls (defense in depth) rather than relying on any single one.',
  ],

  tradeoffs: [
    'Defense in depth (more robust, more implementation effort across multiple layers) vs relying on a single control (simpler, but a single failure means compromise).',
  ],

  interviewQuestions: [
    {
      question: 'What is Broken Object-Level Authorization (BOLA/IDOR), and how do you prevent it?',
      answer: `It occurs when an API checks that a user is authenticated, but fails to verify they\'re
actually authorized to access the SPECIFIC resource being requested — e.g. an endpoint like
/api/orders/{orderId} that fetches and returns any order by ID as long as the caller is logged in at all,
without checking that the order actually belongs to that caller. An attacker who\'s a legitimate
authenticated user (of the system, just not of that specific resource) can then enumerate or guess IDs to
access other users\' data. Prevention: every resource-specific endpoint must explicitly verify that the
authenticated principal is actually authorized for the specific resource being accessed, not just that
they\'re logged in generally — this check needs to happen on the server for every request, never trusting a
client-side-only check.`,
      followUps: ['How would you test an API for BOLA vulnerabilities systematically?'],
      companyTags: ['Amazon', 'Razorpay', 'CRED', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- SQL injection: always use parameterized queries, never string-concatenate user input.
- XSS: context-aware output encoding for any untrusted data rendered into HTML/JS.
- CSRF: relevant for cookie/session auth; tokens tie requests to a session. Less relevant for header-based JWT auth.
- BOLA/IDOR: check authorization for the SPECIFIC resource, not just authentication.
- Never commit secrets to source control; use a secrets manager.`,

  flashcards: [
    { front: 'How do parameterized queries prevent SQL injection?', back: 'User input is bound as a value, never interpreted as SQL syntax, regardless of its content.' },
    { front: 'What is BOLA/IDOR?', back: 'Checking authentication but not authorization for a specific resource, letting an authenticated user access other users\' data by guessing IDs.' },
    { front: 'Is CSRF a concern for header-based JWT APIs?', back: 'Generally no — CSRF exploits automatic cookie attachment, which header-based auth doesn\'t rely on.' },
  ],

  quiz: [
    {
      question: 'An API endpoint checks that a user is logged in but not that they own the specific resource requested by ID. What vulnerability is this?',
      options: ['SQL injection', 'CSRF', 'Broken Object-Level Authorization (BOLA/IDOR)', 'XSS'],
      correctIndex: 2,
      explanation: 'Checking authentication without per-resource authorization is the definition of BOLA/IDOR.',
    },
  ],

  revisionSummary: `Use parameterized queries to prevent SQL injection, context-aware output encoding
to prevent XSS, and explicit per-resource authorization checks to prevent BOLA/IDOR. Never commit secrets;
layer multiple security controls (defense in depth).`,

  relatedTopics: ['spring-security', 'jwt-and-oauth', 'rest-api-design'],

  externalResources: [
    { title: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/', source: 'OWASP', description: 'The industry-standard reference for the most critical web application security risks.' },
  ],
};
