import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  BookmarkPlus,
  BookmarkCheck,
  Star,
  CheckCircle2,
  Circle,
  Sparkles,
} from 'lucide-react';
import { getTopic } from '@/data/topicRegistry';
import { findNavTopic } from '@/data/sections';
import { useProgressStore } from '@/store/useProgressStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Prose } from '@/components/content/Prose';
import { InlineText } from '@/components/content/InlineText';
import { CodeBlock } from '@/components/content/CodeBlock';
import { MermaidDiagram } from '@/components/content/MermaidDiagram';
import { InterviewQA } from '@/components/content/InterviewQA';
import { FlashcardDeck } from '@/components/content/FlashcardDeck';
import { QuizBlock } from '@/components/content/QuizBlock';
import { SectionHeading } from '@/components/content/SectionHeading';
import { ExternalResources } from '@/components/content/ExternalResources';
import { ComingSoon } from '@/pages/ComingSoon';

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: 'bg-green-500/10 text-green-500 border-green-500/30',
  intermediate: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30',
  advanced: 'bg-red-500/10 text-red-500 border-red-500/30',
};

export function TopicPage() {
  const { slug } = useParams<{ slug: string }>();
  const topic = slug ? getTopic(slug) : undefined;
  const navInfo = slug ? findNavTopic(slug) : undefined;

  const visitTopic = useProgressStore((s) => s.visitTopic);
  const completed = useProgressStore((s) => (slug ? s.completedTopics[slug] : false));
  const bookmarked = useProgressStore((s) => (slug ? s.bookmarks[slug] : false));
  const favorited = useProgressStore((s) => (slug ? s.favorites[slug] : false));
  const toggleCompleted = useProgressStore((s) => s.toggleCompleted);
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark);
  const toggleFavorite = useProgressStore((s) => s.toggleFavorite);
  const recordQuizScore = useProgressStore((s) => s.recordQuizScore);

  useEffect(() => {
    if (slug) visitTopic(slug);
  }, [slug, visitTopic]);

  if (!topic) {
    return <ComingSoon title={navInfo?.title ?? slug ?? 'This topic'} />;
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={DIFFICULTY_COLOR[topic.difficulty]}>
            {topic.difficulty}
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            {topic.estimatedReadMinutes} min read
          </Badge>
          {topic.frequentlyAsked && (
            <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary">
              <Sparkles className="h-3 w-3" />
              Frequently Asked
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight">{topic.title}</h1>

        <div className="flex flex-wrap gap-1.5">
          {topic.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs text-muted-foreground">
              #{tag}
            </Badge>
          ))}
        </div>

        {topic.companies && topic.companies.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            Asked at:
            {topic.companies.map((c) => (
              <Badge key={c} variant="secondary" className="text-xs">
                {c}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-2">
          <Button
            variant={completed ? 'default' : 'outline'}
            size="sm"
            className="gap-1.5"
            onClick={() => slug && toggleCompleted(slug)}
          >
            {completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
            {completed ? 'Completed' : 'Mark as complete'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => slug && toggleBookmark(slug)}
          >
            {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
            {bookmarked ? 'Bookmarked' : 'Bookmark'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => slug && toggleFavorite(slug)}
          >
            <Star className={favorited ? 'h-4 w-4 fill-yellow-400 text-yellow-400' : 'h-4 w-4'} />
            Favorite
          </Button>
        </div>
      </header>

      <Separator />

      <section className="flex flex-col gap-3">
        <SectionHeading id="overview">Overview</SectionHeading>
        <Prose>{topic.overview}</Prose>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeading id="theory">Theory</SectionHeading>
        <Prose>{topic.theory}</Prose>
      </section>

      {topic.diagram && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="diagram">Visual Explanation</SectionHeading>
          <MermaidDiagram chart={topic.diagram} />
        </section>
      )}

      {topic.examples && topic.examples.length > 0 && (
        <section className="flex flex-col gap-4">
          <SectionHeading id="examples">Examples</SectionHeading>
          {topic.examples.map((ex, i) => (
            <div key={i} className="flex flex-col gap-2">
              <CodeBlock code={ex.code} language={ex.language} title={ex.title} />
              {ex.explanation && (
                <p className="text-sm text-muted-foreground">
                  <InlineText>{ex.explanation}</InlineText>
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {topic.productionExample && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="production">Production Example</SectionHeading>
          <Prose>{topic.productionExample}</Prose>
        </section>
      )}

      {topic.commonMistakes && topic.commonMistakes.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="mistakes">Common Mistakes</SectionHeading>
          <ul className="flex flex-col gap-2">
            {topic.commonMistakes.map((m, i) => (
              <li key={i} className="rounded-md border-l-2 border-destructive/60 bg-destructive/5 px-3 py-2 text-sm">
                <InlineText>{m}</InlineText>
              </li>
            ))}
          </ul>
        </section>
      )}

      {topic.bestPractices && topic.bestPractices.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="best-practices">Best Practices</SectionHeading>
          <ul className="flex flex-col gap-2">
            {topic.bestPractices.map((m, i) => (
              <li key={i} className="rounded-md border-l-2 border-green-500/60 bg-green-500/5 px-3 py-2 text-sm">
                <InlineText>{m}</InlineText>
              </li>
            ))}
          </ul>
        </section>
      )}

      {topic.tradeoffs && topic.tradeoffs.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="tradeoffs">Trade-offs</SectionHeading>
          <ul className="flex flex-col gap-2">
            {topic.tradeoffs.map((m, i) => (
              <li key={i} className="rounded-md border px-3 py-2 text-sm">
                <InlineText>{m}</InlineText>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(topic.debugging || topic.optimization || topic.security || topic.scalability) && (
        <section className="grid gap-4 sm:grid-cols-2">
          {topic.debugging && (
            <div className="flex flex-col gap-2 rounded-lg border p-4">
              <h3 className="font-semibold">Debugging</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <InlineText>{topic.debugging}</InlineText>
              </p>
            </div>
          )}
          {topic.optimization && (
            <div className="flex flex-col gap-2 rounded-lg border p-4">
              <h3 className="font-semibold">Optimization</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <InlineText>{topic.optimization}</InlineText>
              </p>
            </div>
          )}
          {topic.security && (
            <div className="flex flex-col gap-2 rounded-lg border p-4">
              <h3 className="font-semibold">Security</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <InlineText>{topic.security}</InlineText>
              </p>
            </div>
          )}
          {topic.scalability && (
            <div className="flex flex-col gap-2 rounded-lg border p-4">
              <h3 className="font-semibold">Scalability</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <InlineText>{topic.scalability}</InlineText>
              </p>
            </div>
          )}
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionHeading id="interview-questions">Interview Questions</SectionHeading>
        <InterviewQA questions={topic.interviewQuestions} />
      </section>

      {topic.cheatSheet && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="cheat-sheet">Cheat Sheet</SectionHeading>
          <Prose>{topic.cheatSheet}</Prose>
        </section>
      )}

      {topic.flashcards && topic.flashcards.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="flashcards">Flashcards</SectionHeading>
          <FlashcardDeck cards={topic.flashcards} />
        </section>
      )}

      {topic.quiz && topic.quiz.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="quiz">Quiz</SectionHeading>
          <QuizBlock
            questions={topic.quiz}
            onComplete={(correct, total) => slug && recordQuizScore(slug, correct, total)}
          />
        </section>
      )}

      {topic.revisionSummary && (
        <section className="flex flex-col gap-3 rounded-lg bg-primary/5 p-4">
          <SectionHeading id="revision-summary">Revision Summary</SectionHeading>
          <p className="text-sm leading-relaxed">
            <InlineText>{topic.revisionSummary}</InlineText>
          </p>
        </section>
      )}

      {topic.externalResources && topic.externalResources.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="external-resources">Further Reading</SectionHeading>
          <ExternalResources resources={topic.externalResources} />
        </section>
      )}

      {topic.relatedTopics && topic.relatedTopics.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="related">Related Topics</SectionHeading>
          <div className="flex flex-wrap gap-2">
            {topic.relatedTopics.map((rel) => (
              <Link key={rel} to={`/topic/${rel}`}>
                <Badge variant="outline" className="cursor-pointer hover:bg-muted">
                  {rel}
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
