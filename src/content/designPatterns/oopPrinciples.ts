import type { Topic } from '@/types/content';

export const oopPrinciples: Topic = {
  slug: 'oop-principles',
  title: 'OOP Principles',
  category: 'design-patterns-oop',
  subcategory: 'Design Patterns & OOP',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['oop', 'solid', 'design-principles'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `SOLID and core OOP principles are the vocabulary interviewers use to evaluate your machine
coding and system design solutions — not asked directly as trivia, but used implicitly to judge whether
your design is extensible, testable, and maintainable. Being able to name WHY a design violates or follows
a principle, with a concrete example, is what actually matters.`,

  theory: `**Encapsulation**: Hiding internal state/implementation behind a well-defined interface, so
internal changes don't ripple out to every caller. Enforced via access modifiers, not just convention.

**Abstraction**: Exposing only the essential interface (what something does) while hiding how it does it —
lets callers depend on a stable contract instead of a concrete, changeable implementation.

**Inheritance vs Composition**: Inheritance ("is-a") creates tight coupling to a parent's implementation and
can lead to fragile hierarchies as requirements evolve; composition ("has-a") assembles behavior from
smaller, independently-testable parts, generally more flexible — "favor composition over inheritance" is a
widely-held modern default, though inheritance still has its place for genuine is-a relationships with
stable contracts.

**Polymorphism**: The ability to treat different concrete types uniformly through a shared interface/base
type, letting calling code stay unaware of which concrete implementation it's actually working with —
the mechanism that makes the Strategy and Template Method patterns (and most extensible designs) possible.

**SOLID**:
- **Single Responsibility Principle** — a class should have one reason to change; mixing concerns (e.g. a
  class that both computes business logic AND handles persistence) means a change to either concern risks
  breaking the other unintentionally.
- **Open/Closed Principle** — open for extension, closed for modification; new behavior should be added by
  extending (e.g. new implementation of an interface) rather than editing existing, already-tested code.
- **Liskov Substitution Principle** — a subtype must be substitutable for its base type without breaking
  correctness; the classic violation is a Square extending Rectangle that breaks setWidth/setHeight
  assumptions callers rely on.
- **Interface Segregation Principle** — many small, focused interfaces are better than one large interface
  that forces implementers to provide methods they don't actually need.
- **Dependency Inversion Principle** — depend on abstractions (interfaces), not concrete implementations;
  high-level modules shouldn't depend on low-level module details — both should depend on a shared
  abstraction. This is the principle underpinning dependency injection.`,

  diagram: `flowchart TB
    subgraph Bad["Violates DIP"]
        HighA["OrderService"] -->|directly depends on| LowA["MySQLOrderRepository\\n(concrete class)"]
    end
    subgraph Good["Follows DIP"]
        HighB["OrderService"] -->|depends on| Iface["OrderRepository\\n(interface)"]
        LowB["MySQLOrderRepository"] -.implements.-> Iface
        LowC["InMemoryOrderRepository\\n(for tests)"] -.implements.-> Iface
    end`,

  examples: [
    {
      title: 'Dependency Inversion enabling testability',
      language: 'java',
      code: `// BAD: OrderService is directly coupled to a concrete, hard-to-mock implementation
class OrderService {
    private MySQLOrderRepository repository = new MySQLOrderRepository();
}

// GOOD: depends on an abstraction; any implementation (real DB, in-memory test double) works
interface OrderRepository {
    void save(Order order);
}

class OrderService {
    private final OrderRepository repository; // injected, not constructed internally
    OrderService(OrderRepository repository) { this.repository = repository; }
}`,
    },
    {
      title: 'Liskov Substitution violation (the classic Square/Rectangle problem)',
      language: 'java',
      code: `class Rectangle {
    protected int width, height;
    void setWidth(int w) { width = w; }
    void setHeight(int h) { height = h; }
    int area() { return width * height; }
}

class Square extends Rectangle {
    @Override void setWidth(int w) { width = w; height = w; }  // breaks caller expectations
    @Override void setHeight(int h) { width = h; height = h; } // side effect callers don't expect
}
// Code written against Rectangle (e.g. "set width to 5, height to 10, expect area 50")
// silently breaks when given a Square instead — Square is NOT substitutable for Rectangle.`,
    },
  ],

  productionExample: `A reporting module originally had one class both computing analytics AND
formatting/exporting them to different file formats — violating Single Responsibility. Splitting it into an
AnalyticsCalculator and separate Exporter implementations (CSVExporter, PDFExporter) behind a common
interface meant adding a new export format later required zero changes to the calculation logic, and vice
versa.`,

  commonMistakes: [
    'Using inheritance for code reuse alone, without a genuine is-a relationship, creating fragile coupling to a parent\'s implementation details.',
    'Violating Liskov Substitution by having a subtype change the semantics/side-effects of an inherited method in a way that breaks caller assumptions.',
    'Depending directly on concrete classes instead of interfaces, making unit testing require heavy mocking frameworks or real infrastructure.',
    'Building a single "god interface" with many unrelated methods instead of several small, focused interfaces (violating Interface Segregation).',
    'Mixing multiple responsibilities in one class, so an unrelated change forces a redeploy/retest of code that had nothing to do with it.',
  ],

  bestPractices: [
    'Favor composition over inheritance unless there\'s a genuine, stable is-a relationship.',
    'Depend on interfaces/abstractions in high-level business logic, injecting concrete implementations (Dependency Inversion).',
    'Keep interfaces small and focused on one capability (Interface Segregation).',
    'Give each class a single, clearly-statable responsibility.',
    'Design new behavior as new implementations of an existing interface (Open/Closed) rather than modifying already-tested code.',
  ],

  tradeoffs: [
    'Inheritance (less boilerplate for genuine is-a hierarchies) vs composition (more flexible, more resilient to changing requirements, but more upfront interface design).',
    'More abstraction/interfaces (more testable, more flexible) vs fewer (simpler for genuinely small, unlikely-to-change code, but harder to extend/test later).',
  ],

  interviewQuestions: [
    {
      question: 'Explain the Liskov Substitution Principle with an example of a violation.',
      answer: `LSP says a subtype must be usable anywhere its base type is expected, without breaking
correctness the caller relies on. The classic violation: a Square class extending Rectangle, overriding
setWidth/setHeight so that setting one also changes the other (to maintain "squareness"). Code written
against Rectangle — e.g. "set width to 5, set height to 10, expect area 50" — silently gets the wrong
result if handed a Square, because Square\'s overridden setters have different side effects than callers of
Rectangle are entitled to assume. The deeper lesson: inheritance should model genuine behavioral
substitutability, not just a superficial "is-a" label.`,
      followUps: ['How would you redesign Square/Rectangle to avoid this violation?'],
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'medium',
    },
    {
      question: 'Why is Dependency Inversion (depending on abstractions) so central to writing testable code?',
      answer: `If a high-level class directly instantiates and depends on a concrete low-level
implementation (e.g. a service directly creating a new MySQLOrderRepository()), unit testing that service
in isolation requires either a real database or heavy reflection-based mocking. By depending on an
interface instead, and having the concrete implementation injected from outside, tests can substitute a
simple in-memory or mock implementation trivially — this is exactly the mechanism dependency injection
frameworks like Spring formalize and automate.`,
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- SOLID: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.
- Favor composition over inheritance unless there\'s a genuine, stable is-a relationship.
- Depend on abstractions (interfaces), not concrete classes, for testability and flexibility.
- Polymorphism lets calling code stay unaware of concrete implementation details.`,

  flashcards: [
    { front: 'What does the Liskov Substitution Principle require?', back: 'A subtype must be usable anywhere its base type is expected, without breaking caller-relied-upon correctness.' },
    { front: 'Composition vs inheritance — modern default?', back: 'Favor composition unless there\'s a genuine, stable is-a relationship — inheritance creates tighter coupling.' },
    { front: 'What does Dependency Inversion enable?', back: 'Testability and flexibility — high-level code depends on interfaces, not concrete implementations, so those can be swapped/mocked.' },
  ],

  quiz: [
    {
      question: 'A class both computes business logic and directly handles file export in different formats. Which SOLID principle is most directly violated?',
      options: ['Liskov Substitution', 'Single Responsibility', 'Interface Segregation', 'Open/Closed'],
      correctIndex: 1,
      explanation: 'Mixing distinct responsibilities (computation and export) in one class means it has more than one reason to change, violating Single Responsibility.',
    },
  ],

  revisionSummary: `SOLID principles guide extensible, testable design. Favor composition over
inheritance. Depend on abstractions, not concrete classes. LSP violations happen when a subtype changes
inherited behavior in ways that break caller assumptions.`,

  relatedTopics: ['creational-patterns', 'structural-patterns', 'behavioral-patterns'],

  externalResources: [
    {
      title: 'SOLID Principles',
      url: 'https://en.wikipedia.org/wiki/SOLID',
      source: 'Wikipedia',
      description: 'A concise overview of all five principles with links to the original sources for each.',
    },
  ],
};
