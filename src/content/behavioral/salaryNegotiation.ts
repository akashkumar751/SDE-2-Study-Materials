import type { Topic } from '@/types/content';

export const salaryNegotiation: Topic = {
  slug: 'salary-negotiation',
  title: 'Salary Negotiation',
  category: 'behavioral-hr',
  subcategory: 'Behavioral & HR',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['salary-negotiation', 'compensation'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],

  overview: `Salary negotiation is a skill most engineers under-invest in relative to its actual financial
impact — a successful negotiation often takes one conversation and can meaningfully change total
compensation, yet many candidates accept a first offer without any counter at all.`,

  theory: `**Research before negotiating**: Know the market range for the specific role/level/location/
company tier BEFORE any comp conversation happens — negotiating without this is negotiating blind, and
companies expect candidates to have done this homework.

**Let them anchor first when possible**: Whoever states a number first tends to anchor the negotiation
range — if asked for your expectation early, a researched range (not a single number) keeps flexibility;
deferring ("I'd like to understand the role better before discussing specifics, but I'm targeting market
rate for an SDE-2 with my experience") is a reasonable way to delay stating a number if you'd prefer the
company to anchor first.

**Leverage from competing offers**: A genuine competing offer is the single strongest negotiation lever —
it's concrete, verifiable, and gives the company a real reason to move (they risk losing you to a specific
alternative, not an abstract "I could get more elsewhere"). Bluffing about a competing offer that doesn't
exist is both risky (can be discovered) and generally not necessary if your research-based ask is
reasonable.

**Negotiate the full package, not just base**: Total compensation includes base, bonus, equity/ESOPs
(common at Indian product companies and startups), and sometimes joining bonus — understand the full
structure before comparing offers or negotiating, since a lower base with strong equity upside can
sometimes outperform a higher base with none, depending on your risk tolerance and the company's stage.

**Getting the offer in writing before making a decision**: Verbal numbers during a negotiation
conversation aren't final — always wait for and review the actual written offer letter before accepting or
resigning from a current role, since verbal and written terms can occasionally differ.

**Negotiating gracefully**: A reasonable, well-justified counter-offer ("based on my research and the
scope discussed, I was hoping for X — is there flexibility there?") is standard professional practice and
essentially never damages a genuine offer. Being aggressive, issuing ultimatums, or negotiating in bad faith
(using an offer purely as leverage with your current employer with no real intent to join) can genuinely
damage the relationship.`,

  diagram: `flowchart LR
    Research["Research market range\\n(role/level/location)"] --> Anchor["Let them anchor\\nwhere possible"]
    Anchor --> Counter["Counter with reasoned range\\n+ any genuine competing offers"]
    Counter --> Written["Get final offer in writing\\nbefore deciding"]`,

  examples: [
    {
      title: 'A reasonable, well-justified counter-offer',
      language: 'text',
      code: `"Thank you for the offer — I'm genuinely excited about the role and team.
Based on my research for SDE-2 backend roles at companies of this size in
this market, and given my experience owning [specific project impact,
e.g. a production system processing significant scale], I was hoping we
could get closer to [specific researched number/range]. Is there
flexibility on the base or total compensation structure?"

This is specific (references real research and your actual experience),
polite, and gives a concrete ask rather than a vague "can you do better."`,
    },
  ],

  productionExample: `A candidate with concrete, quantified project impact (e.g. "reduced double-booking
incidents by 80% and improved API latency by 60% on a system processing ₹10Cr+," directly drawn from real
resume achievements like those in [[rm-web-portal]]) has a much stronger negotiating position than one with
vague claims — specific, quantified impact gives a recruiter/hiring manager concrete justification to push
for a higher offer internally on the candidate's behalf.`,

  commonMistakes: [
    'Accepting the first offer without any counter at all, when a reasonable counter is standard and low-risk.',
    'Negotiating without researching market rate first, essentially guessing.',
    'Focusing only on base salary and ignoring the full package (bonus, equity, joining bonus).',
    'Making a decision based on verbal numbers before seeing the actual written offer letter.',
    'Bluffing about a non-existent competing offer, risking credibility if discovered.',
  ],

  bestPractices: [
    'Research market rate for your specific role/level/location before any comp conversation.',
    'Let the company anchor first where possible; provide a researched range, not a single guessed number, when asked.',
    'Use genuine competing offers as leverage when you have them — they\'re the strongest negotiation lever.',
    'Evaluate and negotiate the full compensation package, not just base salary.',
    'Always get the final offer in writing before making any decision.',
  ],

  tradeoffs: [
    'Aggressive negotiation (potentially higher outcome, some relationship/goodwill risk if overdone) vs accepting quickly (preserves goodwill and speed, but leaves value on the table in most cases since a reasonable counter rarely backfires).',
  ],

  interviewQuestions: [
    {
      question: 'How would you approach negotiating an offer that came in below your expectations?',
      answer: `First, confirm the full picture — is this base only, or does it include bonus/equity, and
how does the TOTAL package compare to my researched market range, not just the headline base number.
Assuming it\'s genuinely below a well-researched range, I\'d respond with a specific, well-justified counter
— referencing my research and concrete achievements/impact from my current role, rather than a vague "can
you do better." If I have a genuine competing offer, I\'d mention it as concrete leverage. I\'d keep the tone
collaborative and express genuine interest in the role throughout, since a reasonable, well-justified counter
essentially never damages a real offer, but an aggressive or ultimatum-driven approach can.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Research market rate before any comp conversation.
- Let them anchor first where possible; provide a range, not a single guessed number.
- Genuine competing offers are the strongest leverage.
- Negotiate the FULL package (base + bonus + equity), not just base.
- Always get the final offer in writing before deciding.`,

  flashcards: [
    { front: 'What is the single strongest negotiation lever?', back: 'A genuine, verifiable competing offer.' },
    { front: 'Why should you research market rate before negotiating?', back: 'Negotiating without it means negotiating blind — companies expect candidates to have done this homework.' },
    { front: 'What should you do before finalizing a decision on an offer?', back: 'Get the final terms in writing — verbal numbers during negotiation aren\'t final.' },
  ],

  quiz: [
    {
      question: 'What is generally the strongest form of leverage in a salary negotiation?',
      options: ['A confident tone', 'A genuine competing offer', 'Asking for more than expected as a starting anchor', 'Threatening to decline'],
      correctIndex: 1,
      explanation: 'A concrete, verifiable competing offer gives the company a specific, real reason to improve their offer.',
    },
  ],

  revisionSummary: `Research market rate first, let the company anchor when possible, use genuine
competing offers as leverage, negotiate the full package (not just base), and always get the final offer
in writing before deciding.`,

  relatedTopics: ['hr-round', 'resume-review'],

  externalResources: [
    { title: 'Levels.fyi — Compensation Data', url: 'https://www.levels.fyi/', source: 'Levels.fyi', description: 'Real, crowdsourced compensation data by company and level — essential ammunition for negotiation.' },
  ],
};
