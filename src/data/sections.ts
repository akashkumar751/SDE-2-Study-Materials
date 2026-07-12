import type { NavSection } from '@/types/content';

// Full information architecture for the platform. Availability (whether a topic has
// real content vs renders as a "coming soon" placeholder) is derived dynamically from
// the topic/project registries (see isTopicAvailable in this file) rather than hardcoded
// here, since content is authored incrementally.
export const SECTIONS: NavSection[] = [
  {
    slug: 'core-java',
    label: 'Core Java',
    icon: 'Coffee',
    topics: [
      { slug: 'java-fundamentals', title: 'Java Fundamentals' },
      { slug: 'java-21-features', title: 'Java 21 Features' },
      { slug: 'jvm-internals', title: 'JVM Internals' },
      { slug: 'garbage-collection', title: 'Garbage Collection' },
      { slug: 'collections-framework', title: 'Collections Framework' },
      { slug: 'streams-and-lambdas', title: 'Streams & Lambdas' },
      { slug: 'generics', title: 'Generics' },
      { slug: 'multithreading-and-concurrency', title: 'Multithreading & Concurrency' },
    ],
  },
  {
    slug: 'spring-ecosystem',
    label: 'Spring Ecosystem',
    icon: 'Leaf',
    topics: [
      { slug: 'spring-boot-core', title: 'Spring Boot Core' },
      { slug: 'spring-security', title: 'Spring Security' },
      { slug: 'jwt-and-oauth', title: 'JWT & OAuth' },
      { slug: 'rest-api-design', title: 'REST API Design' },
    ],
  },
  {
    slug: 'microservices-distributed',
    label: 'Microservices & Distributed Systems',
    icon: 'Network',
    topics: [
      { slug: 'microservices-fundamentals', title: 'Microservices Fundamentals' },
      { slug: 'kafka-deep-dive', title: 'Kafka Deep Dive' },
      { slug: 'redis-caching', title: 'Redis Caching' },
      { slug: 'event-driven-architecture', title: 'Event-Driven Architecture' },
    ],
  },
  {
    slug: 'databases',
    label: 'Databases',
    icon: 'Database',
    topics: [
      { slug: 'sql-fundamentals', title: 'SQL Fundamentals' },
      { slug: 'mysql-deep-dive', title: 'MySQL Deep Dive' },
      { slug: 'query-optimization', title: 'Query Optimization' },
      { slug: 'elasticsearch', title: 'Elasticsearch' },
    ],
  },
  {
    slug: 'devops-cloud',
    label: 'DevOps & Cloud',
    icon: 'Cloud',
    topics: [
      { slug: 'docker', title: 'Docker' },
      { slug: 'kubernetes', title: 'Kubernetes' },
      { slug: 'aws-essentials', title: 'AWS Essentials' },
      { slug: 'linux', title: 'Linux' },
      { slug: 'git-and-github', title: 'Git & GitHub' },
      { slug: 'ci-cd', title: 'CI/CD' },
    ],
  },
  {
    slug: 'design-patterns-oop',
    label: 'Design Patterns & OOP',
    icon: 'Shapes',
    topics: [
      { slug: 'oop-principles', title: 'OOP Principles' },
      { slug: 'creational-patterns', title: 'Creational Patterns' },
      { slug: 'structural-patterns', title: 'Structural Patterns' },
      { slug: 'behavioral-patterns', title: 'Behavioral Patterns' },
    ],
  },
  {
    slug: 'system-design',
    label: 'System Design',
    icon: 'Boxes',
    topics: [
      { slug: 'capacity-estimation', title: 'Capacity Estimation' },
      { slug: 'caching-strategies', title: 'Caching Strategies' },
      { slug: 'sharding-and-replication', title: 'Sharding & Replication' },
      { slug: 'cap-and-pacelc', title: 'CAP & PACELC' },
      { slug: 'message-queues', title: 'Message Queues' },
      { slug: 'rate-limiter', title: 'Rate Limiter Design' },
      { slug: 'design-tinyurl', title: 'Design: TinyURL' },
      { slug: 'design-whatsapp', title: 'Design: WhatsApp' },
      { slug: 'design-bookmyshow', title: 'Design: BookMyShow' },
      { slug: 'design-notification-service', title: 'Design: Notification Service' },
      { slug: 'design-instagram', title: 'Design: Instagram (Photo Sharing)' },
      { slug: 'design-video-streaming', title: 'Design: YouTube (Video Streaming)' },
      { slug: 'design-twitter-feed', title: 'Design: Twitter (News Feed & Timeline)' },
      { slug: 'design-distributed-cache', title: 'Design: Distributed Cache' },
      { slug: 'design-search-autocomplete', title: 'Design: Search Autocomplete / Typeahead' },
      { slug: 'design-web-crawler', title: 'Design: Web Crawler' },
      { slug: 'design-uber', title: 'Design: Uber (Ride-Hailing)' },
    ],
  },
  {
    slug: 'lld-machine-coding',
    label: 'LLD & Machine Coding',
    icon: 'Code2',
    topics: [
      { slug: 'design-parking-lot', title: 'Design: Parking Lot' },
      { slug: 'design-splitwise', title: 'Design: Splitwise' },
      { slug: 'design-rate-limiter-lld', title: 'Design: Rate Limiter (LLD)' },
      { slug: 'design-lru-cache', title: 'Design: LRU Cache' },
      { slug: 'design-elevator-system', title: 'Design: Elevator System' },
      { slug: 'design-vending-machine', title: 'Design: Vending Machine' },
      { slug: 'design-chess-game', title: 'Design: Chess Game' },
      { slug: 'design-tic-tac-toe', title: 'Design: Tic-Tac-Toe' },
      { slug: 'design-library-management', title: 'Design: Library Management System' },
    ],
  },
  {
    slug: 'dsa',
    label: 'DSA',
    icon: 'Binary',
    topics: [
      { slug: 'arrays-and-strings', title: 'Arrays & Strings' },
      { slug: 'hashmap-patterns', title: 'HashMap Patterns' },
      { slug: 'two-pointer-sliding-window', title: 'Two Pointer & Sliding Window' },
      { slug: 'stacks-queues-deque', title: 'Stacks, Queues & Deque' },
      { slug: 'heaps-priority-queue', title: 'Heaps & Priority Queue' },
      { slug: 'binary-search', title: 'Binary Search' },
      { slug: 'trees-and-bst', title: 'Trees & BST' },
      { slug: 'tries', title: 'Tries' },
      { slug: 'graphs-dfs-bfs', title: 'Graphs: DFS/BFS' },
      { slug: 'topological-sort', title: 'Topological Sort' },
      { slug: 'shortest-path', title: 'Shortest Path Algorithms' },
      { slug: 'union-find', title: 'Union Find' },
      { slug: 'segment-fenwick-tree', title: 'Segment Tree & Fenwick Tree' },
      { slug: 'greedy', title: 'Greedy' },
      { slug: 'backtracking', title: 'Backtracking' },
      { slug: 'dynamic-programming', title: 'Dynamic Programming' },
      { slug: 'bit-manipulation', title: 'Bit Manipulation' },
      { slug: 'intervals', title: 'Intervals' },
      { slug: 'math-and-geometry', title: 'Math & Geometry' },
    ],
  },
  {
    slug: 'production-engineering',
    label: 'Production Engineering',
    icon: 'Activity',
    topics: [
      { slug: 'production-debugging', title: 'Production Debugging' },
      { slug: 'performance-optimization', title: 'Performance Optimization' },
      { slug: 'scalability', title: 'Scalability' },
      { slug: 'security', title: 'Security' },
      { slug: 'observability-monitoring', title: 'Observability & Monitoring' },
      { slug: 'logging', title: 'Logging' },
      { slug: 'testing-strategy', title: 'Testing (JUnit/Mockito)' },
    ],
  },
  {
    slug: 'ai-for-backend',
    label: 'AI for Backend Engineers',
    icon: 'Sparkles',
    topics: [
      { slug: 'llm-fundamentals', title: 'LLM Fundamentals' },
      { slug: 'embeddings-vector-db', title: 'Embeddings & Vector DBs' },
      { slug: 'rag', title: 'RAG' },
      { slug: 'mcp', title: 'MCP (Model Context Protocol)' },
      { slug: 'ai-agents', title: 'AI Agents' },
      { slug: 'prompt-engineering', title: 'Prompt Engineering' },
      { slug: 'industry-trends-2026', title: 'Industry Trends 2026' },
    ],
  },
  {
    slug: 'projects',
    label: 'Project Deep Dives',
    icon: 'FolderGit2',
    topics: [
      { slug: 'rm-web-portal', title: 'RM Web Portal' },
      { slug: 'smallcase-integration', title: 'Smallcase Integration' },
      { slug: 'portfolio-health', title: 'Portfolio Health Analytics' },
      { slug: 'earn-sip-platform', title: 'Earn — SIP Platform' },
    ],
  },
  {
    slug: 'behavioral-hr',
    label: 'Behavioral & HR',
    icon: 'Users',
    topics: [
      { slug: 'behavioral-questions', title: 'Behavioral Questions' },
      { slug: 'hr-round', title: 'HR Round' },
      { slug: 'salary-negotiation', title: 'Salary Negotiation' },
      { slug: 'resume-review', title: 'Resume Review' },
    ],
  },
  {
    slug: 'company-prep',
    label: 'Company Preparation',
    icon: 'Building2',
    topics: [
      { slug: 'company-google', title: 'Google' },
      { slug: 'company-amazon', title: 'Amazon' },
      { slug: 'company-microsoft', title: 'Microsoft' },
      { slug: 'company-uber', title: 'Uber' },
      { slug: 'company-atlassian', title: 'Atlassian' },
      { slug: 'company-flipkart', title: 'Flipkart' },
      { slug: 'company-phonepe', title: 'PhonePe' },
      { slug: 'company-razorpay', title: 'Razorpay' },
      { slug: 'company-cred', title: 'CRED' },
    ],
  },
  {
    slug: 'mock-interviews',
    label: 'Mock Interviews',
    icon: 'Mic',
    topics: [
      { slug: 'mock-java-spring', title: 'Java & Spring Mock' },
      { slug: 'mock-system-design', title: 'System Design Mock' },
      { slug: 'mock-dsa', title: 'DSA Mock' },
      { slug: 'mock-behavioral', title: 'Behavioral Mock' },
      { slug: 'mock-resume-based', title: 'Resume-Based Mock' },
    ],
  },
  {
    slug: 'revision-hub',
    label: 'Revision Hub',
    icon: 'RotateCcw',
    topics: [
      { slug: 'revision-1-day', title: '1-Day Revision Plan' },
      { slug: 'revision-7-day', title: '7-Day Revision Plan' },
      { slug: 'revision-30-day', title: '30-Day Revision Plan' },
      { slug: 'revision-90-day', title: '90-Day Plan' },
      { slug: 'interview-tomorrow-mode', title: 'Interview Tomorrow Mode' },
      { slug: 'cheat-sheets', title: 'Cheat Sheets' },
    ],
  },
];

export function findNavTopic(slug: string): { section: NavSection; title: string } | undefined {
  for (const section of SECTIONS) {
    const topic = section.topics.find((t) => t.slug === slug);
    if (topic) return { section, title: topic.title };
  }
  return undefined;
}

export function findSection(slug: string): NavSection | undefined {
  return SECTIONS.find((section) => section.slug === slug);
}
