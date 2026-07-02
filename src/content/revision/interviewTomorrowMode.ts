import type { Topic } from '@/types/content';

export const interviewTomorrowMode: Topic = {
  slug: 'interview-tomorrow-mode',
  title: 'Interview Tomorrow Mode',
  category: 'revision-hub',
  subcategory: 'Revision Hub',
  difficulty: 'beginner',
  estimatedReadMinutes: 6,
  tags: ['revision', 'emergency-prep'],
  companies: [],
  frequentlyAsked: true,

  overview: `If your interview is tomorrow and you're reading this tonight, the goal has completely
changed: it's no longer about learning anything new — it's about maximizing confidence and recall speed
with what you already know. This is triage mode. Skip anything that isn't on this list.`,

  theory: `**The only 4 things worth doing tonight, in priority order**:

1. **(30 min) Re-read your own project deep-dive pages** — [[rm-web-portal]] and whichever others are
   relevant. These questions are near-certain to come up and are entirely within your control. Say your
   answers to 2-3 likely questions out loud once, just to hear yourself say them.

2. **(20 min) Skim [[cheat-sheets]]** — the condensed, cross-topic reference. Don't open individual topic
   pages tonight; the cheat sheet hub is specifically built for this exact moment.

3. **(15 min) Silently review your 5-6 core behavioral stories** — just the one-line summary of each
   (Situation + your key Action), not full rehearsal. You know these stories; you just need them at the
   front of your mind.

4. **(10 min) Prepare 2-3 questions to ask the interviewer** — having these ready removes one small source
   of on-the-spot pressure tomorrow.

**Explicitly do NOT do tonight**: Start a new DSA pattern. Try to "finish" any section you haven't gotten
to. Cram system design case studies you haven't practiced before. Stay up late reviewing — a well-rested,
clear-headed candidate outperforms a sleep-deprived one who crammed 2 extra hours, virtually every time.

**Morning-of routine**: A final 15-minute skim of [[cheat-sheets]] over breakfast is fine and often
genuinely calming. After that, stop studying entirely — trust the preparation you've already done.`,

  diagram: `flowchart TB
    Tonight["Tonight (75 min total)"] --> Step1["30 min: Your own project stories"]
    Step1 --> Step2["20 min: Skim cheat-sheets hub"]
    Step2 --> Step3["15 min: Behavioral stories (silent review)"]
    Step3 --> Step4["10 min: Questions to ask them"]
    Step4 --> Sleep["THEN: Sleep. Do not cram further."]`,

  examples: [],

  productionExample: `This mode exists precisely because interview performance is a function of both
knowledge AND state (confidence, alertness, calm) — the marginal value of one more hour of new material the
night before is close to zero, while the cost to your state from being sleep-deprived and anxious is real
and measurable in how you perform the next day.`,

  commonMistakes: [
    'Trying to cram new material the night before instead of reviewing what you already know.',
    'Staying up late "just to be safe," trading sleep for marginal (or negative) preparation value.',
    'Opening every topic page for a full re-read instead of using the condensed cheat sheet.',
    'Not preparing questions to ask the interviewer, adding unnecessary on-the-spot pressure tomorrow.',
  ],

  bestPractices: [
    'Follow the 4-step, ~75-minute priority list — nothing more.',
    'Use the condensed cheat sheet hub, not individual topic deep-dives, tonight.',
    'Prioritize sleep over any additional cramming.',
    'Do a light final skim the morning of, then stop and trust your preparation.',
  ],

  tradeoffs: [],

  interviewQuestions: [],

  cheatSheet: `- 30 min: your own project stories (highest ROI, near-certain to be asked).
- 20 min: skim the cheat-sheets hub (condensed, cross-topic).
- 15 min: silent review of your 5-6 behavioral story summaries.
- 10 min: prepare 2-3 questions to ask them.
- THEN SLEEP. Do not cram further. A calm, rested mind outperforms extra last-minute study.`,

  flashcards: [
    { front: 'What is the single most important activity the night before an interview?', back: 'Re-reading your own project stories and rehearsing likely questions out loud — highest ROI, fully within your control.' },
    { front: 'Should you stay up late cramming the night before an interview?', back: 'No — the marginal value of more study is near zero, while sleep deprivation has a real, measurable performance cost.' },
  ],

  quiz: [
    {
      question: 'What should you prioritize the night before an interview if you have limited time?',
      options: ['Starting a new DSA pattern', 'Your own project stories and a condensed cheat-sheet review, then sleep', 'Reading every topic page in full', 'Staying up as late as possible to review more'],
      correctIndex: 1,
      explanation: 'At this point, reviewing known material (especially your own project stories) and prioritizing rest outperforms attempting new learning.',
    },
  ],

  revisionSummary: `The night before an interview: review your own project stories (highest ROI), skim
the condensed cheat sheet, silently review behavioral story summaries, prepare questions to ask — then
sleep. Don't cram new material.`,

  relatedTopics: ['revision-1-day', 'cheat-sheets', 'rm-web-portal'],

  externalResources: [
    { title: 'Situation, Task, Action, Result (STAR)', url: 'https://en.wikipedia.org/wiki/Situation,_task,_action,_result', source: 'Wikipedia', description: 'A 2-minute refresh of the STAR structure, appropriate for last-minute review.' },
  ],
};
