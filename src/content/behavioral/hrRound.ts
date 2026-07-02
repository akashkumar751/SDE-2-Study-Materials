import type { Topic } from '@/types/content';

export const hrRound: Topic = {
  slug: 'hr-round',
  title: 'HR Round',
  category: 'behavioral-hr',
  subcategory: 'Behavioral & HR',
  difficulty: 'beginner',
  estimatedReadMinutes: 14,
  tags: ['hr', 'interview'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],

  overview: `The HR round is often underestimated by engineers as "just formalities," but it's evaluating
real signal — motivation, culture fit, and whether your expectations (comp, timeline, role level) are
aligned with reality — mistakes here can derail an otherwise strong technical performance.`,

  theory: `**Why are you looking to leave / why this company**: Answer honestly but constructively — frame
around growth, scope, or specific interest in the company/role rather than purely negative reasons about
your current employer ("my manager is bad," "I hate my company") even if true; negativity about a current/
past employer is a genuine red flag for HR interviewers regardless of how justified it might be.

**Salary expectations**: Research market rate for the role/level/location beforehand (see
[[salary-negotiation]]) rather than answering vaguely or with a number you haven't thought through — giving
a well-reasoned range signals preparation, not just guessing.

**Notice period and joining timeline**: Be accurate and upfront about your actual notice period — this
affects real hiring decisions (a role with an urgent start need may deprioritize a longer notice period
candidate), so vague or inaccurate answers just cause friction later in the process.

**"Where do you see yourself in X years"**: A reasonable answer connects to realistic growth within the
type of role/company you're interviewing for (more technical depth, more scope/ownership, potentially
leading a team) rather than an unrelated or overly specific answer — this question tests whether your
trajectory roughly aligns with what the company can realistically offer.

**Questions to ask them**: Always have genuine questions prepared — about team structure, on-call
expectations, engineering culture, what success looks like in the role at 6/12 months. Asking no questions
(or only comp-related questions) at this stage can read as low genuine interest in the role itself.

**Red flags companies actually watch for**: Badmouthing a previous employer, vague or evasive answers about
notice period/comp expectations, and inconsistency between what you said in earlier technical rounds vs the
HR round (e.g. claiming very different seniority/scope of ownership) are the practical things HR interviewers
are trained to notice.`,

  diagram: `flowchart LR
    Motivation["Why this role/company?"] --> Fit["Culture & expectation fit"]
    Comp["Salary expectations"] --> Fit
    Timeline["Notice period"] --> Fit
    Fit --> Decision["HR round outcome"]`,

  examples: [
    {
      title: 'Reframing "why are you leaving" constructively',
      language: 'text',
      code: `Weak (negative framing):
"My current company doesn't value engineers and my manager
doesn't give me any interesting work."

Stronger (constructive framing):
"I've grown a lot in my current role — I've owned [specific project]
end-to-end and driven [specific measurable impact]. I'm looking for
a role with [specific thing you want more of — broader scope, a
different tech stack, more system design ownership] which is what
drew me to this role specifically because [genuine, specific reason]."`,
    },
  ],

  productionExample: `Framing a "why are you leaving" answer around genuine growth achieved (e.g. owning
the RM Web Portal's concurrency redesign end-to-end, see [[rm-web-portal]]) and what you're seeking next
(broader system design scope, a different domain) is both more truthful to a strong candidate's actual
trajectory and reads far better than any negative framing about a current employer.`,

  commonMistakes: [
    'Badmouthing a current or past employer/manager, even if the criticism is fair.',
    'Giving a vague or unresearched answer to salary expectations.',
    'Being inaccurate or evasive about notice period, causing friction later in the process.',
    'Not preparing any genuine questions to ask, signaling low real interest in the role.',
    'Giving inconsistent answers about scope/seniority compared to what was discussed in technical rounds.',
  ],

  bestPractices: [
    'Frame "why are you leaving" constructively around growth/interest, not employer negativity.',
    'Research market comp for the role/level/location before the HR round, and give a well-reasoned range.',
    'Be accurate and upfront about notice period.',
    'Prepare genuine, specific questions about the team, role, and expectations.',
    'Keep your story about scope/seniority consistent across all rounds, HR included.',
  ],

  tradeoffs: [
    'Being fully transparent about compensation expectations early (sets clear expectations, avoids late-stage mismatch) vs staying vague (keeps more negotiation flexibility, but risks wasted process time on both sides if expectations are actually misaligned).',
  ],

  interviewQuestions: [
    {
      question: 'Why are you looking to leave your current company?',
      answer: `Frame this constructively rather than negatively, even if there are real frustrations with
your current situation. Acknowledge genuine growth/ownership you've achieved (concrete, specific — e.g. "I
led the redesign of X, which delivered Y measurable impact"), then pivot to what you're specifically seeking
next that draws you to THIS role — broader scope, a different technical challenge, a domain you're
genuinely interested in. Avoid criticizing your current manager, team, or company directly, even if
justified — HR interviewers consistently flag this as a concern regardless of how reasonable the criticism
actually is.`,
      followUps: ['What specifically drew you to apply to this company?'],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Frame "why leaving" around growth/interest, never employer negativity.
- Research market comp before answering salary expectation questions.
- Be accurate about notice period — it affects real hiring decisions.
- Always have genuine questions prepared for them.
- Keep scope/seniority claims consistent across all interview rounds.`,

  flashcards: [
    { front: 'What is the biggest red flag to avoid in an HR round?', back: 'Badmouthing a current or past employer/manager, even if justified.' },
    { front: 'How should you approach the "why are you leaving" question?', back: 'Frame constructively around growth achieved and what you\'re seeking next, not negativity about your current situation.' },
  ],

  quiz: [
    {
      question: 'What is generally considered the biggest red flag in an HR round?',
      options: ['Asking about salary', 'Badmouthing a current/past employer or manager', 'Having questions prepared', 'Discussing notice period'],
      correctIndex: 1,
      explanation: 'Negativity about a current/past employer is consistently flagged as a concern by HR interviewers, regardless of how justified it might be.',
    },
  ],

  revisionSummary: `Frame "why leaving" constructively, research comp before discussing salary
expectations, be accurate about notice period, and always have genuine questions prepared. Avoid any
negativity about current/past employers.`,

  relatedTopics: ['behavioral-questions', 'salary-negotiation', 'resume-review'],

  externalResources: [
    { title: 'Pramp — Free Peer Mock Interviews', url: 'https://www.pramp.com/', source: 'Pramp', description: 'Practice HR-round-style behavioral questions live with a peer before the real thing.' },
  ],
};
