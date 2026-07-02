import type { Topic } from '@/types/content';

export const resumeReview: Topic = {
  slug: 'resume-review',
  title: 'Resume Review',
  category: 'behavioral-hr',
  subcategory: 'Behavioral & HR',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['resume', 'career'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],

  overview: `A resume's job is to get you the interview, then arm the interviewer with the exact talking
points they'll probe in the behavioral/project-deep-dive rounds — every bullet on your resume should be
something you can go three levels deep on if asked, since interviewers frequently pick a bullet at random
and ask "tell me more about that."`,

  theory: `**Quantify impact, not just activity**: "Developed a meeting-booking engine" describes activity;
"developed a meeting-booking engine that reduced double-booking incidents by 80%" describes IMPACT — the
second is dramatically more compelling and gives an interviewer a concrete number to probe ("how did you
measure that 80%? what was the baseline?"). Every bullet should ideally have a number, even an
approximate/directional one, if the underlying achievement supports it.

**Lead with action verbs and outcomes, not responsibilities**: "Responsible for backend development" is
weak (describes a duty, not an achievement); "Designed and developed the RMService, providing portfolio
recommendations" is strong (describes what you actually built and its purpose). Resume bullets should read
like a highlight reel of what you did and achieved, not a job description.

**Every bullet is a potential interview question — be ready to defend it**: If a resume claims "reduced
API response time by 60% via Redis caching," the candidate should be able to explain the caching strategy
in depth, what was cached, the invalidation approach, and how the 60% was measured, without hesitation —
resume claims that can't be defended in detail are a red flag once probed, and interviewers WILL probe.

**Tailoring for the target role**: For an SDE-2 backend role, technical depth (system design, distributed
systems, scale) should be the headline, with leadership/ownership signals woven in — not the reverse. A
resume trying to appeal to too many different role types at once often ends up compelling for none of them.

**Resume structure for an experienced engineer**: A brief professional summary/title line (optional, but
can help — e.g. "Software Development Engineer II | Java Backend | Microservices | Distributed Systems"),
then experience in reverse-chronological order with quantified, achievement-focused bullets, then a
technical skills section organized by category (languages, frameworks, backend concepts, cloud/devops,
etc.) rather than a flat unordered list.

**Common length/formatting guidance**: For 4 years of experience, one page is standard and expected — the
discipline of fitting strong content into one page usually improves clarity anyway, forcing prioritization
of the most impactful, most defensible achievements over exhaustive detail.`,

  diagram: `flowchart LR
    Weak["'Responsible for backend development'"] -.-> Interviewer1["Vague, no probe-worthy content"]
    Strong["'Developed a rule-based RM\\nassignment engine, reducing\\nmanual effort by 45%'"] --> Interviewer2["Specific, invites a deep-dive question"]`,

  examples: [
    {
      title: 'Weak vs strong resume bullet framing (using real ET Money project language)',
      language: 'text',
      code: `WEAK (activity, not impact):
"Worked on the meeting booking system for relationship managers."

STRONG (impact, quantified, specific):
"Developed a configurable meeting-booking engine to handle concurrent
slot management across multiple relationship managers, reducing
double-booking incidents by 80%."

The strong version invites — and is fully prepared to answer — the exact
follow-up an interviewer would ask: "how did you handle the concurrency?"
(see the full technical answer in rm-web-portal's interview questions).`,
    },
  ],

  productionExample: `Every quantified bullet in this platform's own [[rm-web-portal]], [[smallcase-integration]],
[[portfolio-health]], and [[earn-sip-platform]] deep dives is drawn directly from real resume bullets,
specifically because that's the discipline a strong resume requires — each claim (80% fewer double-bookings,
65% faster portfolio updates, 45% less manual effort) needs a fully fleshed-out technical explanation ready
to go the moment an interviewer asks "tell me more about that."`,

  commonMistakes: [
    'Listing responsibilities/duties instead of quantified achievements and impact.',
    'Including a resume claim you can\'t defend in technical depth if probed.',
    'Using a flat, unorganized list for technical skills instead of categorizing them.',
    'Padding a resume beyond one page for a 4-year-experience level, diluting focus on the strongest bullets.',
    'Using the exact same resume for every role type instead of emphasizing the most relevant achievements for the specific target role.',
  ],

  bestPractices: [
    'Quantify every bullet where the underlying achievement genuinely supports a number.',
    'Lead with strong action verbs and outcomes, not job-description-style responsibility statements.',
    'Be fully prepared to go three levels deep on every single resume bullet — treat each one as a guaranteed potential interview question.',
    'Organize technical skills by category, not as a flat list.',
    'Keep it to one page for ~4 years of experience, prioritizing the most impactful, most defensible achievements.',
  ],

  tradeoffs: [
    'A tightly-focused, one-page resume (forces prioritization of strongest achievements) vs a longer, more exhaustive resume (captures more detail, but dilutes focus and rarely gets fully read anyway).',
  ],

  interviewQuestions: [
    {
      question: 'Review this resume bullet: "Worked on backend systems for investment features." What\'s wrong with it, and how would you improve it?',
      answer: `This bullet describes an activity/responsibility, not an achievement — it gives an
interviewer nothing concrete to probe and doesn't differentiate the candidate from anyone else who also
"worked on backend systems." A stronger version would name the specific system, what was built, and the
measurable impact — e.g. "Integrated 10+ third-party APIs (Dashboard, CreateInvestor, AddMoney,
WithdrawMoney) across Java microservices, improving investment processing efficiency by 45%." This version
is specific enough to invite a natural, prepared-for follow-up question, and demonstrates real ownership and
measurable impact rather than mere involvement.`,
      followUps: ['How would you quantify impact for a project where you genuinely don\'t have precise metrics available?'],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Quantify impact, not activity: every bullet should ideally have a number.
- Lead with action verbs and outcomes, not "responsible for" duty statements.
- Be ready to defend every single bullet in technical depth — interviewers WILL probe.
- Organize skills by category. Keep to one page for ~4 years of experience.
- Tailor emphasis to the target role (technical depth for SDE-2 backend roles).`,

  flashcards: [
    { front: 'What\'s the difference between an "activity" bullet and an "impact" bullet?', back: 'Activity describes what you did ("worked on X"); impact describes the measurable outcome ("reduced X by Y%").' },
    { front: 'Why must every resume bullet be defensible in depth?', back: 'Interviewers frequently pick a bullet at random and probe it three levels deep — an indefensible claim is a red flag.' },
  ],

  quiz: [
    {
      question: 'Which resume bullet is stronger for an SDE-2 backend role?',
      options: [
        '"Responsible for backend development of investment features"',
        '"Developed a rule-based RM assignment engine, reducing manual effort by 45%"',
        'Both are equally strong',
        'Neither includes enough detail',
      ],
      correctIndex: 1,
      explanation: 'The second bullet quantifies impact and describes a specific, defensible achievement rather than a vague responsibility.',
    },
  ],

  revisionSummary: `Quantify impact on every bullet where possible. Lead with achievements, not
responsibilities. Be ready to defend every claim in technical depth — interviewers will probe. Keep to one
page and organize skills by category.`,

  relatedTopics: ['behavioral-questions', 'hr-round', 'rm-web-portal'],

  externalResources: [
    { title: 'Resume Writing 101', url: 'https://www.indeed.com/career-advice/resumes-cover-letters/resume-writing-101', source: 'Indeed Career Advice', description: 'A solid general reference for resume structure and formatting fundamentals.' },
  ],
};
