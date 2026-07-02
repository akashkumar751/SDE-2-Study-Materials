import lunr from 'lunr';
import { TOPICS } from '@/data/topicRegistry';
import { PROJECTS } from '@/data/projectRegistry';
import { SECTIONS } from '@/data/sections';

export interface SearchDoc {
  id: string;
  title: string;
  category: string;
  path: string;
  tags: string;
  companies: string;
  comingSoon: boolean;
}

const docs: SearchDoc[] = [];

for (const topic of TOPICS) {
  docs.push({
    id: topic.slug,
    title: topic.title,
    category: topic.category,
    path: `/topic/${topic.slug}`,
    tags: topic.tags.join(' '),
    companies: (topic.companies ?? []).join(' '),
    comingSoon: false,
  });
}

for (const project of PROJECTS) {
  docs.push({
    id: project.slug,
    title: project.title,
    category: 'projects',
    path: `/project/${project.slug}`,
    tags: project.techStack.join(' '),
    companies: '',
    comingSoon: false,
  });
}

// Include coming-soon topics too so search reveals the full roadmap/IA,
// just routed to the placeholder page instead of a content page.
for (const section of SECTIONS) {
  for (const topicRef of section.topics) {
    if (docs.some((d) => d.id === topicRef.slug)) continue;
    docs.push({
      id: topicRef.slug,
      title: topicRef.title,
      category: section.slug,
      path: `/topic/${topicRef.slug}`,
      tags: section.label,
      companies: '',
      comingSoon: true,
    });
  }
}

export const SEARCH_DOCS_BY_ID: Record<string, SearchDoc> = Object.fromEntries(
  docs.map((d) => [d.id, d]),
);

export const searchIndex = lunr(function (this: lunr.Builder) {
  // Stemming actively hurts a technical-term/prefix-search index (e.g. "Redis" -> "redi"),
  // and wildcard queries bypass stemming anyway, so indexed and query tokens would never match.
  this.pipeline.remove(lunr.stemmer);
  this.searchPipeline.remove(lunr.stemmer);

  this.ref('id');
  this.field('title', { boost: 10 });
  this.field('tags', { boost: 5 });
  this.field('companies', { boost: 3 });
  this.field('category');

  for (const doc of docs) {
    this.add(doc);
  }
});

export function search(query: string, limit = 20): SearchDoc[] {
  if (!query.trim()) return [];
  const safeQuery = query
    .trim()
    .split(/\s+/)
    .map((term) => `${term}*`)
    .join(' ');

  try {
    const results = searchIndex.search(safeQuery);
    return results.slice(0, limit).map((r) => SEARCH_DOCS_BY_ID[r.ref]).filter(Boolean);
  } catch {
    return [];
  }
}
