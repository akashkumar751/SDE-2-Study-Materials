import type { Topic } from '@/types/content';

export const mockJavaSpring: Topic = {
  slug: 'mock-java-spring',
  title: 'Java & Spring Mock',
  category: 'mock-interviews',
  subcategory: 'Mock Interviews',
  difficulty: 'advanced',
  estimatedReadMinutes: 30,
  tags: ['mock-interview', 'java', 'spring'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `A full-length Java & Spring technical mock interview session — 6 questions of increasing
depth, mirroring how a real 45-60 minute round would flow: starting with fundamentals, moving into
concurrency/Spring internals, and ending with a production-scenario discussion. Cover each question
yourself first (out loud, timed) before reading the model answer.`,

  theory: `**How to run this mock properly**: Set a timer (roughly 45-60 minutes for all 6 questions,
mirroring a real round). Answer each question OUT LOUD before revealing the model answer below — reading a
question and immediately reading the answer defeats the purpose, since interview performance is as much
about articulation under time pressure as knowing the material. Score yourself on both correctness AND
communication clarity for each question before moving to the next.

**What a real interviewer is actually listening for**: Not a verbatim match to any "ideal" answer, but
whether you demonstrate genuine understanding (can you explain WHY, not just WHAT), whether you communicate
clearly and structure your answer, and whether you can handle a follow-up that pushes on an edge case or
asks you to go deeper.`,

  diagram: `flowchart TB
    Q1["Q1: Fundamentals warm-up"] --> Q2["Q2: Collections depth"]
    Q2 --> Q3["Q3: Concurrency"]
    Q3 --> Q4["Q4: Spring internals"]
    Q4 --> Q5["Q5: JVM/GC"]
    Q5 --> Q6["Q6: Production scenario (open-ended)"]`,

  examples: [],

  productionExample: `This mock sequence deliberately mirrors real interview pacing — starting easy to
let you settle in, then escalating to the kind of production-scenario question (Q6) that draws on real
project experience like [[rm-web-portal]]'s concurrency work, exactly the transition real interviews make
partway through a round.`,

  commonMistakes: [
    'Reading the model answer immediately instead of attempting the question out loud first, under time pressure.',
    'Only checking correctness, not also self-scoring communication clarity and structure.',
    'Skipping the harder later questions when running low on energy — those are exactly the ones worth the most practice.',
  ],

  bestPractices: [
    'Time yourself and answer out loud before checking the model answer.',
    'Score both correctness and communication clarity for each question.',
    'Do the full 6-question sequence in one sitting to build stamina for a real 45-60 minute round.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'Q1 (Warm-up): What is the difference between == and .equals() in Java, and why does this matter for String comparison specifically?',
      answer: `== compares references (are these the same object in memory) for objects, while .equals()
compares logical/content equality as defined by the class's override. For Strings, literals are interned in
a shared pool, so two literal Strings with the same content often ARE the same reference (== returns true
by coincidence of pooling), but new String("x") creates a distinct heap object where == would return false
even with identical content. This is why .equals() — not == — is the correct way to compare String content,
regardless of how the strings were created. See [[java-fundamentals]] for the full detail.`,
      difficulty: 'easy',
      companyTags: ['Amazon', 'Flipkart'],
    },
    {
      question: 'Q2: Walk me through what happens internally when you insert into a HashMap and a hash collision occurs.',
      answer: `The key's hashCode() is computed and "spread" to reduce clustering, then reduced to a
bucket index. On collision, the new entry is appended to that bucket's linked list (or inserted into a
red-black tree if the bucket already has more than 8 entries and the table is large enough, since Java 8) —
bounding worst-case lookup to O(log n) instead of O(n). See [[collections-framework]] for the full
mechanics including resize/rehashing behavior.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
    },
    {
      question: 'Q3: You have a shared counter incremented by multiple threads and the final count is consistently wrong. What\'s happening and how do you fix it?',
      answer: `count++ is not atomic — it\'s a read-modify-write sequence, so two threads can both read
the same value, increment locally, and write back, losing one increment (a classic race condition). Fix:
use AtomicInteger (lock-free, CAS-based atomicity) or synchronize the increment operation. See
[[multithreading-and-concurrency]] for the full mechanics and a production example of this exact class of
bug.`,
      difficulty: 'medium',
      companyTags: ['Amazon', 'Razorpay', 'PhonePe'],
    },
    {
      question: 'Q4: Why does calling a @Transactional method from another method in the same Spring bean not work as expected?',
      answer: `Spring\'s declarative transaction management works via a proxy wrapping the bean — external
callers go through this proxy, which manages the transaction. A same-class method call is a plain Java
method invocation that never passes through the proxy, so @Transactional on the internally-called method is
silently bypassed. See [[spring-boot-core]] for the full explanation and the fix (calling through a separate
bean).`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
    },
    {
      question: 'Q5: A production service is experiencing periodic latency spikes. You suspect GC. How would you confirm this and what would you look for?',
      answer: `Enable/check GC logs correlated with the latency spike timestamps — a Full GC (collecting
Old Generation) causes far longer stop-the-world pauses than a Minor GC (Young Generation only), and would
show up as a pause duration matching the observed latency spike. If confirmed, next steps: check promotion
rate (objects moving Young->Old faster than expected often means request-scoped objects are being retained
too long), and consider whether the collector (e.g. moving to G1GC with a tuned max pause target, or ZGC for
very large heaps) or reducing allocation rate in hot paths would help more. See [[garbage-collection]] and
[[jvm-internals]] for the full diagnostic process.`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Google', 'Microsoft'],
    },
    {
      question: 'Q6 (Open-ended, production scenario): Tell me about a time you optimized a slow Java service in production. Walk me through your diagnostic process and the fix.',
      answer: `A strong answer follows a clear diagnostic narrative: what symptom was observed, what
tooling was used to actually find the bottleneck (not guessed), what the root cause turned out to be, and
what the fix and measured result were. A concrete real example: a sequential per-investor portfolio-update
job was parallelized using a properly-sized thread pool (I/O-bound sizing, since the work was mostly waiting
on DB reads/writes), cutting runtime by 65% — see [[earn-sip-platform]] for the full technical narrative,
including how independence between investor updates made this safe to parallelize. This question is
deliberately open-ended and behavioral-technical hybrid — practice adapting whichever real optimization
story you have to this exact framing.`,
      difficulty: 'hard',
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
    },
  ],

  cheatSheet: `- Run this as a timed, out-loud mock (45-60 min), not a silent read-through.
- Score both correctness AND communication clarity per question.
- Q1-2: fundamentals. Q3-5: concurrency/Spring/JVM depth. Q6: open-ended production scenario — use real project stories.`,

  flashcards: [
    { front: 'What should you do before reading a mock interview\'s model answer?', back: 'Attempt the question out loud yourself, timed, exactly as you would in a real interview.' },
  ],

  quiz: [
    {
      question: 'What is the most effective way to use a mock interview question set like this one?',
      options: ['Read the question and answer together immediately', 'Answer out loud, timed, before checking the model answer', 'Only read the answers to save time', 'Skip the harder questions'],
      correctIndex: 1,
      explanation: 'Practicing articulation under time pressure is as important as knowing the material — reading answers immediately skips that practice.',
    },
  ],

  revisionSummary: `A 6-question Java/Spring mock spanning fundamentals through production scenarios.
Practice out loud and timed for realistic preparation, scoring both correctness and communication.`,

  relatedTopics: ['multithreading-and-concurrency', 'spring-boot-core', 'garbage-collection'],

  externalResources: [
    { title: 'Spring Framework Reference Documentation', url: 'https://docs.spring.io/spring-framework/reference/core.html', source: 'Spring Docs', description: 'The official reference to double-check any Spring internals mentioned during mock questions.' },
  ],
};
