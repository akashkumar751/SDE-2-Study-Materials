import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { QuizQuestion } from '@/types/content';

export function QuizBlock({
  questions,
  onComplete,
}: {
  questions: QuizQuestion[];
  onComplete?: (correct: number, total: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  function selectAnswer(qIndex: number, optIndex: number) {
    if (submitted) return;
    setAnswers((a) => ({ ...a, [qIndex]: optIndex }));
  }

  function handleSubmit() {
    setSubmitted(true);
    const correct = questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
      0,
    );
    onComplete?.(correct, questions.length);
  }

  const correctCount = questions.reduce(
    (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      {questions.map((q, qIndex) => (
        <div key={qIndex} className="rounded-lg border p-4">
          <p className="mb-3 font-medium">
            {qIndex + 1}. {q.question}
          </p>
          <div className="flex flex-col gap-2">
            {q.options.map((option, optIndex) => {
              const isSelected = answers[qIndex] === optIndex;
              const isCorrect = optIndex === q.correctIndex;
              return (
                <button
                  key={optIndex}
                  type="button"
                  onClick={() => selectAnswer(qIndex, optIndex)}
                  disabled={submitted}
                  className={cn(
                    'flex items-center justify-between rounded-md border px-3 py-2 text-left text-sm transition-colors',
                    !submitted && isSelected && 'border-primary bg-primary/5',
                    !submitted && !isSelected && 'hover:bg-muted/50',
                    submitted && isCorrect && 'border-green-500 bg-green-500/10',
                    submitted && isSelected && !isCorrect && 'border-destructive bg-destructive/10',
                  )}
                >
                  <span>{option}</span>
                  {submitted && isCorrect && <Check className="h-4 w-4 text-green-500" />}
                  {submitted && isSelected && !isCorrect && <X className="h-4 w-4 text-destructive" />}
                </button>
              );
            })}
          </div>
          {submitted && q.explanation && (
            <p className="mt-3 text-sm text-muted-foreground">{q.explanation}</p>
          )}
        </div>
      ))}

      {!submitted ? (
        <Button
          onClick={handleSubmit}
          disabled={Object.keys(answers).length < questions.length}
          className="w-fit"
        >
          Submit Quiz
        </Button>
      ) : (
        <div className="rounded-lg bg-muted p-4 text-sm font-medium">
          Score: {correctCount} / {questions.length}
        </div>
      )}
    </div>
  );
}
