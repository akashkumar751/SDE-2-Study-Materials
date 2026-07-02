import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Building2, Calendar, TrendingUp } from 'lucide-react';
import { getProject } from '@/data/projectRegistry';
import { findNavTopic } from '@/data/sections';
import { useProgressStore } from '@/store/useProgressStore';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Prose } from '@/components/content/Prose';
import { InlineText } from '@/components/content/InlineText';
import { MermaidDiagram } from '@/components/content/MermaidDiagram';
import { InterviewQA } from '@/components/content/InterviewQA';
import { SectionHeading } from '@/components/content/SectionHeading';
import { ExternalResources } from '@/components/content/ExternalResources';
import { ComingSoon } from '@/pages/ComingSoon';

export function ProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProject(slug) : undefined;
  const navInfo = slug ? findNavTopic(slug) : undefined;
  const visitTopic = useProgressStore((s) => s.visitTopic);

  useEffect(() => {
    if (slug) visitTopic(slug);
  }, [slug, visitTopic]);

  if (!project) {
    return <ComingSoon title={navInfo?.title ?? slug ?? 'This project'} />;
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Building2 className="h-4 w-4" />
          {project.company}
          <span>·</span>
          <Calendar className="h-4 w-4" />
          {project.period}
          <span>·</span>
          {project.role}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
        <p className="text-lg text-muted-foreground">{project.tagline}</p>

        <div className="flex flex-wrap gap-1.5">
          {project.techStack.map((tech) => (
            <Badge key={tech} variant="outline" className="text-xs">
              {tech}
            </Badge>
          ))}
        </div>
      </header>

      <section className="grid gap-3 rounded-lg border bg-primary/5 p-4 sm:grid-cols-2">
        {project.keyResults.map((r, i) => (
          <div key={i} className="flex items-start gap-2 text-sm">
            <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {r}
          </div>
        ))}
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <SectionHeading id="summary">Summary</SectionHeading>
        <Prose>{project.summary}</Prose>
      </section>

      <section className="flex flex-col gap-3">
        <SectionHeading id="architecture">Architecture</SectionHeading>
        <MermaidDiagram chart={project.architectureDiagram} />
      </section>

      <section className="flex flex-col gap-8">
        <SectionHeading id="deep-dive">Deep Dive</SectionHeading>
        {project.deepDiveSections.map((section, i) => (
          <div key={i} className="flex flex-col gap-3">
            <h3 className="text-lg font-semibold">{section.title}</h3>
            <Prose>{section.content}</Prose>
            {section.diagram && <MermaidDiagram chart={section.diagram} />}
          </div>
        ))}
      </section>

      {project.tradeoffs && project.tradeoffs.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="tradeoffs">Trade-offs</SectionHeading>
          <ul className="flex flex-col gap-2">
            {project.tradeoffs.map((t, i) => (
              <li key={i} className="rounded-md border px-3 py-2 text-sm">
                <InlineText>{t}</InlineText>
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.possibleImprovements && project.possibleImprovements.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="improvements">Possible Improvements</SectionHeading>
          <ul className="flex flex-col gap-2">
            {project.possibleImprovements.map((t, i) => (
              <li key={i} className="rounded-md border-l-2 border-primary/60 bg-primary/5 px-3 py-2 text-sm">
                <InlineText>{t}</InlineText>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <SectionHeading id="interview-questions">Interview Questions</SectionHeading>
        <InterviewQA questions={project.interviewQuestions} />
      </section>

      {project.externalResources && project.externalResources.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionHeading id="external-resources">Further Reading</SectionHeading>
          <ExternalResources resources={project.externalResources} />
        </section>
      )}
    </div>
  );
}
