import { TOPIC_BY_SLUG } from '@/data/topicRegistry';
import { PROJECT_BY_SLUG } from '@/data/projectRegistry';
import { findNavTopic, findSection } from '@/data/sections';

const WIKILINK_PATTERN = /\[\[([a-z0-9-]+)(?:\|([^\]]+))\]\]|\[\[([a-z0-9-]+)\]\]/g;

// A wikilink can reference an entire SECTION (e.g. [[dsa|DSA]]) rather than a
// single topic — in that case it resolves to the section's first topic, so
// clicking it lands on a real page instead of a "Coming Soon" dead end.
function firstTopicSlugInSection(slug: string): string | undefined {
  return findSection(slug)?.topics[0]?.slug;
}

function titleFor(slug: string): string {
  return (
    TOPIC_BY_SLUG[slug]?.title ??
    PROJECT_BY_SLUG[slug]?.title ??
    findNavTopic(slug)?.title ??
    findSection(slug)?.label ??
    slug.replace(/-/g, ' ')
  );
}

function pathFor(slug: string): string {
  if (PROJECT_BY_SLUG[slug]) return `/project/${slug}`;
  if (TOPIC_BY_SLUG[slug]) return `/topic/${slug}`;

  const sectionEntryTopic = firstTopicSlugInSection(slug);
  return `/topic/${sectionEntryTopic ?? slug}`;
}

// Converts [[slug]] or [[slug|Display Text]] references into standard markdown
// links, resolved against the content registries, so Prose can render them as
// normal in-app navigation without any custom markdown syntax extension.
export function resolveWikilinks(markdown: string): string {
  return markdown.replace(WIKILINK_PATTERN, (_match, slugWithLabel, label, slugOnly) => {
    const slug = slugWithLabel ?? slugOnly;
    const display = label ?? titleFor(slug);
    return `[${display}](${pathFor(slug)})`;
  });
}
