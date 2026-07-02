import type { Topic } from '@/types/content';

export const capAndPacelc: Topic = {
  slug: 'cap-and-pacelc',
  title: 'CAP & PACELC',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 16,
  tags: ['system-design', 'cap-theorem', 'pacelc', 'consistency'],
  companies: ['Amazon', 'Uber', 'Google'],
  frequentlyAsked: true,

  overview: `CAP theorem is one of the most commonly cited — and most commonly misunderstood — pieces of
system design vocabulary. Interviewers use it to check whether you understand it precisely (it's about
behavior DURING a network partition, not a permanent three-way trade-off you choose once) and whether you
know PACELC, which fills in what CAP leaves unaddressed: what happens when there's no partition at all.`,

  theory: `**CAP theorem**: In a distributed system, you can only guarantee two of three properties
simultaneously: Consistency (every read sees the most recent write, or an error), Availability (every
request receives a non-error response, without guarantee it's the most recent data), Partition tolerance
(the system continues operating despite network partitions between nodes). The commonly misunderstood
part: partition tolerance isn't really optional for any real distributed system (networks WILL partition
eventually) — so CAP is really about the choice between C and A specifically DURING a partition, not a
permanent, always-in-effect trade-off.

**CP vs AP during a partition**: A CP system, when partitioned, refuses to serve requests it can't
guarantee are consistent (sacrificing availability to preserve consistency) — appropriate for data where
serving stale/wrong data is worse than an error (e.g. financial balances). An AP system continues serving
requests even during a partition, accepting that some responses may be stale or that writes on different
partition sides might need reconciliation later (sacrificing strict consistency for availability) —
appropriate where availability matters more than perfect consistency (e.g. a social media feed, a shopping
cart).

**PACELC extends CAP to the non-partition case**: "If Partitioned, choose Availability or Consistency;
Else (normal operation, no partition), choose Latency or Consistency." This is the key insight CAP alone
misses: even when there's no partition at all, distributed systems still trade off latency against
consistency (e.g. synchronous replication to guarantee consistency adds latency waiting for
acknowledgment; asynchronous replication reduces latency but risks briefly stale reads). Most systems
spend the vast majority of their time NOT partitioned, so the "else" (latency vs consistency) trade-off is
actually the one you live with day-to-day.

**Examples along the PACELC spectrum**: DynamoDB and Cassandra are PA/EL (available during partitions,
favor low latency over strict consistency normally). MongoDB (in its default configuration) and
traditional RDBMS replication setups tend toward PC/EC (consistency prioritized both during partitions and
normally, at a latency/availability cost). Spanner is a notable exception aiming for strong consistency
globally with tightly synchronized clocks, accepting real latency and infrastructure cost to do so.

**Practical takeaway**: The right choice isn't universal — it depends on what a specific piece of data
actually requires. A single system often makes different CAP/PACELC choices for different data (e.g.
strongly consistent for account balances, eventually consistent for view counts), rather than picking one
posture for the entire system.`,

  diagram: `flowchart TB
    Partition{"Network partition\\noccurring?"}
    Partition -->|Yes| PA_PC["P: choose\\nAvailability (AP) or Consistency (CP)"]
    Partition -->|No| EL_EC["E: choose\\nLatency (EL) or Consistency (EC)"]`,

  examples: [
    {
      title: 'Choosing CP vs AP for different data in the same system',
      language: 'text',
      code: `Account balance updates: CP
  -> During a partition, refuse writes rather than risk
     an inconsistent balance across replicas. Correctness > availability.

Product view counter: AP
  -> During a partition, keep incrementing on whichever
     replica is reachable; reconcile/merge counts later.
     Availability > perfect real-time accuracy for a vanity metric.`,
    },
  ],

  productionExample: `A fintech investment-action system treated investment/transaction writes as
requiring strong consistency (effectively CP behavior for that data — reject/queue rather than risk
processing against stale state), while dashboard aggregate stats (e.g. total assets under management shown
on an internal dashboard) tolerated eventual consistency (AP-style, refreshed periodically) since a few
seconds of staleness there had zero real business impact — the same system deliberately made different
CAP-adjacent trade-offs for different pieces of data rather than a single blanket policy.`,

  commonMistakes: [
    'Treating CAP as "pick any 2 of 3, permanently" instead of understanding it\'s specifically about behavior during a partition.',
    'Assuming partition tolerance is optional/skippable for a real distributed system.',
    'Ignoring PACELC and only discussing CAP, missing the far more common day-to-day latency-vs-consistency trade-off that applies even without a partition.',
    'Applying one CAP/PACELC posture uniformly across an entire system instead of per data type based on its actual requirements.',
  ],

  bestPractices: [
    'Discuss CAP precisely as a partition-time trade-off, and bring up PACELC to address the (more common) non-partition trade-off.',
    'Choose CP for data where incorrectness is worse than unavailability (financial transactions, inventory counts near zero); AP for data where availability/responsiveness matters more than perfect freshness.',
    'Make consistency/availability trade-off decisions per data type within a system, not as one global architectural stance.',
  ],

  tradeoffs: [
    'CP (correctness-first, can become unavailable during a partition) vs AP (always responds, may serve stale data or need conflict reconciliation).',
    'EC (consistent even without a partition, added latency for coordination) vs EL (lower latency, accepts some staleness even in normal operation).',
  ],

  interviewQuestions: [
    {
      question: 'Explain CAP theorem precisely — what is commonly misunderstood about it?',
      answer: `CAP says a distributed system can guarantee at most two of Consistency, Availability, and
Partition tolerance simultaneously. The common misunderstanding is treating this as a permanent, always-in-
effect three-way choice — in reality, partition tolerance isn\'t really optional for a genuine distributed
system (partitions will happen), so CAP is more precisely about what a system does specifically DURING a
network partition: does it sacrifice consistency (keep serving, possibly stale, data — AP) or availability
(refuse to serve requests it can\'t guarantee are consistent — CP)? Outside of an actual partition, CAP
says nothing at all about the system\'s behavior, which is exactly the gap PACELC fills in.`,
      followUps: ['What does PACELC add that CAP doesn\'t address at all?'],
      companyTags: ['Amazon', 'Google', 'Uber'],
      difficulty: 'hard',
    },
    {
      question: 'Why would a single system reasonably make different CAP/PACELC choices for different pieces of data?',
      answer: `Because different data has genuinely different correctness/availability requirements. A
financial balance being briefly unavailable during a partition is far less damaging than it being wrong
(favor CP/EC for that data). A view counter or "likes" count being briefly stale or unavailable is
essentially harmless to the business, and instead benefits from always being fast and responsive (favor
AP/EL for that data). Applying one blanket policy system-wide either over-constrains data that doesn\'t
need it (unnecessary latency/availability cost) or under-protects data that genuinely needs strong
guarantees.`,
      companyTags: ['Amazon', 'Razorpay', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- CAP: during a partition, choose Consistency (CP) or Availability (AP) — partition tolerance isn\'t optional for real distributed systems.
- PACELC: else (no partition), choose Latency (EL) or Consistency (EC) — the trade-off you live with most of the time.
- CP: correctness-critical data (balances, inventory). AP: availability-critical, staleness-tolerant data (counters, feeds).
- Different data within the same system can reasonably make different choices.`,

  flashcards: [
    { front: 'What is commonly misunderstood about CAP theorem?', back: 'It\'s treated as a permanent 3-way trade-off, but it\'s really about behavior specifically during a network partition.' },
    { front: 'What does PACELC add beyond CAP?', back: 'The "else" (non-partition) case: even without a partition, systems trade off latency vs consistency.' },
    { front: 'CP vs AP — when to choose each?', back: 'CP for correctness-critical data (financial balances). AP for availability/responsiveness-critical, staleness-tolerant data (counters, feeds).' },
  ],

  quiz: [
    {
      question: 'CAP theorem is most precisely a statement about system behavior:',
      options: ['At all times, permanently', 'Specifically during a network partition', 'Only during scheduled maintenance', 'Only for single-node systems'],
      correctIndex: 1,
      explanation: 'CAP describes the consistency/availability trade-off a system faces specifically while a network partition is occurring.',
    },
  ],

  revisionSummary: `CAP is about the consistency-vs-availability choice DURING a partition, not a
permanent trade-off. PACELC fills the gap: even without a partition, systems trade latency vs consistency.
Different data within one system can reasonably make different CP/AP and EC/EL choices.`,

  relatedTopics: ['sharding-and-replication', 'caching-strategies'],

  externalResources: [
    {
      title: 'Please Stop Calling Databases CP or AP',
      url: 'https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html',
      source: 'Martin Kleppmann',
      description: "A widely-cited critique from the author of Designing Data-Intensive Applications on CAP's real nuance.",
    },
    {
      title: 'Jepsen: Distributed Systems Safety Research',
      url: 'https://jepsen.io/',
      source: 'Jepsen',
      description: 'Rigorous, real-world testing of how databases actually behave under partitions.',
    },
  ],
};
