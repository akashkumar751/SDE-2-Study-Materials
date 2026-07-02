import type { Topic } from '@/types/content';

export const structuralPatterns: Topic = {
  slug: 'structural-patterns',
  title: 'Structural Patterns',
  category: 'design-patterns-oop',
  subcategory: 'Design Patterns & OOP',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['design-patterns', 'adapter', 'decorator', 'facade', 'proxy'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Structural patterns are about composing classes and objects into larger structures while
keeping them flexible and loosely coupled. These show up constantly in real integration code — adapting a
third-party API to your domain, wrapping a service with caching/logging, or hiding a complex subsystem
behind a simple interface.`,

  theory: `**Adapter**: Converts one interface into another that client code expects, letting incompatible
interfaces work together — the standard pattern for wrapping a third-party library/API's interface to match
your own domain's expected interface, without changing either side.

**Decorator**: Wraps an object to add behavior dynamically, without modifying the original class or
using inheritance for every combination of added behavior. Each decorator implements the same interface as
the object it wraps, and delegates to it while adding its own behavior before/after — Java's I/O streams
(BufferedInputStream wrapping a FileInputStream) are the canonical example.

**Facade**: Provides a simplified, unified interface to a complex subsystem of classes, hiding their
interactions and complexity from client code — useful when a subsystem has many moving parts that most
callers shouldn't need to understand individually.

**Proxy**: Provides a stand-in/placeholder for another object, controlling access to it — used for lazy
loading (virtual proxy — defer expensive object creation until actually needed), access control (protection
proxy), or adding cross-cutting behavior transparently (this is literally how Spring's @Transactional and
@Cacheable work — a dynamically generated proxy wraps your bean).

**Composite**: Composes objects into tree structures to represent part-whole hierarchies, letting clients
treat individual objects and compositions of objects uniformly through a common interface — e.g. a file
system where both a File and a Directory (containing Files/Directories) implement the same FileSystemNode
interface.

**Bridge**: Decouples an abstraction from its implementation so the two can vary independently — useful
when you have multiple dimensions of variation (e.g. different shapes AND different rendering APIs) that
would otherwise combinatorially explode into many subclasses if handled via inheritance alone.`,

  diagram: `flowchart LR
    Client["Client code"] --> Decorator2["LoggingDecorator"]
    Decorator2 --> Decorator1["CachingDecorator"]
    Decorator1 --> RealService["RealPaymentService\\n(same interface)"]`,

  examples: [
    {
      title: 'Adapter — wrapping a third-party payment SDK to match your domain interface',
      language: 'java',
      code: `// Your domain's expected interface
interface PaymentGateway {
    PaymentResult charge(String accountId, BigDecimal amount);
}

// Third-party SDK with an incompatible interface you don't control
class ThirdPartySdk {
    ThirdPartyResponse processTransaction(TransactionRequest req) { /* ... */ }
}

// Adapter bridges the two without modifying either
class ThirdPartyPaymentAdapter implements PaymentGateway {
    private final ThirdPartySdk sdk;
    public PaymentResult charge(String accountId, BigDecimal amount) {
        TransactionRequest req = new TransactionRequest(accountId, amount);
        ThirdPartyResponse response = sdk.processTransaction(req);
        return new PaymentResult(response.isSuccess(), response.getTxnId());
    }
}`,
    },
    {
      title: 'Decorator — adding caching and logging without touching the original service',
      language: 'java',
      code: `interface PriceService {
    BigDecimal getPrice(String sku);
}

class CachingPriceServiceDecorator implements PriceService {
    private final PriceService delegate;
    private final Map<String, BigDecimal> cache = new ConcurrentHashMap<>();

    public BigDecimal getPrice(String sku) {
        return cache.computeIfAbsent(sku, delegate::getPrice);
    }
}
// Usage: new CachingPriceServiceDecorator(new RealPriceService())
// The real service's code never changes — behavior is added by wrapping, not modifying.`,
    },
  ],

  productionExample: `Integrating Smallcase's third-party API into internal Java microservices used an
Adapter layer translating between Smallcase's API contract and the internal domain model — this meant the
rest of the codebase worked against a stable internal interface, and any future changes to the third-party
API's contract would only require updating the adapter, not every calling module.`,

  commonMistakes: [
    'Modifying a third-party or shared class directly to fit your use case instead of wrapping it with an Adapter.',
    'Using inheritance to add every combination of optional behavior (e.g. LoggingCachingRetryingService) instead of composable Decorators.',
    'Exposing a complex subsystem\'s internals directly to callers instead of providing a Facade.',
    'Not recognizing that many framework "magic" features (Spring\'s @Transactional, @Cacheable) are actually Proxy pattern implementations, leading to confusion about self-invocation issues (see [[spring-boot-core]]).',
  ],

  bestPractices: [
    'Use Adapter to isolate third-party API changes behind a stable internal interface.',
    'Use Decorator to compose optional behaviors (caching, logging, retry) rather than creating a combinatorial explosion of subclasses.',
    'Use Facade to give callers a simple entry point to a complex subsystem, without hiding the subsystem\'s components from code that genuinely needs finer-grained access.',
    'Recognize Proxy-based framework behavior (like Spring AOP) so you understand its limitations (e.g. self-invocation bypassing the proxy).',
  ],

  tradeoffs: [
    'Decorator (flexible composition, but can create many small wrapper classes) vs inheritance (simpler for a single fixed behavior variant, but doesn\'t compose well).',
    'Facade (simple for common cases) vs exposing the subsystem directly (more flexible for advanced callers, but more complexity for typical callers).',
  ],

  interviewQuestions: [
    {
      question: 'How does the Decorator pattern differ from just using inheritance to add behavior, and why is it usually preferred?',
      answer: `Inheritance requires creating a new subclass for every combination of added behavior — if
you need logging, caching, and retry independently combinable, inheritance alone forces you into a
combinatorial explosion of subclasses (LoggingService, CachingService, LoggingCachingService,
LoggingCachingRetryService, etc.). Decorator instead wraps the base object at runtime, with each decorator
implementing the same interface and delegating to what it wraps while adding its own behavior — you can
compose exactly the behaviors you need at runtime by nesting decorators, without a combinatorial explosion
of static classes.`,
      followUps: ['How does Spring\'s @Transactional/@Cacheable relate to the Proxy pattern (a close cousin of Decorator)?'],
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'medium',
    },
    {
      question: 'You need to integrate a third-party SDK whose interface doesn\'t match your domain model. What pattern do you reach for, and why?',
      answer: `Adapter — it converts the third-party SDK\'s interface into the interface your domain code
actually expects, without modifying either the SDK (which you likely don\'t control) or your existing domain
code. This isolates the integration point: if the third-party SDK\'s API changes or you switch providers
later, only the adapter implementation needs to change, and every caller depending on your stable domain
interface is unaffected.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Adapter: converts one interface to another expected interface — isolates third-party integration.
- Decorator: wraps an object to add behavior dynamically, composable, avoids subclass explosion.
- Facade: simplified interface over a complex subsystem.
- Proxy: stand-in controlling access (lazy loading, access control, or transparent cross-cutting behavior — how Spring AOP works).
- Composite: tree structures where individual and composite objects share a common interface.`,

  flashcards: [
    { front: 'What problem does Adapter solve?', back: 'Converts an incompatible interface (e.g. a third-party SDK) into the interface your code actually expects, without modifying either side.' },
    { front: 'Why prefer Decorator over inheritance for optional behaviors?', back: 'Decorator composes behaviors at runtime without the combinatorial subclass explosion inheritance would require.' },
    { front: 'How does Spring implement @Transactional/@Cacheable?', back: 'Via the Proxy pattern — a dynamically generated proxy wraps your bean to add the cross-cutting behavior transparently.' },
  ],

  quiz: [
    {
      question: 'You need logging, caching, and retry behavior, independently combinable, on a service. Which pattern avoids a combinatorial explosion of subclasses?',
      options: ['Singleton', 'Decorator', 'Builder', 'Prototype'],
      correctIndex: 1,
      explanation: 'Decorator lets you compose independent behaviors at runtime by wrapping, rather than needing a subclass for every combination.',
    },
  ],

  revisionSummary: `Adapter isolates third-party interface mismatches. Decorator composes optional
behavior without a subclass explosion. Facade simplifies complex subsystems. Proxy controls access and
underlies Spring's AOP-based annotations like @Transactional.`,

  relatedTopics: ['oop-principles', 'behavioral-patterns', 'spring-boot-core'],

  externalResources: [
    {
      title: 'Structural Design Patterns',
      url: 'https://refactoring.guru/design-patterns/structural-patterns',
      source: 'Refactoring.Guru',
      description: 'Clear visual explanations of Adapter, Decorator, Facade, and Proxy.',
    },
  ],
};
