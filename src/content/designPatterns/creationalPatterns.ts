import type { Topic } from '@/types/content';

export const creationalPatterns: Topic = {
  slug: 'creational-patterns',
  title: 'Creational Patterns',
  category: 'design-patterns-oop',
  subcategory: 'Design Patterns & OOP',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['design-patterns', 'singleton', 'factory', 'builder'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Creational patterns deal with object creation itself — abstracting away the "how" of
instantiation so client code doesn't need to know or care about concrete classes, constructors with many
parameters, or expensive/shared object lifecycles. These show up constantly in machine coding rounds and in
everyday framework code (Spring's BeanFactory is fundamentally a Factory + Singleton pattern combination).`,

  theory: `**Singleton**: Ensures a class has exactly one instance, globally accessible. Useful for shared,
stateless resources (a connection pool, a config registry) but overused in practice — it introduces global
mutable state, hidden dependencies (any class can reach for the singleton without declaring it as a
dependency), and makes unit testing harder (state can leak between tests). Thread-safe lazy initialization
in Java is best done via the "initialization-on-demand holder" idiom or an enum singleton, both of which
rely on the JVM's class-loading guarantees rather than manual double-checked locking (which is easy to get
subtly wrong).

**Factory Method / Abstract Factory**: Factory Method defines an interface for creating an object but lets
subclasses decide which concrete class to instantiate — useful when the exact type needed depends on
runtime conditions the caller shouldn't need to know about. Abstract Factory goes further, providing an
interface for creating families of related objects (e.g. a UI toolkit's Button/Checkbox/Menu that must all
match one visual theme) without specifying their concrete classes.

**Builder**: Separates the construction of a complex object (many optional parameters, some interdependent)
from its representation, using a fluent, step-by-step API — directly solves the "telescoping constructor"
problem (multiple overloaded constructors with an increasing number of parameters) and makes optional
fields readable at the call site instead of relying on positional arguments.

**Prototype**: Creates new objects by cloning an existing "prototype" instance rather than instantiating
from scratch — useful when object creation is expensive (e.g. involves an external call) and a
slightly-modified copy is cheaper to produce via cloning than fresh construction.

**Dependency Injection as a creational pattern**: Rather than a class constructing its own dependencies
(tightly coupling it to concrete implementations), a container (or manual wiring) constructs and injects
them from outside — this is the pattern underlying Spring's IoC container and is arguably the most
practically important creational pattern in modern backend development.`,

  diagram: `flowchart LR
    Client["Client code"] --> Builder["OrderBuilder\\n.withCustomer(x)\\n.withItems(y)\\n.withDiscount(z)"]
    Builder -->|.build| Order["Order\\n(immutable, fully constructed)"]`,

  examples: [
    {
      title: 'Builder pattern for a complex, mostly-optional object',
      language: 'java',
      code: `public class Order {
    private final String customerId;
    private final List<Item> items;
    private final Double discount; // optional
    private final String couponCode; // optional

    private Order(Builder b) {
        this.customerId = b.customerId;
        this.items = b.items;
        this.discount = b.discount;
        this.couponCode = b.couponCode;
    }

    public static class Builder {
        private String customerId;
        private List<Item> items = new ArrayList<>();
        private Double discount;
        private String couponCode;

        public Builder customerId(String id) { this.customerId = id; return this; }
        public Builder addItem(Item item) { this.items.add(item); return this; }
        public Builder discount(double d) { this.discount = d; return this; }
        public Builder couponCode(String code) { this.couponCode = code; return this; }
        public Order build() { return new Order(this); }
    }
}

Order order = new Order.Builder()
    .customerId("cust-123")
    .addItem(item1)
    .discount(0.1)
    .build(); // couponCode omitted entirely — no telescoping constructor needed`,
    },
    {
      title: 'Thread-safe Singleton via initialization-on-demand holder',
      language: 'java',
      code: `public class ConfigRegistry {
    private ConfigRegistry() {}

    private static class Holder {
        static final ConfigRegistry INSTANCE = new ConfigRegistry();
        // The JVM guarantees this class (and thus INSTANCE) is initialized lazily,
        // exactly once, and thread-safely — no manual synchronization needed.
    }

    public static ConfigRegistry getInstance() {
        return Holder.INSTANCE;
    }
}`,
      explanation:
        'This avoids the classic double-checked-locking bugs from manually implementing thread-safe lazy singleton initialization, by relying on the JVM\'s own class-loading guarantees instead.',
    },
  ],

  productionExample: `A notification service needed to construct different notification channel clients
(email, SMS, push) depending on user preference and message type, decided at runtime — a Factory Method
let calling code request "give me the right channel client for this notification" without knowing or
caring about the concrete implementation classes involved, keeping the decision logic centralized and easy
to extend with a new channel later.`,

  commonMistakes: [
    'Overusing Singleton for things that aren\'t genuinely single-instance-by-nature, introducing hidden global state and testing difficulty.',
    'Manual double-checked locking for singleton initialization instead of the simpler, correct initialization-on-demand holder idiom.',
    'Using multiple overloaded constructors ("telescoping constructors") for objects with many optional parameters instead of a Builder.',
    'Conflating Factory Method (one product type, subclass decides concrete class) with Abstract Factory (families of related products) and reaching for the wrong one.',
  ],

  bestPractices: [
    'Reach for dependency injection over manual Singletons wherever a DI framework is already in use — it gives the same shared-instance benefit without the hidden-dependency downside.',
    'Use Builder for any object with more than ~3-4 constructor parameters, especially with optional ones.',
    'Use the initialization-on-demand holder idiom (or an enum) for a genuinely necessary manual Singleton in Java.',
    'Use Factory Method when the concrete type to instantiate depends on runtime conditions the caller shouldn\'t need to know.',
  ],

  tradeoffs: [
    'Singleton (simple global access) vs dependency injection (explicit dependencies, easier testing, slightly more setup).',
    'Builder (readable, handles optional params well) vs plain constructor (simpler for objects with few, always-required fields).',
  ],

  interviewQuestions: [
    {
      question: 'Why is the Singleton pattern often considered an anti-pattern in modern backend development, despite being useful conceptually?',
      answer: `Singleton solves a real problem (ensuring one shared instance) but the classic
implementation introduces global mutable state accessible from anywhere, which hides a class\'s true
dependencies (any code can reach for MySingleton.getInstance() without declaring it as an explicit
dependency) and makes unit testing harder, since state can leak between tests unless carefully reset.
Modern practice generally prefers achieving the same "single shared instance" benefit through dependency
injection instead — a DI container manages the object\'s singleton-scoped lifecycle, but it\'s still
injected explicitly as a declared dependency, keeping the class\'s dependencies visible and testable.`,
      followUps: ['How would you unit test a class that depends on a classic Singleton, versus one using DI?'],
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'medium',
    },
    {
      question: 'When would you use a Builder instead of a constructor with default parameter overloads?',
      answer: `When an object has several optional (and possibly interdependent) fields — a set of
overloaded constructors ("telescoping constructors") to cover every combination becomes unmanageable and
error-prone at the call site (easy to pass arguments in the wrong position). A Builder exposes a fluent,
named, step-by-step API (order.builder().withX(...).withY(...).build()) that\'s self-documenting at the call
site and lets you omit truly optional fields entirely, while still producing a fully validated, immutable
final object via the build() step.`,
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Singleton: one shared instance — prefer DI over manual Singleton in modern code.
- Factory Method: caller requests a product, subclass/factory decides the concrete class.
- Abstract Factory: creates families of related objects consistently.
- Builder: fluent step-by-step construction for objects with many optional/interdependent fields.
- Prototype: clone an existing instance instead of constructing from scratch.`,

  flashcards: [
    { front: 'Why is manual Singleton often discouraged in favor of DI?', back: 'DI gives the same shared-instance benefit while keeping dependencies explicit and testable, avoiding hidden global state.' },
    { front: 'When should you use a Builder?', back: 'When an object has many optional/interdependent constructor parameters, avoiding telescoping constructor overloads.' },
    { front: 'Factory Method vs Abstract Factory?', back: 'Factory Method creates one product type via subclass decision. Abstract Factory creates families of related products consistently.' },
  ],

  quiz: [
    {
      question: 'What problem does the Builder pattern primarily solve?',
      options: [
        'Ensuring only one instance of a class exists',
        'Constructing complex objects with many optional/interdependent parameters readably',
        'Creating families of related objects',
        'Cloning existing object instances',
      ],
      correctIndex: 1,
      explanation: 'Builder provides a fluent, step-by-step API specifically to avoid telescoping constructors for objects with many optional fields.',
    },
  ],

  revisionSummary: `Creational patterns abstract object instantiation. Prefer DI over manual Singleton.
Use Builder for objects with many optional/interdependent fields. Factory Method/Abstract Factory
decouple callers from concrete classes when the right type depends on runtime conditions.`,

  relatedTopics: ['oop-principles', 'structural-patterns', 'spring-boot-core'],

  externalResources: [
    {
      title: 'Creational Design Patterns',
      url: 'https://refactoring.guru/design-patterns/creational-patterns',
      source: 'Refactoring.Guru',
      description: 'Clear visual explanations of Singleton, Factory, Builder, and Prototype.',
    },
  ],
};
