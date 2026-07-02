import type { Topic } from '@/types/content';

export const testingStrategy: Topic = {
  slug: 'testing-strategy',
  title: 'Testing (JUnit/Mockito)',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['testing', 'junit', 'mockito', 'unit-testing'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Testing questions probe whether you write tests that actually catch regressions and support
refactoring, versus tests that just exist for coverage numbers. The testing pyramid and proper mocking
discipline (test behavior, not implementation) are the recurring themes interviewers focus on.`,

  theory: `**The testing pyramid**: Many fast, cheap unit tests (test a single class/method in isolation,
milliseconds each) at the base; fewer integration tests (test multiple components together, e.g. a service
+ real database, seconds each) in the middle; very few end-to-end tests (test the whole system through a
real interface, slow and often flaky) at the top. Inverting this pyramid (many slow E2E tests, few unit
tests) leads to a slow, flaky, expensive test suite.

**Mocking discipline**: Mocks replace a real dependency with a controllable stand-in so you can test a
class's logic in isolation, without needing a real database/network call. The key discipline: mock
dependencies (external collaborators), don't mock the class under test itself, and avoid over-specifying
mock interactions (verifying exact call counts/arguments for things that aren't actually part of the
behavior being tested) — over-mocking makes tests brittle, breaking on harmless refactors that didn't
change actual behavior.

**Test behavior, not implementation**: A good unit test verifies OUTCOMES (given this input, the method
returns/does X) rather than HOW the method achieves it internally — tests coupled to implementation details
break every time you refactor internals, even when behavior is unchanged, which defeats one of testing's
main purposes (enabling safe refactoring).

**AAA pattern (Arrange-Act-Assert)**: Structure each test clearly: Arrange (set up inputs/mocks), Act (call
the method under test), Assert (verify the outcome) — improves readability and makes tests easier to
maintain.

**Test doubles beyond mocks**: Stub (returns canned responses, no verification of interactions), Fake (a
working but simplified implementation, e.g. an in-memory database for tests), Spy (wraps a real object,
records calls for later verification) — Mockito's @Mock is technically closer to a combination of stub +
spy depending on usage, but the conceptual distinction matters for choosing the right tool.

**What NOT to unit test**: Framework code (don't test that Spring's dependency injection works), trivial
getters/setters with no logic, and anything better covered by an integration test (actual database query
correctness, actual HTTP serialization).`,

  diagram: `flowchart TB
    E2E["End-to-End Tests\\n(few, slow, high confidence)"]
    Integration["Integration Tests\\n(some, moderate speed)"]
    Unit["Unit Tests\\n(many, fast, isolated)"]
    Unit --> Integration --> E2E`,

  examples: [
    {
      title: 'Mocking a dependency to test business logic in isolation (AAA pattern)',
      language: 'java',
      code: `@Test
void shouldRejectInvestmentWhenAccountBalanceInsufficient() {
    // Arrange
    AccountRepository mockRepo = mock(AccountRepository.class);
    when(mockRepo.getBalance("acc-123")).thenReturn(BigDecimal.valueOf(50));
    InvestmentService service = new InvestmentService(mockRepo);

    // Act
    InvestmentResult result = service.invest("acc-123", BigDecimal.valueOf(100));

    // Assert
    assertFalse(result.isSuccess());
    assertEquals("INSUFFICIENT_BALANCE", result.getErrorCode());
}`,
      explanation:
        'The test verifies the OUTCOME (rejected with a specific error code) rather than how InvestmentService internally computes that decision — it would survive an internal refactor as long as the behavior stayed the same.',
    },
    {
      title: 'Over-mocking anti-pattern (brittle, implementation-coupled test)',
      language: 'java',
      code: `@Test
void brittleTest() {
    AccountRepository mockRepo = mock(AccountRepository.class);
    InvestmentService service = new InvestmentService(mockRepo);

    service.invest("acc-123", BigDecimal.valueOf(100));

    // BRITTLE: over-specifies HOW the method works internally, not WHAT it returns.
    // Breaks on any harmless internal refactor (e.g. calling getBalance twice for
    // a caching optimization) even if the actual behavior/outcome is unchanged.
    verify(mockRepo, times(1)).getBalance("acc-123");
    verify(mockRepo, times(1)).getAccountType("acc-123");
    verify(mockRepo, times(1)).getLastTransactionDate("acc-123");
}`,
    },
  ],

  productionExample: `A rule-based RM assignment engine's test suite mocked the downstream RM-repository
and CRM-sync dependencies specifically to test the assignment RULES logic in isolation and fast — hundreds
of test cases covering different rule combinations ran in milliseconds each, which would have been
impractical (slow, flaky) if each test needed a real database and real CRM API calls.`,

  commonMistakes: [
    'Writing a test suite skewed toward slow E2E tests instead of a proper testing pyramid, making the suite slow and flaky.',
    'Over-mocking — verifying exact internal call sequences/arguments instead of just the outcome, creating brittle tests.',
    'Testing implementation details instead of behavior, causing tests to break on harmless refactors.',
    'Not testing edge cases (empty input, null, boundary values) alongside the happy path.',
    'Unit testing trivial code (plain getters/setters) that adds no real regression-catching value.',
  ],

  bestPractices: [
    'Follow the testing pyramid: many fast unit tests, fewer integration tests, very few E2E tests.',
    'Mock external dependencies/collaborators, not the class under test itself.',
    'Assert on outcomes/behavior, not internal implementation details or exact call sequences unless that\'s genuinely part of the contract being tested.',
    'Use the AAA (Arrange-Act-Assert) structure for test readability.',
    'Cover edge cases explicitly (empty/null/boundary inputs), not just the happy path.',
  ],

  tradeoffs: [
    'Unit tests (fast, isolated, but don\'t catch integration issues) vs integration tests (catch real integration bugs, slower, more setup) vs E2E tests (highest confidence, slowest/most flaky) — the pyramid balances all three.',
    'Strict behavior verification (robust to refactoring) vs interaction verification (catches specific collaboration bugs, but brittle to harmless internal changes).',
  ],

  interviewQuestions: [
    {
      question: 'What does it mean to "test behavior, not implementation," and why does over-mocking violate this?',
      answer: `Testing behavior means asserting on the OUTCOME of calling a method — given these inputs
(and mocked external dependencies), does it return/do the expected result? Testing implementation means
asserting on HOW the method internally achieves that outcome — e.g. verifying it called a specific
dependency method exactly once, in a specific order. Over-mocking (excessive verify() calls on internal
collaborator interactions) couples the test to the current internal implementation — if you later refactor
the method\'s internals (e.g. combine two calls into one, or reorder them) without changing its actual
behavior/output, an over-specified test breaks anyway, even though nothing observable changed. This defeats
one of testing\'s core purposes: giving you confidence to refactor safely.`,
      followUps: ['When, if ever, IS it appropriate to verify a specific interaction with a mock rather than just the outcome?'],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Testing pyramid: many unit tests, fewer integration, very few E2E.
- Mock external dependencies, not the class under test. Avoid over-specifying internal interactions.
- Test behavior/outcomes, not implementation details — keeps tests robust to harmless refactors.
- AAA pattern: Arrange, Act, Assert. Cover edge cases, not just the happy path.`,

  flashcards: [
    { front: 'What is the testing pyramid?', back: 'Many fast unit tests at the base, fewer integration tests in the middle, very few slow E2E tests at the top.' },
    { front: 'Why does over-mocking make tests brittle?', back: 'It couples tests to internal implementation details, breaking on harmless refactors that don\'t change actual behavior.' },
    { front: 'What does "test behavior, not implementation" mean?', back: 'Assert on the outcome of a method call, not on exactly how it internally achieves that outcome.' },
  ],

  quiz: [
    {
      question: 'A unit test verifies that a mocked dependency was called exactly twice in a specific order, in addition to checking the final result. What risk does this introduce?',
      options: [
        'No risk — this is always good practice',
        'The test becomes brittle, breaking on harmless internal refactors that don\'t change actual behavior',
        'The test will run slower',
        'This is required for all unit tests',
      ],
      correctIndex: 1,
      explanation: 'Over-specifying internal interactions couples the test to implementation details rather than observable behavior.',
    },
  ],

  revisionSummary: `Follow the testing pyramid (many unit, fewer integration, few E2E). Mock external
dependencies, not the class under test. Test behavior/outcomes rather than implementation details to keep
tests robust to refactoring.`,

  relatedTopics: ['spring-boot-core', 'production-debugging'],

  externalResources: [
    { title: 'The Practical Test Pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html', source: 'Martin Fowler', description: 'A thorough, widely-cited guide to structuring a test suite across unit, integration, and end-to-end layers.' },
  ],
};
