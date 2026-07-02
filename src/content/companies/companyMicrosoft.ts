import type { Topic } from '@/types/content';

export const companyMicrosoft: Topic = {
  slug: 'company-microsoft',
  title: 'Microsoft',
  category: 'company-prep',
  subcategory: 'Company Preparation',
  difficulty: 'intermediate',
  estimatedReadMinutes: 14,
  tags: ['company-prep', 'microsoft'],
  companies: ['Microsoft'],

  overview: `Microsoft's process is generally considered more balanced/candidate-friendly than Google's or
Amazon's — solid DSA fundamentals plus genuine collaboration/communication signals matter, with less of
the extreme optimality pressure of Google or the LP-saturation of Amazon.`,

  theory: `**Process shape**: Recruiter screen, 1 technical phone screen, then an onsite/virtual loop of
4-5 rounds mixing coding, system design (for SDE-2 equivalent), and a dedicated "As Appropriate" (AA)
round assessing collaboration and culture fit. Microsoft is also known for the "As Appropriate" interviewer
having some discretion to probe whatever seems most relevant for that specific candidate.

**Coding round expectations**: Solid, correct, reasonably efficient solutions with clear communication —
Microsoft interviewers commonly value your ability to discuss trade-offs and explain your reasoning as much
as reaching the optimal solution immediately.

**System design and collaboration emphasis**: Microsoft's culture (post-Nadella "growth mindset" shift)
puts real weight on collaborative problem-solving signals — how you respond to hints/pushback during a
system design discussion, and whether you build on interviewer feedback constructively, are explicitly
watched for.

**Prep strategy**: Standard DSA + system design prep (this platform's core sections) transfers directly;
additionally prepare stories emphasizing collaboration, learning from feedback, and growth-mindset framing
(discussing a mistake or gap in knowledge and how you grew from it) specifically, since these map well to
Microsoft's cultural emphasis.`,

  diagram: `flowchart LR
    Screen["Recruiter Screen"] --> Phone["Technical Phone Screen"]
    Phone --> Onsite["Onsite Loop (4-5 rounds)\\nCoding + System Design + 'As Appropriate' round"]`,

  examples: [],

  productionExample: `Framing a project story around what you learned or how a design evolved based on
feedback (rather than presenting it as a flawless execution from the start) tends to land well specifically
at Microsoft, given the cultural emphasis on growth mindset and collaborative iteration.`,

  commonMistakes: [
    'Treating the "As Appropriate" round as low-stakes when it genuinely contributes real signal to the hiring decision.',
    'Presenting all project stories as flawless executions instead of honestly including what was learned or iterated on.',
    'Not engaging constructively with interviewer hints/pushback during system design, appearing rigid instead of collaborative.',
  ],

  bestPractices: [
    'Communicate reasoning and trade-offs clearly during coding rounds, not just arriving at a correct answer.',
    'Prepare stories with genuine growth-mindset framing — what you learned, how you iterated based on feedback.',
    'Engage constructively with interviewer hints during system design rather than defending an initial approach rigidly.',
  ],

  tradeoffs: [],

  interviewQuestions: [
    {
      question: 'What does Microsoft\'s interview process emphasize that distinguishes it somewhat from Google\'s or Amazon\'s?',
      answer: `A more balanced emphasis on collaboration and communication signals alongside solid (not
necessarily maximally optimal) technical solutions — Microsoft\'s culture places real weight on how a
candidate responds to interviewer hints/feedback during a problem (collaborative, growth-mindset framing)
rather than purely on reaching the most optimal solution unaided. The dedicated "As Appropriate" round
specifically assesses collaboration/culture fit as its own distinct signal, alongside the standard coding
and system design rounds.`,
      companyTags: ['Microsoft'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Process: recruiter screen -> phone screen -> onsite (4-5 rounds: coding, system design, "As Appropriate").
- Emphasis on communication/collaboration alongside solid technical solutions.
- Growth-mindset framing (learning, iterating on feedback) resonates with Microsoft's culture.
- Engage constructively with interviewer hints during system design rather than defending rigidly.`,

  flashcards: [
    { front: 'What is Microsoft\'s "As Appropriate" round?', back: 'A dedicated round assessing collaboration and culture fit, with some interviewer discretion on what to probe.' },
  ],

  quiz: [
    {
      question: 'What cultural emphasis does Microsoft\'s interview process place particular weight on?',
      options: ['Pure algorithmic optimality above all else', 'Collaboration and growth-mindset framing alongside solid technical solutions', 'Leadership Principles', 'System design exclusively'],
      correctIndex: 1,
      explanation: 'Microsoft\'s culture emphasizes collaborative problem-solving and growth mindset alongside solid technical performance.',
    },
  ],

  revisionSummary: `Microsoft balances solid technical performance with genuine collaboration/growth-
mindset signals. Communicate reasoning clearly, engage constructively with feedback, and don't neglect the
"As Appropriate" round.`,

  relatedTopics: ['behavioral-questions', 'design-whatsapp'],

  externalResources: [
    { title: 'Microsoft-Tagged Problems', url: 'https://leetcode.com/company/microsoft/', source: 'LeetCode', description: "Curated practice set of Microsoft's most frequently asked coding questions." },
  ],
};
