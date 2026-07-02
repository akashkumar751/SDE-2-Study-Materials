import type { Topic } from '@/types/content';

export const companyUber: Topic = {
  slug: 'company-uber',
  title: 'Uber',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'uber'],
  companies: ['Uber'],

  overview: `Uber's interviews lean heavily into real-world distributed-systems system design (given the
company's actual domain — real-time location, matching, dispatch at massive scale) and practical DSA rather
than obscure algorithmic puzzles, reflecting the genuine engineering challenges of their product.`,

  theory: `**Process shape**: Recruiter screen, technical phone screen (DSA), onsite/virtual loop typically
including 2 coding rounds, 1-2 system design rounds (given more weight than at many peer companies), and a
behavioral/culture round.

**System design emphasis**: Given Uber's domain, system design questions often center on real-time,
location-aware, high-throughput problems (ride matching, ETA calculation, surge pricing, real-time
tracking) — practicing designs like [[design-whatsapp]] (persistent connections, real-time delivery) and
general scalability/sharding concepts (see [[sharding-and-replication]], [[scalability]]) transfers directly.

**DSA expectations**: Practical, moderate difficulty, with emphasis on clean implementation and correctness
under edge cases (Uber\'s production systems deal with genuinely messy real-world data — GPS noise, network
partitions) more than obscure algorithmic tricks.

**Prep strategy**: Prioritize system design practice with a real-time/location-aware bent, and be ready
to discuss trade-offs specific to distributed, high-throughput systems (consistency vs latency, given
Uber's need for both real-time responsiveness and eventual consistency in many flows) — see
[[cap-and-pacelc]].`,

  diagram: `flowchart LR
    Screen["Recruiter Screen"] --> Phone["Phone Screen (DSA)"]
    Phone --> Onsite["Onsite: 2 Coding + 1-2 System Design\\n(real-time/location emphasis) + Behavioral"]`,

  examples: [],

  productionExample: `Practicing the connection-registry pattern from [[design-whatsapp]] (routing to the
right server instance holding a live connection) directly transfers to Uber-style system design questions
about real-time driver location tracking or ride matching, which share the same "stateful, real-time,
horizontally-scaled" architectural shape.`,

  commonMistakes: [
    'Under-preparing system design relative to DSA, when Uber gives it comparatively more weight than many peer companies.',
    'Practicing only "textbook" system design problems without adapting to real-time/location-aware variants.',
    'Not being ready to discuss consistency/latency trade-offs specific to high-throughput, real-time systems.',
  ],

  bestPractices: [
    'Prioritize system design prep with a real-time, location-aware, high-throughput bent.',
    'Practice discussing consistency vs latency trade-offs (CAP/PACELC) in the context of real-time systems specifically.',
    'Expect DSA problems to emphasize clean, correct implementation under messy/edge-case real-world data.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'How would you prepare differently for Uber\'s system design round compared to a more generic system design interview?',
      answer: `I\'d specifically practice real-time, location-aware, high-throughput system designs —
ride matching, live location tracking, ETA estimation — since these map directly to Uber\'s actual product
domain and are the kind of problems their interviewers are most likely to draw from or riff on. This means
being comfortable with patterns like persistent-connection routing (the connection-registry pattern from
chat system design), geospatial indexing considerations, and explicitly discussing consistency-vs-latency
trade-offs (CAP/PACELC) for real-time flows, rather than only practicing more generic CRUD-style system
design problems.`,
      companyTags: ['Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- System design given comparatively more weight — practice real-time/location-aware system design specifically.
- DSA: practical, moderate difficulty, emphasis on correctness under messy real-world edge cases.
- Practice consistency vs latency trade-off discussions (CAP/PACELC) for real-time systems.`,

  flashcards: [
    { front: 'What system design theme is Uber\'s interview process known for emphasizing?', back: 'Real-time, location-aware, high-throughput system design (ride matching, live tracking, ETA), reflecting their actual product domain.' },
  ],

  quiz: [
    {
      question: 'What type of system design problems should you prioritize practicing for Uber interviews specifically?',
      options: ['E-commerce checkout flows', 'Real-time, location-aware, high-throughput systems', 'Static content delivery', 'Batch data processing pipelines'],
      correctIndex: 1,
      explanation: 'Uber\'s interviews reflect their actual product domain, which centers on real-time location and matching systems.',
    },
  ],

  revisionSummary: `Uber emphasizes real-time, location-aware, high-throughput system design given
their product domain. Practice consistency/latency trade-off discussions. DSA is practical, focused on
correctness under real-world messiness.`,

  relatedTopics: ['design-whatsapp', 'cap-and-pacelc', 'scalability'],

  externalResources: [
    { title: 'Uber-Tagged Problems', url: 'https://leetcode.com/company/uber/', source: 'LeetCode', description: "Curated practice set of Uber's most frequently asked coding questions." },
  ],
};
