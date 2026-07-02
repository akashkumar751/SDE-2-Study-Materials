import type { Topic } from '@/types/content';

export const garbageCollection: Topic = {
  slug: 'garbage-collection',
  title: 'Garbage Collection',
  category: 'core-java',
  subcategory: 'Core Java',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['java', 'gc', 'g1gc', 'memory', 'performance'],
  companies: ['Amazon', 'Google', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Garbage collection is what lets Java engineers not think about memory management most of the
time — but "most of the time" is exactly why GC becomes a black box that causes mysterious production
issues (latency spikes, throughput dips) when it finally matters. Interviewers use GC questions to separate
people who've only read about it from people who've tuned a real production JVM.`,

  theory: `**Generational hypothesis**: Most objects die young. The heap is split into Young Generation
(where new objects are allocated, in Eden) and Old Generation (long-lived objects that survived several
young-gen collections get "promoted" here). This lets the collector focus cheap, frequent collections on
the young generation (where most garbage is) and only do expensive full-heap collections rarely.

**Minor GC vs Major/Full GC**: Minor GC collects only Young Gen — fast, frequent, usually sub-millisecond
to low-millisecond pauses. Major/Full GC collects Old Gen (and often the whole heap) — much more expensive,
can cause multi-second "stop-the-world" pauses in older collectors, which is the direct cause of the
dreaded "GC pause" latency spikes users notice.

**Common collectors**:
- **Serial GC** — single-threaded, simplest, fine for small heaps/single-core environments.
- **Parallel GC** — multi-threaded, throughput-focused (good for batch jobs where pause time matters less than total throughput).
- **G1GC** (default since Java 9) — divides the heap into regions, collects the regions with the most garbage first ("garbage first"), balances throughput and pause time; a solid general-purpose default.
- **ZGC / Shenandoah** — designed for very large heaps with sub-millisecond pause target, using concurrent (mostly non-stop-the-world) collection phases — the right choice when consistent low latency matters more than raw throughput.

**Stop-the-world pauses**: Most GC algorithms need to pause all application threads for at least part of a
collection (to safely move/reclaim objects). The goal of modern collectors (G1, ZGC, Shenandoah) is
minimizing this pause, not eliminating GC work itself.

**Reference types**: Strong (normal, prevents collection), Soft (collected only under memory pressure —
good for memory-sensitive caches), Weak (collected as soon as no strong refs exist — used in WeakHashMap,
avoiding memory leaks from listener-style references), Phantom (used for post-finalization cleanup
scheduling, rarely used directly).`,

  diagram: `flowchart LR
    subgraph Young["Young Generation"]
        Eden["Eden\\n(new allocations)"]
        S0["Survivor 0"]
        S1["Survivor 1"]
    end
    Old["Old Generation\\n(promoted long-lived objects)"]

    Eden -->|Minor GC: survivors copied| S0
    S0 -->|next Minor GC| S1
    S1 -->|survived multiple GCs| Old`,

  examples: [
    {
      title: 'Choosing and tuning a collector',
      language: 'bash',
      code: `# G1GC (default) with a target max pause time
java -XX:+UseG1GC -XX:MaxGCPauseMillis=200 -jar app.jar

# ZGC for very large heaps needing sub-millisecond pauses
java -XX:+UseZGC -Xmx32g -jar app.jar

# Log GC events with timestamps and pause durations for analysis
java -Xlog:gc*:file=gc.log:time,uptime,level,tags -jar app.jar`,
    },
    {
      title: 'Soft references for a memory-sensitive cache',
      language: 'java',
      code: `Map<String, SoftReference<byte[]>> imageCache = new ConcurrentHashMap<>();

byte[] getImage(String key) {
    SoftReference<byte[]> ref = imageCache.get(key);
    byte[] cached = (ref != null) ? ref.get() : null;
    if (cached != null) return cached;

    byte[] fresh = loadImageFromDisk(key);
    imageCache.put(key, new SoftReference<>(fresh));
    return fresh;
}
// The JVM is free to clear these entries under memory pressure before throwing OutOfMemoryError,
// making SoftReference a decent fit for opportunistic, non-critical caches.`,
    },
  ],

  productionExample: `A service on the default collector was experiencing 2-3 second full-GC pauses under
peak load, timing out downstream health checks. Switching to G1GC with a tuned \`MaxGCPauseMillis\` target,
combined with reducing allocation rate in the hottest request path (avoiding unnecessary object creation per
request), cut both pause frequency and duration significantly. The key lesson: collector choice matters, but
reducing allocation pressure in hot paths is often the highest-leverage fix, since it directly reduces how
much garbage the collector has to deal with in the first place.`,

  commonMistakes: [
    'Tuning GC flags before profiling actual allocation behavior and pause patterns.',
    'Treating all GC pauses as equally bad — a batch job may not care about pause time at all, only total throughput.',
    'Using SoftReference/WeakReference as a substitute for proper cache eviction policy rather than understanding they\'re collected unpredictably.',
    'Ignoring allocation rate — reducing garbage generated in hot paths is often more impactful than any collector tuning.',
  ],

  bestPractices: [
    'Start with G1GC (the sane modern default) and only move to ZGC/Shenandoah if profiling shows pause time is the actual bottleneck for large heaps.',
    'Monitor GC pause time and frequency as a first-class production metric, not just after an incident.',
    'Reduce allocation rate in hot paths (object pooling for very hot paths, avoiding unnecessary boxing/wrapping) before reaching for collector-level tuning.',
    'Size the young generation based on allocation rate and object lifetime patterns, not defaults blindly.',
  ],

  tradeoffs: [
    'G1GC (balanced, good default) vs ZGC/Shenandoah (better worst-case pause times, some throughput/CPU overhead trade-off for the concurrent work).',
    'Larger heap (fewer GCs, but each takes longer when it happens) vs smaller heap (more frequent, shorter GCs).',
  ],

  debugging: `Read GC logs to correlate pause events with latency spikes seen in application metrics.
Track promotion rate (objects moving Young → Old) as an early warning sign of memory pressure before a
full GC crisis. Use JFR (Java Flight Recorder) for low-overhead allocation profiling in production to find
which code paths generate the most garbage.`,

  optimization: `Reduce per-request object allocation (reuse buffers, avoid unnecessary intermediate
collections, avoid autoboxing in loops). Size Eden appropriately for your allocation rate. Consider
collector choice based on your actual latency vs throughput priority, not by default assumption.`,

  interviewQuestions: [
    {
      question: 'Explain the difference between a minor GC and a full GC, and why full GCs are more dangerous in production.',
      answer: `Minor GC only collects the Young Generation, where most objects are short-lived — it's
fast and frequent (often sub-millisecond to low-millisecond). Full/Major GC collects the Old Generation
(and typically the whole heap), which holds long-lived objects; because it has to examine and potentially
compact a much larger portion of the heap, it causes much longer stop-the-world pauses — multi-second in
some cases on older collectors — which directly shows up as latency spikes or failed health checks in
production services.`,
      followUps: [
        'How does G1GC try to reduce the impact of collecting the Old Generation compared to older collectors?',
        'What production symptom would make you suspect a GC pause problem vs a genuine application slowdown?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
    {
      question: 'When would you choose ZGC over G1GC?',
      answer: `When consistent, very low pause times matter more than raw throughput — especially with
large heaps (tens of GB+) where G1's pauses, while better than older collectors, can still be
noticeable. ZGC does most of its work concurrently with the application threads, targeting sub-millisecond
pauses regardless of heap size, at the cost of some additional CPU/throughput overhead for that concurrent
work. For a latency-sensitive service with a large heap, that trade is usually worth it; for a
throughput-focused batch job, it typically isn't necessary.`,
      companyTags: ['Amazon', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Minor GC: Young Gen only, fast/frequent. Full GC: Old Gen (+ often whole heap), slow, dangerous for latency.
- G1GC: modern default, region-based, balances throughput/pause time.
- ZGC/Shenandoah: sub-millisecond pause target for large heaps, some throughput cost.
- Reference types: Strong (never collected while reachable), Soft (collected under memory pressure — cache-friendly), Weak (collected ASAP once unreachable strongly).
- Reduce allocation rate in hot paths before reaching for collector tuning.`,

  flashcards: [
    { front: 'What is the generational hypothesis?', back: 'Most objects die young — so splitting the heap into Young/Old generations lets cheap frequent GCs handle most garbage.' },
    { front: 'Minor GC vs Full GC?', back: 'Minor GC collects only Young Gen (fast, frequent); Full GC collects Old Gen/whole heap (slow, causes latency spikes).' },
    { front: 'When would you pick ZGC over G1GC?', back: 'When you need sub-millisecond pause times on a large heap and can accept some throughput/CPU overhead.' },
  ],

  quiz: [
    {
      question: 'What is the primary trade-off when choosing ZGC over G1GC?',
      options: [
        'ZGC uses less memory overall',
        'ZGC offers much lower pause times at the cost of some throughput/CPU overhead',
        'ZGC is single-threaded and simpler',
        'There is no trade-off, ZGC is strictly better',
      ],
      correctIndex: 1,
      explanation: 'ZGC does most collection work concurrently to achieve very low pause times, which costs some additional CPU/throughput overhead compared to G1GC.',
    },
  ],

  revisionSummary: `Young Gen (Eden+Survivors) handles frequent cheap Minor GCs; Old Gen handles rare
expensive Full GCs. G1GC is the balanced default; ZGC/Shenandoah trade throughput for very low pause times
on large heaps. Reducing allocation rate in hot paths is often more impactful than collector tuning.`,

  relatedTopics: ['jvm-internals', 'performance-optimization', 'multithreading-and-concurrency'],

  externalResources: [
    {
      title: 'HotSpot Virtual Machine Garbage Collection Tuning Guide',
      url: 'https://docs.oracle.com/en/java/javase/21/gctuning/',
      source: 'Oracle',
      description: 'The official, in-depth guide to every collector (G1, ZGC, Parallel) and their tuning flags.',
    },
  ],
};
