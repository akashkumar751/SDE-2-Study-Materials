import { TOPIC_BY_SLUG } from '@/data/topicRegistry';
import { PROJECT_BY_SLUG } from '@/data/projectRegistry';

// A nav entry is "available" (has real content) if it exists in either registry.
// Projects and topics share the slug namespace in practice, so checking both is safe.
export function isSlugAvailable(slug: string): boolean {
  return Boolean(TOPIC_BY_SLUG[slug] || PROJECT_BY_SLUG[slug]);
}
