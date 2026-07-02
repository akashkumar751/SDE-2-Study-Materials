import { ExternalLink } from 'lucide-react';
import type { ExternalResource } from '@/types/content';

export function ExternalResources({ resources }: { resources: ExternalResource[] }) {
  return (
    <div className="flex flex-col gap-2">
      {resources.map((r, i) => (
        <a
          key={i}
          href={r.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start justify-between gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors hover:bg-muted/50"
        >
          <div className="flex flex-col gap-0.5">
            <span className="font-medium group-hover:underline">{r.title}</span>
            {r.description && <span className="text-muted-foreground">{r.description}</span>}
            <span className="text-xs text-muted-foreground">{r.source}</span>
          </div>
          <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        </a>
      ))}
    </div>
  );
}
