import type { Topic } from '@/types/content';

export const companyFlipkart: Topic = {
  slug: 'company-flipkart',
  title: 'Flipkart',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'advanced',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'flipkart'],
  companies: ['Flipkart'],

  overview: `Flipkart's SDE-2 process balances strong DSA fundamentals with real depth in distributed
systems and scale — given India's largest e-commerce platform's own scale challenges (flash sales, peak
traffic events like Big Billion Days), system design questions frequently probe genuine high-throughput,
high-availability scenarios.`,

  theory: `**Process shape**: Online assessment (DSA), technical phone screen, onsite/virtual loop of
4-5 rounds: 2 DSA/coding rounds, 1-2 system design rounds, and a hiring manager/behavioral round.

**System design emphasis**: Expect e-commerce-flavored system design questions — inventory management
under high concurrency (see [[design-bookmyshow]]'s seat-booking concurrency pattern, directly analogous to
"prevent overselling inventory during a flash sale"), search/catalog design (see [[elasticsearch]]), and
order-processing sagas (see [[microservices-fundamentals]]).

**DSA expectations**: Standard medium-to-hard difficulty, similar bar to other top Indian product companies
— strong fundamentals across all major patterns expected.

**Prep strategy**: Given the e-commerce domain, practice framing system design answers around concrete
scale scenarios (flash sale traffic spikes, inventory consistency under concurrency) rather than generic
system design templates — this domain-specific framing signals genuine understanding of Flipkart's actual
engineering challenges.`,

  diagram: `flowchart LR
    OA["Online Assessment (DSA)"] --> Phone["Technical Phone Screen"]
    Phone --> Onsite["Onsite: 2 DSA + 1-2 System Design (e-commerce scale) + Behavioral"]`,

  examples: [],

  productionExample: `The same "Redis TTL hold + DB unique constraint" concurrency pattern used for
[[design-bookmyshow]]'s seat booking applies directly to preventing inventory overselling during a flash
sale — a strong, concrete talking point for Flipkart-specific system design rounds.`,

  commonMistakes: [
    'Giving generic system design answers without framing them around Flipkart\'s actual e-commerce scale challenges (flash sales, inventory concurrency).',
    'Underestimating the DSA bar, which is comparable to other top-tier product companies.',
  ],

  bestPractices: [
    'Frame system design answers around concrete e-commerce scale scenarios (flash sales, inventory concurrency, catalog search).',
    'Practice the seat-booking/inventory-concurrency pattern (Redis hold + DB constraint) as a directly reusable talking point.',
    'Maintain standard strong DSA fundamentals across all major patterns.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'How would you design inventory management to prevent overselling during a flash sale?',
      answer: `This is structurally the same concurrency problem as preventing double-booking a seat: use
a fast distributed lock/hold (Redis, short TTL) for immediate UX feedback when a user adds an item to cart
during high contention, backed by a database-level constraint (e.g. a check against available quantity
within the same transaction as the order write) as the actual correctness guarantee — never relying on the
lock alone. For extreme flash-sale traffic spikes, I\'d also consider a virtual waiting room / queueing
layer in front of the checkout flow to smooth the traffic spike rather than letting it hit the
inventory-decrement path directly at full force.`,
      companyTags: ['Flipkart'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- System design: e-commerce-flavored — inventory concurrency (flash sales), catalog search, order sagas.
- DSA bar: standard medium-to-hard, comparable to other top product companies.
- Reuse the seat-booking concurrency pattern (Redis hold + DB constraint) for inventory-overselling questions.`,

  flashcards: [
    { front: 'What system design theme should you prepare specifically for Flipkart?', back: 'E-commerce scale challenges — inventory concurrency during flash sales, catalog search, order-processing sagas.' },
  ],

  quiz: [
    {
      question: 'What concurrency pattern directly applies to preventing inventory overselling during a Flipkart flash sale, analogous to seat booking?',
      options: ['A single global lock for the entire catalog', 'A fast Redis hold + DB-level constraint as the real guarantee', 'No locking needed at this scale', 'Client-side validation only'],
      correctIndex: 1,
      explanation: 'The same layered lock+constraint pattern used for seat booking applies directly to preventing inventory oversell under high concurrency.',
    },
  ],

  revisionSummary: `Flipkart's process combines standard strong DSA with e-commerce-flavored system
design (inventory concurrency, flash sales, catalog search). Frame answers around concrete scale scenarios,
not generic templates.`,

  relatedTopics: ['design-bookmyshow', 'microservices-fundamentals', 'elasticsearch'],

  externalResources: [
    { title: 'Flipkart-Tagged Problems', url: 'https://leetcode.com/company/flipkart/', source: 'LeetCode', description: "Curated practice set of Flipkart's most frequently asked coding questions." },
  ],
};
