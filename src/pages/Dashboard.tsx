import { Link } from 'react-router-dom';
import {
  Flame,
  CheckCircle2,
  Bookmark,
  Star,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useProgressStore } from '@/store/useProgressStore';
import { SECTIONS } from '@/data/sections';
import { getIcon } from '@/lib/icons';
import { TOPICS } from '@/data/topicRegistry';
import { PROJECTS } from '@/data/projectRegistry';

const TOTAL_TOPICS = SECTIONS.reduce((acc, s) => acc + s.topics.length, 0);

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  accent: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <div className={`rounded-lg p-2.5 ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-bold leading-none">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const completedTopics = useProgressStore((s) => s.completedTopics);
  const bookmarks = useProgressStore((s) => s.bookmarks);
  const favorites = useProgressStore((s) => s.favorites);
  const recentlyVisited = useProgressStore((s) => s.recentlyVisited);
  const streak = useProgressStore((s) => s.streak);

  const completedCount = Object.values(completedTopics).filter(Boolean).length;
  const bookmarkCount = Object.values(bookmarks).filter(Boolean).length;
  const favoriteCount = Object.values(favorites).filter(Boolean).length;
  const overallProgress = Math.round((completedCount / TOTAL_TOPICS) * 100);

  const frequentlyAskedTopics = TOPICS.filter((t) => t.frequentlyAsked)
    .slice(0, 8)
    .map((t) => ({ slug: t.slug, title: t.title, path: `/topic/${t.slug}` }));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, Akash</h1>
        <p className="mt-1 text-muted-foreground">
          Your personal SDE-2 prep hub — {TOTAL_TOPICS} topics mapped across the full roadmap.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Flame}
          label="Day streak"
          value={streak.current}
          accent="bg-orange-500/10 text-orange-500"
        />
        <StatCard
          icon={CheckCircle2}
          label="Topics completed"
          value={completedCount}
          accent="bg-green-500/10 text-green-500"
        />
        <StatCard
          icon={Bookmark}
          label="Bookmarks"
          value={bookmarkCount}
          accent="bg-blue-500/10 text-blue-500"
        />
        <StatCard
          icon={Star}
          label="Favorites"
          value={favoriteCount}
          accent="bg-yellow-500/10 text-yellow-500"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-base">
            Overall Roadmap Progress
            <span className="text-sm font-normal text-muted-foreground">
              {completedCount} / {TOTAL_TOPICS} topics
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={overallProgress} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" />
              Frequently Asked — Start Here
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {frequentlyAskedTopics.map((item) => (
              <Link
                key={item.slug}
                to={item.path}
                className="flex items-center justify-between rounded-md border px-4 py-3 text-sm transition-colors hover:bg-muted/50"
              >
                {item.title}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recently Visited</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {recentlyVisited.length === 0 && (
              <p className="text-sm text-muted-foreground">Nothing visited yet — start exploring!</p>
            )}
            {recentlyVisited.slice(0, 6).map((slug) => {
              const topic = TOPICS.find((t) => t.slug === slug);
              const project = PROJECTS.find((p) => p.slug === slug);
              const title = topic?.title ?? project?.title ?? slug;
              const path = project ? `/project/${slug}` : `/topic/${slug}`;
              return (
                <Link key={slug} to={path} className="truncate text-sm text-muted-foreground hover:text-foreground">
                  {title}
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Learning Roadmap</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((section) => {
            const Icon = getIcon(section.icon);
            const done = section.topics.filter((t) => completedTopics[t.slug]).length;
            return (
              <div key={section.slug} className="flex flex-col gap-2 rounded-lg border p-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Icon className="h-4 w-4 text-primary" />
                  {section.label}
                  <Badge variant="secondary" className="ml-auto text-[10px]">
                    {done}/{section.topics.length}
                  </Badge>
                </div>
                <Progress value={(done / section.topics.length) * 100} className="h-1.5" />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
