import type { Topic } from '@/types/content';

export const behavioralPatterns: Topic = {
  slug: 'behavioral-patterns',
  title: 'Behavioral Patterns',
  category: 'design-patterns-oop',
  subcategory: 'Design Patterns & OOP',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['design-patterns', 'strategy', 'observer', 'template-method', 'chain-of-responsibility'],
  companies: ['Amazon', 'Microsoft', 'Flipkart', 'Uber'],
  frequentlyAsked: true,

  overview: `Behavioral patterns govern how objects communicate and distribute responsibility. These are
the patterns most directly tested in machine coding interviews (Strategy and Observer especially), since
they show whether you can design a system that accommodates new business rules without cascading changes
through existing code.`,

  theory: `**Strategy**: Defines a family of interchangeable algorithms behind a common interface, letting
the algorithm vary independently from the client using it — e.g. different discount-calculation strategies
(percentage-off, flat-amount, buy-one-get-one) selected at runtime, without the order-processing code
needing conditional logic for each discount type.

**Observer**: Defines a one-to-many dependency where multiple observers are notified automatically when a
subject's state changes, without the subject needing to know concrete details about its observers — the
foundation of event listeners, reactive UI updates, and (conceptually) publish-subscribe messaging systems.

**Template Method**: Defines the skeleton of an algorithm in a base class, deferring specific steps to
subclasses — the overall structure/sequence is fixed and reusable, while individual steps are customizable,
useful when several related processes share the same overall flow but differ in specific steps (e.g. a data
import pipeline: validate -> transform -> load, where "transform" differs per data source).

**Chain of Responsibility**: Passes a request along a chain of potential handlers until one handles it (or
none do), decoupling the sender from knowing which handler will actually process it — common in request
processing pipelines (e.g. a series of validation checks, or middleware/filter chains like Spring
Security's filter chain).

**Command**: Encapsulates a request as an object, letting you parameterize clients with different requests,
queue/log requests, and support undo — useful for anything needing deferred execution, queuing, or
operation history (e.g. a job queue where each job is a Command object).

**State**: Lets an object alter its behavior when its internal state changes, appearing to change its class
— replaces large conditional blocks checking "what state am I in" with polymorphic dispatch to
state-specific behavior, useful for entities with well-defined state machines (e.g. an Order transitioning
through CREATED -> PAID -> SHIPPED -> DELIVERED, each with different allowed operations).`,

  diagram: `flowchart LR
    Subject["OrderService\\n(Subject)"] -->|notify| Obs1["EmailNotifier\\n(Observer)"]
    Subject -->|notify| Obs2["AnalyticsLogger\\n(Observer)"]
    Subject -->|notify| Obs3["InventoryUpdater\\n(Observer)"]`,

  examples: [
    {
      title: 'Strategy pattern for interchangeable discount calculations',
      language: 'java',
      code: `interface DiscountStrategy {
    BigDecimal apply(BigDecimal originalPrice);
}

class PercentageDiscount implements DiscountStrategy {
    private final double percent;
    public BigDecimal apply(BigDecimal price) { return price.multiply(BigDecimal.valueOf(1 - percent)); }
}

class FlatAmountDiscount implements DiscountStrategy {
    private final BigDecimal amount;
    public BigDecimal apply(BigDecimal price) { return price.subtract(amount).max(BigDecimal.ZERO); }
}

// Client code never branches on discount type — it just delegates to whichever strategy was selected
class Order {
    private DiscountStrategy discountStrategy;
    BigDecimal finalPrice(BigDecimal price) { return discountStrategy.apply(price); }
}`,
    },
    {
      title: 'Template Method for a shared data-import pipeline',
      language: 'java',
      code: `abstract class DataImportPipeline {
    // Template method: fixed overall structure, customizable steps
    public final void execute(String source) {
        List<Row> rows = extract(source);
        List<Row> validRows = validate(rows);
        List<Record> records = transform(validRows); // varies per subclass
        load(records);
    }

    protected List<Row> validate(List<Row> rows) { /* shared default validation */ return rows; }
    protected abstract List<Record> transform(List<Row> rows); // must be implemented per source
    private void load(List<Record> records) { /* shared persistence logic */ }
    private List<Row> extract(String source) { /* shared extraction logic */ return List.of(); }
}

class CsvImportPipeline extends DataImportPipeline {
    protected List<Record> transform(List<Row> rows) { /* CSV-specific transform */ return List.of(); }
}`,
    },
  ],

  productionExample: `A rule-based RM-assignment engine used Strategy to encapsulate different assignment
criteria (by geography, by portfolio size, by current RM load) behind a common interface, letting the
overall assignment flow stay fixed while individual criteria could be added, removed, or reweighted without
touching the core assignment orchestration logic — directly enabling the "configurable rules, not hardcoded
logic" design goal described in [[rm-web-portal]].`,

  commonMistakes: [
    'Using large if/else or switch statements to select behavior instead of Strategy, making it hard to add a new variant without modifying existing code.',
    'Tightly coupling a subject directly to concrete observer classes instead of a common Observer interface, defeating the decoupling Observer is meant to provide.',
    'Duplicating a shared algorithm structure across several classes instead of factoring it into a Template Method.',
    'Building a monolithic validation/processing method instead of a Chain of Responsibility, making it hard to reorder, add, or remove individual checks.',
  ],

  bestPractices: [
    'Use Strategy whenever you catch yourself writing a conditional dispatching on a "type" field to select behavior.',
    'Keep Observer subjects decoupled from concrete observer implementations — depend on a shared interface.',
    'Use Template Method to eliminate duplicated algorithm-structure code across similar processes that only differ in a few steps.',
    'Use Chain of Responsibility for pipelines where handlers may be added, removed, or reordered independently.',
  ],

  tradeoffs: [
    'Strategy (fully decoupled, more classes) vs a simple conditional (fewer classes, but harder to extend without modifying existing code).',
    'Template Method (reuses shared structure, but subclasses are tightly coupled to the base class\'s algorithm shape) vs Strategy (more flexible composition, no inheritance coupling).',
  ],

  interviewQuestions: [
    {
      question: 'You have a large switch statement selecting behavior based on a "type" enum, and new types keep getting added. How would you redesign this?',
      answer: `This is exactly the scenario Strategy (or, if selecting concrete classes at construction
time, Factory Method) is designed for. Extract each branch\'s behavior into its own class implementing a
common interface (e.g. DiscountStrategy with an apply() method), and have the switch statement (or a
registry/map lookup) simply select which implementation to use, rather than containing the actual logic
inline. Adding a new type then means adding a new class implementing the interface — no existing code needs
modification, directly satisfying the Open/Closed Principle.`,
      followUps: ['How would you decide between a switch-based lookup and a Map<Type, Strategy> registry for selecting the strategy?'],
      companyTags: ['Amazon', 'Flipkart', 'Uber'],
      difficulty: 'medium',
    },
    {
      question: 'Explain the Observer pattern and a real system that relies on it.',
      answer: `Observer defines a one-to-many relationship: when a subject\'s state changes, it notifies
all registered observers automatically, without needing to know their concrete types — only that they
implement a common Observer interface. This decouples the subject (which just knows "notify my observers")
from the observers\' actual behavior (which the subject doesn\'t need to know about at all). A rule-based
assignment or notification system is a good real example: when an "RM assigned" event happens, multiple
independent observers (a notification service, an analytics logger, an inventory/CRM updater) can each react
without the core assignment logic needing to know any of them exist — closely related to how event-driven
architectures generalize this same idea across service boundaries via a message broker.`,
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Strategy: interchangeable algorithms behind a common interface — replaces type-based conditionals.
- Observer: one-to-many notification without the subject knowing concrete observer types.
- Template Method: fixed algorithm skeleton in a base class, customizable steps in subclasses.
- Chain of Responsibility: pass a request along a chain until a handler processes it.
- Command: encapsulates a request as an object — enables queuing, logging, undo.
- State: replaces large state-conditional blocks with polymorphic, state-specific behavior.`,

  flashcards: [
    { front: 'What problem does Strategy solve?', back: 'Replaces type-based conditional logic with interchangeable algorithm implementations behind a common interface.' },
    { front: 'What does Observer decouple?', back: 'The subject from concrete observer types — it only depends on a shared Observer interface, not specific implementations.' },
    { front: 'Template Method vs Strategy?', back: 'Template Method fixes the algorithm structure in a base class (inheritance-based); Strategy swaps the whole algorithm via composition.' },
  ],

  quiz: [
    {
      question: 'You keep adding new "if type == X" branches to select behavior as new types are introduced. Which pattern most directly addresses this?',
      options: ['Observer', 'Strategy', 'Singleton', 'Composite'],
      correctIndex: 1,
      explanation: 'Strategy replaces type-based conditional dispatch with interchangeable, independently-addable implementations of a common interface.',
    },
  ],

  revisionSummary: `Strategy replaces type-conditionals with interchangeable algorithms. Observer
decouples a subject from its (potentially many) reactive listeners. Template Method reuses a fixed
algorithm structure across variants. Chain of Responsibility decouples a request from its eventual handler.`,

  relatedTopics: ['oop-principles', 'structural-patterns', 'event-driven-architecture'],

  externalResources: [
    {
      title: 'Behavioral Design Patterns',
      url: 'https://refactoring.guru/design-patterns/behavioral-patterns',
      source: 'Refactoring.Guru',
      description: 'Clear visual explanations of Strategy, Observer, Template Method, and more.',
    },
  ],
};
