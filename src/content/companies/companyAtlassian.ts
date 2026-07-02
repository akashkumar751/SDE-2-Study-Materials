import type { Topic } from '@/types/content';

export const companyAtlassian: Topic = {
  slug: 'company-atlassian',
  title: 'Atlassian',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'intermediate',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'atlassian'],
  companies: ['Atlassian'],

  overview: `Atlassian's process is explicitly built around its stated company values (Open Company No
Bullshit, Build with Heart and Balance, Don't #@!% the Customer, Play as a Team, Be the Change You Seek) —
similar in spirit to Amazon's LP-driven process but with Atlassian's own specific value set, plus a strong
emphasis on collaborative, practical coding rather than pure algorithmic difficulty.`,

  theory: `**Process shape**: Recruiter screen, technical phone screen (often collaborative
pair-programming style rather than a pure whiteboard-style problem), onsite/virtual loop with coding,
system design, and a values-based behavioral round explicitly mapped to Atlassian's stated values.

**Coding round style**: Atlassian is known for favoring practical, sometimes take-home or collaborative
live-coding formats over pure algorithmic puzzle-solving — clean code, testing discipline, and the ability
to discuss design choices in a realistic (not toy) problem context matter as much as raw algorithmic
difficulty.

**Values-based behavioral prep**: Prepare STAR stories (see [[behavioral-questions]]) explicitly mapped to
Atlassian's stated values — "Play as a Team" maps well to collaboration/cross-functional stories, "Don't
#@!% the Customer" maps to customer-impact-aware decision-making, "Open Company No Bullshit" maps to
transparent communication/feedback stories.

**Prep strategy**: Practice writing clean, well-tested, realistic code (not just algorithmically clever
code) and prepare values-mapped behavioral stories specifically, in addition to standard system design
prep.`,

  diagram: `flowchart LR
    Screen["Recruiter Screen"] --> Phone["Technical Phone Screen\\n(often collaborative style)"]
    Phone --> Onsite["Onsite: Coding + System Design + Values-Based Behavioral"]`,

  examples: [],

  productionExample: `A story about building internal CRM tooling to reduce an operations team's
dependency on engineering (see [[earn-sip-platform]]'s internal tooling deep dive) maps well to "Play as a
Team" and demonstrates customer/user-impact awareness even for an internal-facing tool — exactly the kind
of values-aligned framing Atlassian's behavioral round looks for.`,

  commonMistakes: [
    'Preparing only for algorithmic difficulty and neglecting clean code/testing discipline, which Atlassian weighs comparatively more.',
    'Not mapping behavioral stories explicitly to Atlassian\'s specific stated values.',
    'Treating a collaborative pair-programming-style round as purely a solo problem-solving exercise instead of engaging the interviewer as a collaborator.',
  ],

  bestPractices: [
    'Practice writing clean, well-tested, realistic code, not just algorithmically clever solutions.',
    'Prepare STAR stories explicitly mapped to Atlassian\'s stated company values.',
    'Engage collaboratively during pair-programming-style rounds, treating the interviewer as a teammate.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'How should you tailor behavioral prep specifically for Atlassian\'s values-based interview style?',
      answer: `Prepare STAR stories explicitly mapped to Atlassian\'s specific stated values rather than
generic behavioral prep — "Play as a Team" for cross-functional collaboration stories, "Don\'t #@!% the
Customer" for stories showing customer/user-impact-aware decision-making even in technical trade-offs,
"Open Company No Bullshit" for stories about transparent communication or giving/receiving direct feedback.
Having 1-2 strong stories per value, similar to Amazon LP prep but tailored to Atlassian\'s specific
language and framing, is the most efficient way to prepare for this round.`,
      companyTags: ['Atlassian'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Values-driven process (similar structure to Amazon LPs, but Atlassian's specific values).
- Coding rounds favor clean, well-tested, realistic code over pure algorithmic difficulty — sometimes collaborative/pair-programming style.
- Prepare STAR stories explicitly mapped to Atlassian's stated values.`,

  flashcards: [
    { front: 'What is Atlassian\'s behavioral round structured around?', back: 'Their explicitly stated company values (e.g. "Play as a Team," "Don\'t #@!% the Customer") — similar in spirit to Amazon\'s LP-driven approach.' },
  ],

  quiz: [
    {
      question: 'What does Atlassian\'s coding round style tend to emphasize relative to some peer companies?',
      options: ['Pure algorithmic difficulty above all else', 'Clean, well-tested, realistic code, sometimes in a collaborative format', 'No coding rounds at all', 'Only take-home assignments'],
      correctIndex: 1,
      explanation: 'Atlassian favors practical, clean, well-tested code and collaborative problem-solving over pure algorithmic puzzle difficulty.',
    },
  ],

  revisionSummary: `Atlassian's process is values-driven (similar structure to Amazon LPs, different
specific values) with coding rounds favoring clean, realistic, well-tested code over pure algorithmic
difficulty. Map behavioral stories explicitly to their stated values.`,

  relatedTopics: ['behavioral-questions', 'testing-strategy'],

  externalResources: [
    { title: 'Atlassian-Tagged Problems', url: 'https://leetcode.com/company/atlassian/', source: 'LeetCode', description: "Curated practice set of Atlassian's most frequently asked coding questions." },
  ],
};
