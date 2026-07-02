import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { InlineText } from '@/components/content/InlineText';
import { cn } from '@/lib/utils';
import type { InterviewQuestion } from '@/types/content';

const DIFFICULTY_COLOR: Record<string, string> = {
  easy: 'bg-green-500/10 text-green-500 border-green-500/30',
  medium: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30',
  hard: 'bg-red-500/10 text-red-500 border-red-500/30',
};

export function InterviewQA({ questions }: { questions: InterviewQuestion[] }) {
  return (
    <Accordion className="flex flex-col gap-2">
      {questions.map((q, i) => (
        <AccordionItem key={i} value={`q-${i}`} className="rounded-lg border px-4 last:border-b">
          <AccordionTrigger className="text-left hover:no-underline">
            <div className="flex flex-1 flex-col gap-2 pr-4">
              <span className="font-medium">{q.question}</span>
              <div className="flex flex-wrap gap-1.5">
                {q.difficulty && (
                  <Badge variant="outline" className={cn('text-[10px]', DIFFICULTY_COLOR[q.difficulty])}>
                    {q.difficulty}
                  </Badge>
                )}
                {q.companyTags?.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-[10px]">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-4 text-sm">
            <div>
              <p className="mb-1 font-semibold text-muted-foreground">Ideal Answer</p>
              <p className="whitespace-pre-line leading-relaxed">
                <InlineText>{q.answer}</InlineText>
              </p>
            </div>
            {q.followUps && q.followUps.length > 0 && (
              <div>
                <p className="mb-1 font-semibold text-muted-foreground">Follow-up Questions</p>
                <ul className="list-inside list-disc space-y-1">
                  {q.followUps.map((f, idx) => (
                    <li key={idx}>
                      <InlineText>{f}</InlineText>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {q.crossQuestions && q.crossQuestions.length > 0 && (
              <div>
                <p className="mb-1 font-semibold text-muted-foreground">Cross Questions</p>
                <ul className="list-inside list-disc space-y-1">
                  {q.crossQuestions.map((f, idx) => (
                    <li key={idx}>
                      <InlineText>{f}</InlineText>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
