import type { Topic } from '@/types/content';

export const javaFundamentals: Topic = {
  slug: 'java-fundamentals',
  title: 'Java Fundamentals',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'beginner',
  estimatedReadMinutes: 18,
  tags: ['java', 'basics', 'oop', 'jvm'],
  companies: ['Amazon', 'Microsoft', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Java fundamentals are the foundation every deeper question builds on — memory model, object
references, string handling, and the pass-by-value semantics that trip up even experienced engineers.
At SDE-2 level, interviewers rarely ask these in isolation, but they show up constantly as "wait, why does
this happen?" follow-ups during a coding round, so gaps here undermine confidence everywhere else.`,

  theory: `**Primitives vs objects**: Java has 8 primitive types (int, long, double, boolean, char, byte,
short, float) stored directly on the stack (for locals) or inline in objects (for fields); everything else
is a reference type living on the heap, with the variable itself holding a reference (pointer-like handle).

**Pass-by-value, always**: Java is strictly pass-by-value. For objects, the *value being passed* is the
reference itself (a copy of the pointer) — so a method can mutate the object the reference points to, but
reassigning the parameter inside the method never affects the caller's variable.

**String immutability and the String Pool**: Strings are immutable — every "modification" (concat,
substring, replace) creates a new String object. String literals are interned into a shared pool, so
\`"a" == "a"\` is true (same pool reference), but \`new String("a") == "a"\` is false (new heap object).
This is why \`.equals()\`, not \`==\`, is the correct way to compare String *content*.

**equals() and hashCode() contract**: If you override \`equals()\`, you must override \`hashCode()\`
consistently — equal objects must produce equal hash codes (the reverse isn't required). Breaking this
contract silently corrupts HashMap/HashSet behavior: an object can become "lost" in a hash bucket it no
longer matches after a mutation, or two logically-equal objects can coexist as separate keys.

**Autoboxing and the Integer cache**: Primitives auto-box to wrapper objects (int → Integer). The JVM
caches Integer objects for -128 to 127; within that range, \`Integer a = 100; Integer b = 100; a == b\` is
true (same cached object), but outside it, \`a == b\` is false even for equal values — a classic interview
gotcha demonstrating why you should never use \`==\` for wrapper-type comparison.

**Access modifiers and encapsulation**: private/default/protected/public control visibility; combined with
final (for immutability) and static (for class-level state), these are the primitives of encapsulation —
hiding implementation details behind a stable interface, which is what makes large codebases maintainable.`,

  diagram: `flowchart LR
    subgraph Stack["Stack (per thread)"]
        L1["int x = 5"]
        L2["Person p → (ref)"]
    end
    subgraph Heap["Heap"]
        O1["Person object\\n{name, age}"]
        Pool["String Pool\\n'hello' (interned)"]
    end
    L2 -->|reference| O1`,

  examples: [
    {
      title: 'Pass-by-value with object references',
      language: 'java',
      code: `void reassign(Person p) {
    p = new Person("New Name"); // only rebinds the LOCAL copy of the reference
}

void mutate(Person p) {
    p.setName("Mutated"); // mutates the object the caller's reference also points to
}

Person original = new Person("Original");
reassign(original);
System.out.println(original.getName()); // "Original" — unaffected

mutate(original);
System.out.println(original.getName()); // "Mutated" — the shared object changed`,
    },
    {
      title: 'equals/hashCode contract violation',
      language: 'java',
      code: `class Point {
    int x, y;
    // BUG: overrides equals but not hashCode
    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Point p)) return false;
        return x == p.x && y == p.y;
    }
    // Missing hashCode() override -> uses default identity hash
}

Set<Point> set = new HashSet<>();
set.add(new Point(1, 2));
set.contains(new Point(1, 2)); // false! Different hash buckets despite being "equal"`,
      explanation:
        'Without a consistent hashCode(), HashSet/HashMap look in the wrong bucket entirely and never even call equals() on the right candidate.',
    },
  ],

  productionExample: `A subtle bug class in production Java: caching a domain object as a HashMap key,
then mutating a field used in \`hashCode()\` after insertion. The object becomes unfindable in its own map
(it hashes to a different bucket now) even though it's still referenced elsewhere — a "silent" memory leak
and correctness bug that's hard to spot without knowing this exact mechanic.`,

  commonMistakes: [
    'Comparing wrapper types or Strings with `==` instead of `.equals()`.',
    'Overriding `equals()` without `hashCode()` (or vice versa), breaking hash-based collections.',
    'Mutating an object after using it as a HashMap/HashSet key.',
    'Assuming `final` on a reference makes the referenced object immutable — it only prevents reassignment of the reference itself.',
    'String concatenation in a loop with `+` instead of `StringBuilder` — creates a new String object on every iteration (O(n²) instead of O(n)).',
  ],

  bestPractices: [
    'Use `StringBuilder` for string building in loops or hot paths.',
    'Make fields `final` and classes immutable wherever the domain allows — eliminates a whole category of bugs.',
    'Always override `hashCode()` alongside `equals()`, and keep them based on the same fields.',
    'Prefer composition over inheritance for extensibility without fragile base-class coupling.',
  ],

  tradeoffs: [
    'Immutability (safer, easier to reason about, no defensive copying needed) vs mutability (sometimes better performance for large objects modified frequently).',
    'StringBuilder (fast, mutable builder) vs String concatenation (readable for one-off, non-loop concatenations).',
  ],

  interviewQuestions: [
    {
      question: 'Is Java pass-by-value or pass-by-reference?',
      answer: `Always pass-by-value. For object arguments, the value passed is a copy of the reference
(pointer), not the object itself. This means a method can mutate the object's internal state through that
reference, but reassigning the parameter variable inside the method has no effect on the caller's variable
— it only rebinds the local copy.`,
      followUps: ['Show an example where a method mutates an object vs one where it doesn\'t affect the caller.'],
      companyTags: ['Amazon', 'Microsoft', 'Google'],
      difficulty: 'easy',
    },
    {
      question: 'Why must you override hashCode() when you override equals()?',
      answer: `Hash-based collections (HashMap, HashSet) locate a bucket using hashCode() before ever
calling equals(). If two objects are equal() but have different hashCode()s, they can end up in different
buckets and the collection will never recognize them as the same logical entry — breaking contains(), get(),
and deduplication silently.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Pass-by-value always; object "references" are passed by value (the pointer is copied).
- String is immutable; use StringBuilder for loop concatenation.
- Integer cache: -128..127 cached, == works "by accident" in that range only — never rely on it.
- equals()+hashCode() must be overridden together, based on the same fields.
- final on a reference ≠ immutable object; only the reference binding is fixed.`,

  flashcards: [
    { front: 'Is Java pass-by-value or pass-by-reference?', back: 'Always pass-by-value — for objects, the reference itself is copied by value.' },
    { front: 'Why does new String("a") == "a" return false?', back: 'The literal "a" is interned in the string pool; new String("a") creates a distinct heap object.' },
    { front: 'What breaks if you override equals() but not hashCode()?', back: 'HashMap/HashSet lookups can fail to find logically-equal objects because they hash to different buckets.' },
  ],

  quiz: [
    {
      question: 'What happens when you pass an object to a method and reassign the parameter inside?',
      options: [
        'The caller\'s reference is updated to point to the new object',
        'Only the local copy of the reference is updated; the caller is unaffected',
        'A compile error occurs',
        'It depends on whether the object is mutable',
      ],
      correctIndex: 1,
      explanation: 'Java passes the reference by value, so reassigning the parameter only rebinds the local copy.',
    },
  ],

  revisionSummary: `Java is strictly pass-by-value. Strings are immutable and pooled. equals()/hashCode()
must be overridden together. Prefer immutability and StringBuilder in hot paths.`,

  relatedTopics: ['collections-framework', 'generics', 'jvm-internals'],

  externalResources: [
    {
      title: 'The Java Tutorials',
      url: 'https://docs.oracle.com/javase/tutorial/',
      source: 'Oracle',
      description: 'Official, beginner-friendly walkthrough of core language fundamentals.',
    },
    {
      title: 'Java Language Specification',
      url: 'https://docs.oracle.com/javase/specs/',
      source: 'Oracle',
      description: 'The authoritative spec for exact language semantics when you need ground truth.',
    },
  ],
};
