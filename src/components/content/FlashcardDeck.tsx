import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Flashcard } from '@/types/content';

export function FlashcardDeck({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (cards.length === 0) return null;
  const card = cards[index];

  function go(delta: number) {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full max-w-xl [perspective:1200px]"
        aria-label="Flip flashcard"
      >
        <div
          className={cn(
            'relative h-56 w-full rounded-xl border bg-card shadow-sm transition-transform duration-500 [transform-style:preserve-3d]',
            flipped && '[transform:rotateY(180deg)]',
          )}
        >
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-lg font-medium [backface-visibility:hidden]">
            {card.front}
          </div>
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-primary/5 p-6 text-center text-base [backface-visibility:hidden] [transform:rotateY(180deg)]">
            {card.back}
          </div>
        </div>
      </button>

      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => go(-1)} aria-label="Previous card">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setFlipped((f) => !f)} className="gap-1.5">
          <RotateCw className="h-3.5 w-3.5" />
          Flip
        </Button>
        <span className="min-w-14 text-center text-sm text-muted-foreground">
          {index + 1} / {cards.length}
        </span>
        <Button variant="outline" size="icon" onClick={() => go(1)} aria-label="Next card">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
