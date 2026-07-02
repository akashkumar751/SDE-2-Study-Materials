import type { Topic } from '@/types/content';

export const restApiDesign: Topic = {
  slug: 'rest-api-design',
  title: 'REST API Design',
  category: 'spring-ecosystem',
  subcategory: 'Spring Ecosystem',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['rest', 'api-design', 'http', 'idempotency'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay', 'Uber'],
  frequentlyAsked: true,

  overview: `Good REST API design is one of the most immediately visible signals of engineering maturity —
it shows up in every code review and every integration another team has to build against yours. Interview
questions here focus less on HTTP trivia and more on judgment calls: versioning strategy, idempotency,
pagination, and error handling design that actually holds up under real client integrations.`,

  theory: `**Resource-oriented design**: URLs identify resources (nouns), not actions (verbs) —
"/orders/123" not "/getOrder?id=123". HTTP methods carry the verb: GET (read), POST (create), PUT (full
replace), PATCH (partial update), DELETE (remove).

**Idempotency**: An operation is idempotent if calling it multiple times has the same effect as calling it
once. GET, PUT, and DELETE are defined to be idempotent (PUT with the same body always results in the same
final state; DELETE-ing an already-deleted resource is still "deleted"); POST is NOT idempotent by default
(calling it twice typically creates two resources). This matters enormously for retry safety — a client
retrying a timed-out POST request (e.g. "create payment") risks double-processing unless you introduce an
explicit idempotency key that the server deduplicates against.

**Status codes with intent**: 200 (success with body), 201 (created, include Location header), 204 (success,
no body — common for DELETE), 400 (client sent malformed/invalid request), 401 (not authenticated), 403
(authenticated but not authorized), 404 (resource doesn't exist), 409 (conflict — e.g. optimistic locking
version mismatch), 422 (semantically invalid, e.g. failed business validation), 429 (rate limited), 500
(server error). Using these precisely (not just 200 for everything with an error flag in the body, or 500
for client errors) is what makes an API debuggable by consumers without reading your docs every time.

**Pagination**: Offset-based (?page=2&size=20) is simple but has consistency issues under concurrent
writes (items can shift between pages, causing skips/duplicates) and gets slow for deep pages on large
tables (OFFSET still has to scan/skip all prior rows). Cursor-based (?after=<opaque_cursor>) avoids both
issues by paginating from a stable position (typically an indexed column value), at the cost of not
supporting "jump to page N" directly.

**Versioning strategies**: URI versioning (/v1/orders — simple, visible, but pollutes the resource
namespace), header versioning (Accept: application/vnd.api.v1+json — cleaner URLs, less discoverable),
or no versioning with strict backward-compatible evolution (add-only changes, never remove/rename fields)
— many teams prefer the last option as long as possible, reserving a new version only for genuinely
breaking changes.

**HATEOAS**: Embedding links to related actions/resources in responses (theoretically the "true" REST, per
Roy Fielding's dissertation) — rarely implemented fully in practice because most API consumers hardcode
client logic anyway, but partial adoption (e.g. a "next" pagination link) is common and useful.`,

  diagram: `flowchart LR
    Client -->|"POST /payments\\nIdempotency-Key: abc123"| API["Payment API"]
    API --> Check{"Key seen\\nbefore?"}
    Check -->|No| Process["Process payment,\\nstore result keyed by abc123"]
    Check -->|Yes| Cached["Return the SAME stored result\\n(no double-charge)"]
    Process --> Response["201 Created"]
    Cached --> Response`,

  examples: [
    {
      title: 'Idempotency key for a non-idempotent POST',
      language: 'java',
      code: `@PostMapping("/payments")
public ResponseEntity<PaymentResult> createPayment(
        @RequestHeader("Idempotency-Key") String idempotencyKey,
        @RequestBody PaymentRequest request) {

    Optional<PaymentResult> existing = idempotencyStore.get(idempotencyKey);
    if (existing.isPresent()) {
        return ResponseEntity.ok(existing.get()); // safe retry: same result, no double-charge
    }

    PaymentResult result = paymentService.process(request);
    idempotencyStore.put(idempotencyKey, result, Duration.ofHours(24));
    return ResponseEntity.status(HttpStatus.CREATED).body(result);
}`,
      explanation:
        'A client that times out and retries the exact same request (with the same Idempotency-Key) gets the original result back instead of triggering a second payment.',
    },
    {
      title: 'Cursor-based pagination',
      language: 'java',
      code: `@GetMapping("/transactions")
public PagedResponse<Transaction> list(
        @RequestParam(required = false) String after,
        @RequestParam(defaultValue = "20") int limit) {

    List<Transaction> page = transactionRepository
        .findAfterCursor(after, limit + 1); // fetch one extra to know if there's a next page

    boolean hasMore = page.size() > limit;
    List<Transaction> results = hasMore ? page.subList(0, limit) : page;
    String nextCursor = hasMore ? results.get(results.size() - 1).getId() : null;

    return new PagedResponse<>(results, nextCursor);
}`,
    },
  ],

  productionExample: `An investment-action API that let relationship managers create/update investments
needed idempotency once retries became common under flaky mobile networks — without it, a retried "create
investment" request from a timed-out client could create duplicate investment records. Adding an
idempotency key (client-generated UUID per logical action, deduplicated server-side for 24 hours) made
retries safe by design instead of relying on clients to "just not retry," which they will anyway.`,

  commonMistakes: [
    'Using GET for operations with side effects, breaking caching and idempotency assumptions clients rely on.',
    'Returning 200 OK with an error object in the body instead of an appropriate 4xx/5xx status code.',
    'Making POST endpoints for critical operations (payments, orders) non-idempotent with no dedup mechanism, so client retries cause duplicates.',
    'Using offset-based pagination for a frequently-mutated large dataset, causing skipped or duplicated items across pages.',
    'Breaking backward compatibility (renaming/removing a field) without a version bump, silently breaking existing clients.',
  ],

  bestPractices: [
    'Model URLs around resources (nouns), use HTTP methods for actions (verbs).',
    'Require an idempotency key for any POST that has real-world side effects that shouldn\'t double-fire on retry.',
    'Use cursor-based pagination for any endpoint expected to paginate over frequently-changing or very large datasets.',
    'Return precise status codes (401 vs 403, 404 vs 410, 409 for conflicts) so clients can handle failure modes correctly without parsing error message text.',
    'Version explicitly (URI or header) once you need a genuinely breaking change, and support the previous version for a defined deprecation window.',
  ],

  tradeoffs: [
    'Offset pagination (simple, supports jump-to-page) vs cursor pagination (consistent under concurrent writes, better performance at scale, no direct page-jumping).',
    'URI versioning (visible, simple) vs header versioning (cleaner URLs, less discoverable without documentation).',
  ],

  security: `Never leak internal implementation details (stack traces, SQL errors, internal IDs) in error
responses. Rate-limit public endpoints, especially auth and payment-initiating ones. Validate and sanitize
all path/query parameters server-side regardless of client-side validation.`,

  interviewQuestions: [
    {
      question: 'Design a payments API endpoint that\'s safe to retry. What could go wrong without your design?',
      answer: `POST /payments is not idempotent by default — a client that times out waiting for a
response and retries will, without protection, trigger a second charge. The fix is requiring an
Idempotency-Key header (a client-generated UUID unique per logical payment attempt); the server checks if
it has already processed that key and, if so, returns the original stored result instead of reprocessing.
This makes retries safe by construction rather than relying on client discipline, which is unreliable
across mobile networks, proxies, and client bugs.`,
      followUps: [
        'How long should you retain an idempotency key\'s result, and what happens after it expires?',
        'What if two requests with the same idempotency key arrive concurrently, before either has finished processing?',
      ],
      companyTags: ['Razorpay', 'PhonePe', 'CRED', 'Amazon'],
      difficulty: 'hard',
    },
    {
      question: 'Why is cursor-based pagination often preferred over offset-based for large, frequently-changing datasets?',
      answer: `Offset pagination (LIMIT/OFFSET) has two problems at scale: correctness — if rows are
inserted or deleted between page requests, items can shift, causing a client to see duplicates or skip
items entirely across pages; and performance — the database still has to scan and discard all the
offset rows even though it doesn\'t return them, making deep pages progressively slower. Cursor pagination
instead uses a stable position (typically the last-seen indexed column value) to fetch the next page
directly via an indexed range query, avoiding both the consistency issue and the linear scan cost — at the
cost of not being able to jump directly to an arbitrary page number.`,
      companyTags: ['Amazon', 'Flipkart', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Resources are nouns in URLs; HTTP methods are verbs. GET/PUT/DELETE are idempotent; POST is not by default.
- Use precise status codes: 401 (no auth) vs 403 (denied), 404 vs 410, 409 for conflicts, 422 for semantic validation failure.
- Idempotency keys make non-idempotent POSTs retry-safe.
- Cursor pagination > offset pagination for large/frequently-mutated datasets.
- Version explicitly (URI or header) only for genuinely breaking changes; otherwise evolve additively.`,

  flashcards: [
    { front: 'Which HTTP methods are idempotent by definition?', back: 'GET, PUT, DELETE (and HEAD/OPTIONS). POST is not idempotent by default.' },
    { front: 'Why use an idempotency key on a POST endpoint?', back: 'To make client retries safe — the server deduplicates and returns the original result instead of reprocessing.' },
    { front: '401 vs 403?', back: '401 = not authenticated at all. 403 = authenticated, but not permitted for this resource.' },
  ],

  quiz: [
    {
      question: 'Which HTTP method is NOT idempotent by default?',
      options: ['GET', 'PUT', 'DELETE', 'POST'],
      correctIndex: 3,
      explanation: 'POST typically creates a new resource on each call, so repeating it isn\'t guaranteed to produce the same effect as calling it once.',
    },
  ],

  revisionSummary: `Model URLs as resources, use precise status codes, and make side-effecting POSTs
retry-safe with idempotency keys. Prefer cursor pagination for large/mutable datasets over offset
pagination. Version explicitly only for genuinely breaking changes.`,

  relatedTopics: ['microservices-fundamentals', 'spring-boot-core', 'rate-limiter'],

  externalResources: [
    {
      title: 'RFC 9110: HTTP Semantics',
      url: 'https://datatracker.ietf.org/doc/html/rfc9110',
      source: 'IETF',
      description: 'The authoritative spec for HTTP methods, status codes, and idempotency definitions.',
    },
    {
      title: 'Microsoft REST API Guidelines',
      url: 'https://github.com/microsoft/api-guidelines',
      source: 'Microsoft GitHub',
      description: 'A widely-referenced, practical style guide for versioning, pagination, and error design.',
    },
  ],
};
