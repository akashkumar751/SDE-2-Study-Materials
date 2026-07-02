import type { Topic } from '@/types/content';

export const scalability: Topic = {
  slug: 'scalability',
  title: 'Scalability',
  category: 'production-engineering',
  subcategory: 'Production Engineering',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['scalability', 'horizontal-scaling', 'statelessness'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Scalability is about a system's ability to handle growth — in traffic, data, or both —
without a proportional increase in cost, latency, or operational effort. This topic focuses on the
architectural properties (statelessness, horizontal scaling) that make scaling straightforward vs the
patterns that quietly prevent it.`,

  theory: `**Vertical vs horizontal scaling**: Vertical (bigger machine — more CPU/RAM) is simple but has
a hard ceiling (there's a biggest machine you can buy) and a single point of failure. Horizontal (more
machines) has no practical ceiling and improves fault tolerance (losing one of many instances is less
impactful), but requires the application to actually support running many instances correctly — which is
where statelessness matters.

**Statelessness as the enabler of horizontal scaling**: A stateless service instance holds no
request-specific state between requests (session data, in-memory caches of user-specific state) — any
instance can handle any request, letting a load balancer distribute traffic freely and letting you add/
remove instances without coordination. Stateful services (holding session data in-process, for example)
require sticky sessions or external state (Redis-backed sessions), adding complexity.

**Horizontal scaling requires externalizing state**: Session data goes in a shared store (Redis), file
uploads go to object storage (S3) not local disk, and database connections/caches are managed per-instance
but the actual state of record lives externally — this is what actually makes "just add more instances" a
correct scaling strategy instead of one that silently loses/duplicates data.

**Scaling the database layer**: Application instances are usually easy to scale horizontally (stateless);
the database is often the harder bottleneck, requiring [[caching-strategies]] (reduce load), read replicas,
and eventually [[sharding-and-replication]] once a single primary can't keep up.

**Auto-scaling**: Automatically adjusting instance count based on real-time load (CPU, request rate, queue
depth) rather than a fixed capacity sized for peak (wasteful) or average (insufficient) load — see
[[kubernetes]]'s HPA for the concrete mechanism.

**Graceful degradation under load**: A well-designed scalable system degrades gracefully under
extreme load (shedding low-priority work, returning cached/stale data, rate-limiting) rather than falling
over completely — better to serve 80% of users well than 0% of users at all during a traffic spike beyond
provisioned capacity.`,

  diagram: `flowchart TB
    LB["Load Balancer"] --> I1["Stateless Instance 1"]
    LB --> I2["Stateless Instance 2"]
    LB --> I3["Stateless Instance 3\\n(newly auto-scaled)"]
    I1 --> Redis["Shared Session Store (Redis)"]
    I2 --> Redis
    I3 --> Redis
    I1 --> DB[("Database\\n(often the harder bottleneck)")]`,

  examples: [
    {
      title: 'Stateful (hard to scale) vs stateless (easy to scale) service design',
      language: 'java',
      code: `// STATEFUL: session data held in-process — breaks if load-balanced across instances
// without sticky sessions, and lost entirely if this instance restarts.
@Component
class StatefulSessionService {
    private final Map<String, UserSession> sessions = new ConcurrentHashMap<>(); // in-memory, per-instance
}

// STATELESS: session data externalized to Redis — any instance can serve any request.
@Component
class StatelessSessionService {
    private final RedisTemplate<String, UserSession> redisTemplate;

    UserSession getSession(String sessionId) {
        return redisTemplate.opsForValue().get("session:" + sessionId); // shared across all instances
    }
}`,
    },
  ],

  productionExample: `An investment-action API needed to scale horizontally to handle growing RM usage —
this was straightforward specifically because the service was designed stateless from the start (no
in-process session/user state), with all persistent state in MySQL and shared caching in Redis; adding
instances behind the load balancer required no application changes, only infrastructure configuration.`,

  commonMistakes: [
    'Storing session or request-specific state in-process, preventing horizontal scaling without sticky sessions.',
    'Writing uploaded files to local instance disk instead of shared object storage, losing data on instance replacement.',
    'Assuming the application layer is the bottleneck when the database often is the actual scaling constraint.',
    'Sizing fixed capacity for either peak (wasteful) or average (insufficient) load instead of using auto-scaling.',
    'Not planning for graceful degradation, so the system fails completely rather than partially under extreme load.',
  ],

  bestPractices: [
    'Design services stateless by default — externalize session/shared state to Redis, files to object storage.',
    'Scale the application layer horizontally first (usually straightforward if stateless); address the database layer with caching/replicas/sharding as it becomes the bottleneck.',
    'Use auto-scaling based on real-time load metrics instead of statically-sized fixed capacity.',
    'Design for graceful degradation (shed low-priority work, serve stale/cached data) rather than complete failure under extreme load.',
  ],

  tradeoffs: [
    'Horizontal scaling (no practical ceiling, better fault tolerance, requires stateless design) vs vertical scaling (simpler, but a hard ceiling and single point of failure).',
    'Auto-scaling (cost-efficient, handles variable load) vs fixed capacity (simpler, predictable, but wasteful or insufficient depending on sizing).',
  ],

  interviewQuestions: [
    {
      question: 'Why is statelessness so important for horizontal scaling, and what does "externalizing state" actually mean in practice?',
      answer: `Horizontal scaling means adding more instances of a service to handle more load, with a
load balancer distributing requests across them. For this to work correctly, ANY instance must be able to
handle ANY request — which breaks if an instance holds request-specific state in its own process memory
(like a user\'s session data), since a subsequent request from that same user could land on a DIFFERENT
instance that has no knowledge of that state. "Externalizing state" means moving that state out of the
application process into a shared store all instances can access — session data into Redis, uploaded files
into object storage (S3) instead of local disk, so the application layer itself becomes stateless and
trivially horizontally scalable, with the actual state of record living in shared, purpose-built stores.`,
      followUps: ['If the database itself becomes the bottleneck even after the app layer scales horizontally, what are your options?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Vertical scaling: simpler, hard ceiling, single point of failure. Horizontal: no practical ceiling, needs statelessness.
- Statelessness: externalize session data (Redis), files (S3) — any instance can serve any request.
- Database is often the harder scaling bottleneck than the (usually stateless, easy-to-scale) app layer.
- Auto-scale based on real-time load, not fixed capacity. Design for graceful degradation under extreme load.`,

  flashcards: [
    { front: 'Why does statelessness matter for horizontal scaling?', back: 'It lets any instance handle any request — required for a load balancer to freely distribute traffic across many instances.' },
    { front: 'What is typically the harder scaling bottleneck: app layer or database?', back: 'The database — the app layer is usually straightforward to scale horizontally if designed stateless.' },
    { front: 'What is graceful degradation?', back: 'A system shedding low-priority work or serving stale data under extreme load, rather than failing completely.' },
  ],

  quiz: [
    {
      question: 'Why can\'t a stateful service (holding session data in-process) be freely load-balanced across multiple instances without extra measures?',
      options: [
        'It can be, with no issues',
        'A subsequent request might land on a different instance with no knowledge of that session state',
        'Load balancers don\'t support stateful services at all',
        'Stateful services are always faster, so this doesn\'t matter',
      ],
      correctIndex: 1,
      explanation: 'Without externalizing session state, a different instance handling a later request wouldn\'t have access to the in-process state from the first request.',
    },
  ],

  revisionSummary: `Horizontal scaling requires statelessness — externalize session data and files to
shared stores. The database is usually the harder scaling bottleneck than the app layer. Use auto-scaling
based on real load, and design for graceful degradation under extreme demand.`,

  relatedTopics: ['sharding-and-replication', 'caching-strategies', 'kubernetes', 'capacity-estimation'],

  externalResources: [
    { title: 'AWS Well-Architected Framework', url: 'https://aws.amazon.com/architecture/well-architected/', source: 'AWS', description: 'Official guidance on designing scalable, resilient cloud systems.' },
  ],
};
