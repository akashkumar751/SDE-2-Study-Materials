import type { Topic } from '@/types/content';

export const generics: Topic = {
  slug: 'generics',
  title: 'Generics',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['java', 'generics', 'type-erasure', 'wildcards'],
  companies: ['Amazon', 'Microsoft', 'Google'],

  overview: `Generics give you compile-time type safety for containers and reusable code without casting —
but Java's implementation (type erasure) has quirks that trip people up constantly, and understanding *why*
those quirks exist (backward compatibility with pre-generics bytecode) is exactly what separates surface
familiarity from real understanding at interview level.`,

  theory: `**Type erasure**: Generic type information exists only at compile time — the compiler uses it to
check type safety and inserts casts automatically, but at runtime, \`List<String>\` and \`List<Integer>\` are
both just \`List\` (erased to \`Object\` or the bound, if any). This is why you can't do
\`new T[10]\`, \`instanceof List<String>\`, or overload methods that only differ by generic type parameter —
the runtime literally can't distinguish them.

**Bounded type parameters**: \`<T extends Comparable<T>>\` restricts T to types implementing Comparable,
letting you call \`compareTo\` inside a generic method body — without a bound, T is only known to be Object.

**Wildcards — PECS (Producer Extends, Consumer Extends)**:
- \`List<? extends T>\` — a producer you read T from; you can't safely add to it (the compiler doesn't know
  the exact subtype), but you can read elements as T.
- \`List<? super T>\` — a consumer you write T into; you can add T (and its subtypes) safely, but reading
  gives you only Object (the compiler only guarantees "some supertype of T").
- Use \`? extends\` when you only read from a structure, \`? super\` when you only write to it, and a plain
  type (no wildcard) when you do both.

**Generic methods vs generic classes**: A generic method (\`<T> T firstNonNull(T a, T b)\`) can infer its
type parameter per call-site, independent of any class-level type parameter — useful for utility methods
that don't belong to a specific generic class.

**Raw types**: Using a generic class without its type parameter (\`List list = new ArrayList()\`) disables
compile-time type checking entirely for that variable — a legacy-compatibility escape hatch, not something
to use in new code.`,

  diagram: `flowchart TB
    subgraph CompileTime["Compile Time"]
        Code["List&lt;String&gt; list"] --> Check["Type-checked by compiler"]
        Check --> Cast["Compiler inserts casts\\nat use sites"]
    end
    subgraph Runtime["Runtime (after erasure)"]
        Bytecode["List list\\n(no generic info)"]
    end
    Cast -.erasure.-> Bytecode`,

  examples: [
    {
      title: 'PECS in practice — copying between collections',
      language: 'java',
      code: `// src produces T (we read from it) -> ? extends T
// dest consumes T (we write into it) -> ? super T
static <T> void copy(List<? extends T> src, List<? super T> dest) {
    for (T item : src) {
        dest.add(item);
    }
}

List<Integer> ints = List.of(1, 2, 3);
List<Number> numbers = new ArrayList<>();
copy(ints, numbers); // valid: Integer extends Number, works both ways under PECS`,
    },
    {
      title: 'Why you can\'t create a generic array',
      language: 'java',
      code: `class Box<T> {
    // T[] items = new T[10]; // COMPILE ERROR: generic array creation
    // Type erasure means the JVM would only know to create Object[] at runtime,
    // which breaks type safety if later cast to T[].

    @SuppressWarnings("unchecked")
    T[] items = (T[]) new Object[10]; // the standard (unchecked) workaround
}`,
    },
  ],

  productionExample: `A generic repository interface (\`Repository<T, ID>\`) used across dozens of domain
entities relies entirely on bounded generics and PECS-correct method signatures to give compile-time safety
across very different entity types without duplicating the same CRUD logic per entity — the same pattern
Spring Data JPA itself uses internally.`,

  commonMistakes: [
    'Trying to check `instanceof List<String>` or create `new T[]` — both are blocked by type erasure.',
    'Using `? extends T` on a parameter you need to write into, or `? super T` on one you need to read a specific type from — breaking PECS.',
    'Using raw types (`List` instead of `List<String>`) in new code, losing all compile-time type checking.',
    'Assuming generic type information is available via reflection at runtime the same way it is at compile time (it mostly isn\'t, due to erasure).',
  ],

  bestPractices: [
    'Apply PECS: `? extends` for read-only producer parameters, `? super` for write-only consumer parameters.',
    'Bound type parameters (`<T extends Comparable<T>>`) whenever the generic method needs to call methods on T beyond Object\'s.',
    'Never use raw types in new code — always parameterize.',
    'Prefer generic methods over generic classes for one-off utility functions that don\'t need to carry state.',
  ],

  tradeoffs: [
    'Type erasure preserves backward compatibility with pre-Java-5 bytecode, but sacrifices runtime reified generics (no `instanceof List<String>`, no generic arrays) that languages like C# have.',
  ],

  interviewQuestions: [
    {
      question: 'What is type erasure, and what are two concrete consequences of it?',
      answer: `Type erasure means generic type parameters exist only at compile time for type-checking;
the compiler erases them to their bound (or Object) in the compiled bytecode, inserting casts where needed.
Two direct consequences: (1) you can't create a generic array (\`new T[10]\`) because the JVM has no
runtime knowledge of T to allocate the correctly-typed array; (2) you can't overload methods that differ
only by generic type parameter (e.g. \`void process(List<String>)\` and \`void process(List<Integer>)\`) since
both erase to the same \`process(List)\` signature, causing a compile error.`,
      followUps: ['Why was type erasure chosen over reified generics when Java 5 introduced generics?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
    {
      question: 'Explain PECS with a concrete example of when you\'d use `? extends` vs `? super`.',
      answer: `PECS = Producer Extends, Consumer Extends (a mnemonic; the second part is really "consumer
super"). Use \`List<? extends T>\` for a parameter you only read T values out of — e.g. a source list you're
copying from — because the compiler only knows it holds *some* subtype of T, so writing to it isn't safe.
Use \`List<? super T>\` for a parameter you only write T values into — e.g. a destination list — because the
compiler only knows it holds *some* supertype of T, so reading gives you Object, but writing a T (or its
subtypes) is always safe. A generic copy method takes the source as ? extends T and the destination as
? super T.`,
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Type erasure: generics are compile-time only; no new T[], no instanceof List<String>, no overload-by-generic-type.
- PECS: ? extends T for producers (read-only), ? super T for consumers (write-only).
- Bounded types: <T extends Comparable<T>> lets you call T's methods beyond Object's.
- Never use raw types in new code.`,

  flashcards: [
    { front: 'What is type erasure?', back: 'Generic type parameters exist only at compile time; the compiler erases them to Object/bound in bytecode.' },
    { front: 'PECS mnemonic?', back: 'Producer Extends, Consumer Super — ? extends T to read, ? super T to write.' },
    { front: 'Why can\'t you create `new T[10]`?', back: 'Type erasure means the JVM has no runtime knowledge of T to allocate a correctly-typed array.' },
  ],

  quiz: [
    {
      question: 'You have a method that only reads elements from a List<T> parameter as type T. Which wildcard should you use?',
      options: ['List<? super T>', 'List<? extends T>', 'List<T>', 'List<?>'],
      correctIndex: 1,
      explanation: '"Producer Extends" — a read-only source should use ? extends T.',
    },
  ],

  revisionSummary: `Type erasure removes generic info at runtime — no generic arrays, no instanceof on
parameterized types. Apply PECS: extends for producers you read from, super for consumers you write to.
Never use raw types in new code.`,

  relatedTopics: ['collections-framework', 'java-fundamentals'],

  externalResources: [
    {
      title: 'Generics Tutorial',
      url: 'https://docs.oracle.com/javase/tutorial/java/generics/index.html',
      source: 'Oracle',
      description: 'Official tutorial covering bounded types, wildcards, and type erasure with examples.',
    },
  ],
};
