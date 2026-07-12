import { ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import type { JobBoardLink } from '@/types/resume';

export function JobBoardGrid({ links }: { links: JobBoardLink[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {links.map((link) => (
        <Card key={link.name} className="flex-row items-center justify-between px-4 py-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{link.name}</span>
            {link.note ? (
              <span className="text-xs text-muted-foreground">{link.note}</span>
            ) : (
              <span className="text-xs text-muted-foreground">Opens with your search pre-filled</span>
            )}
          </div>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'shrink-0 gap-1.5' })}
          >
            Open
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </Card>
      ))}
    </div>
  );
}
