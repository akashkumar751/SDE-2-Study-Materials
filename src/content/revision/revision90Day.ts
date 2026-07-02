import type { Topic } from '@/types/content';

export const revision90Day: Topic = {
  slug: 'revision-90-day',
  title: '90-Day Plan',
  category: 'revision-hub',
  subcategory: 'Revision Hub',
  difficulty: 'intermediate',
  estimatedReadMinutes: 14,
  tags: ['revision', 'study-plan', 'long-term'],
  companies: [],
  frequentlyAsked: true,

  overview: `A 90-day plan is a genuine skill-building program, not just interview cramming — enough time
to build real depth in areas that are currently weak (not just familiar with), develop genuine DSA mastery
through consistent practice, and go through multiple full mock-interview cycles with real improvement
between them. Organized as 3 monthly phases.`,

  theory: `**Month 1 — Deep foundational rebuild**: Don't skim what feels familiar — work through
[[core-java|Core Java]], [[spring-ecosystem|Spring Ecosystem]], [[microservices-distributed|Microservices &
Distributed Systems]], and [[databases|Databases]] with genuine depth, including actually implementing
small examples yourself (not just reading code snippets) for concepts like concurrency primitives, caching
layers, and basic Spring Boot services. This month is about closing REAL gaps, not confirming what you
already know.

**Month 2 — System Design + DSA mastery**: Full [[system-design|System Design]] section including every
"Design: X" case study practiced out loud multiple times, [[lld-machine-coding|LLD & Machine Coding]], and
sustained daily DSA practice across the ENTIRE [[dsa|DSA]] section with enough repetition (varied problems
per pattern, revisited after a few days using spaced repetition) to build genuine speed and pattern
recognition, not just one-time exposure.

**Month 3 — Applied practice, company targeting, and interview simulation**: Deep-dive your own project
pages, target-company-specific [[company-prep|Company Preparation]] research, and a structured cadence of
full mock interviews (see [[mock-interviews|Mock Interviews]]) — ideally with real feedback from a peer or
mentor, not just self-assessment, at least once during this month. Also: [[behavioral-questions]] and
[[resume-review]] refinement based on what you've learned about your own strengths over the previous two
months.

**Weekly rhythm throughout all 3 months**: Daily DSA practice (even 30-45 min) throughout the ENTIRE 90
days, not just Month 2. Weekly self-check/mini-mock on that week's focus material. A brief weekly retro on
what's working and what needs adjustment — a 90-day plan benefits from course-correction along the way,
unlike a 7 or 30-day plan where there's less time to adjust.

**Avoiding burnout over 90 days**: Unlike a 1 or 7-day sprint, a 90-day plan needs a sustainable pace —
build in explicit rest days, and don't treat every single day as maximum-intensity study; consistency over
90 days beats unsustainable intensity that burns out by day 20.`,

  diagram: `flowchart TB
    M1["Month 1: Deep foundational rebuild\\n(Java, Spring, Distributed Systems, DBs)"] --> M2["Month 2: System Design + DSA mastery\\n(spaced repetition, real fluency)"]
    M2 --> M3["Month 3: Applied practice\\n(projects, company targeting, mock cycles with feedback)"]
    Weekly["Weekly rhythm: daily DSA + weekly self-check + retro"] -.spans.-> M1
    Weekly -.-> M2
    Weekly -.-> M3`,

  examples: [],

  productionExample: `Month 2's emphasis on "revisited after a few days using spaced repetition" for DSA
practice directly mirrors this platform's own flashcard feature (built into every topic page) — spaced
repetition is a well-established technique for converting short-term exposure into durable, recallable
knowledge, exactly what's needed for DSA pattern fluency under interview pressure.`,

  commonMistakes: [
    'Treating a 90-day plan as just a longer version of a 7-day cram, without the depth-building/course-correction advantages the extra time actually provides.',
    'Burning out with unsustainable maximum-intensity studying from day 1, rather than pacing for the full 90 days.',
    'Skipping real feedback (from a peer/mentor) on mock interviews, relying only on self-assessment.',
    'Not course-correcting based on weekly retros, repeating the same ineffective study approach for 90 days.',
  ],

  bestPractices: [
    'Use Month 1 to close REAL gaps with genuine depth, not to re-confirm familiar material.',
    'Apply spaced repetition to DSA practice throughout Month 2 and beyond, not one-time exposure.',
    'Get real external feedback on at least one mock interview during Month 3, not just self-assessment.',
    'Build in rest days and pace for sustainability across the full 90 days.',
    'Do weekly retros and course-correct the plan based on what\'s actually working.',
  ],

  tradeoffs: [
    'A 90-day plan (genuine depth-building, requires sustained discipline over months) vs shorter plans (faster, but limited to review/reinforcement rather than closing real gaps) — choose based on how much runway you actually have before target interviews.',
  ],

  interviewQuestions: [],

  cheatSheet: `- Month 1: Deep foundational rebuild (Java, Spring, Distributed Systems, DBs) — close real gaps, don't just skim.
- Month 2: System Design (practiced out loud) + LLD + sustained, spaced-repetition DSA practice across the full section.
- Month 3: Applied practice — your projects, target-company research, mock cycles WITH real feedback, behavioral/resume refinement.
- Throughout: daily DSA, weekly self-check + retro, sustainable pace with rest days.`,

  flashcards: [
    { front: 'What distinguishes a 90-day plan from a 7-day plan structurally?', back: 'Genuine depth-building and gap-closing (not just review), spaced repetition for real DSA fluency, and room for course-correction via weekly retros.' },
    { front: 'Why is pacing important for a 90-day plan specifically?', back: 'Unsustainable maximum-intensity studying from day 1 leads to burnout well before the 90 days are up — consistency over intensity wins long-term.' },
  ],

  quiz: [
    {
      question: 'What is a key structural advantage a 90-day plan has over a 7-day plan?',
      options: ['It requires less total effort', 'Room for genuine gap-closing, spaced repetition, and weekly course-correction', 'It skips DSA entirely', 'It only focuses on one topic'],
      correctIndex: 1,
      explanation: 'The extended timeline allows for real depth-building and iterative improvement that a short cram period cannot provide.',
    },
  ],

  revisionSummary: `A 90-day plan: Month 1 deep foundational rebuild, Month 2 system design + spaced-
repetition DSA mastery, Month 3 applied practice with real feedback. Maintain daily DSA practice, weekly
retros, and a sustainable pace throughout to avoid burnout.`,

  relatedTopics: ['revision-30-day', 'mock-interviews', 'dsa'],

  externalResources: [
    { title: 'NeetCode Roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', description: 'A free, structured roadmap well-suited to pacing a 90-day DSA study plan.' },
  ],
};
