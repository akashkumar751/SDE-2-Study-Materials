import { TOPIC_BY_SLUG } from '@/data/topicRegistry';
import { PROJECT_BY_SLUG } from '@/data/projectRegistry';
import { findNavTopic } from '@/data/sections';

const WIKILINK_PATTERN = /\[\[([a-z0-9-]+)(?:\|([^\]]+))\]\]|\[\[([a-z0-9-]+)\]\]/g;

function titleFor(slug: string): string {
  return (
    TOPIC_BY_SLUG[slug]?.title ??
    PROJECT_BY_SLUG[slug]?.title ??
    findNavTopic(slug)?.title ??
    slug.replace(/-/g, ' ')
  );
}

function pathFor(slug: string): string {
  return PROJECT_BY_SLUG[slug] ? `/project/${slug}` : `/topic/${slug}`;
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
