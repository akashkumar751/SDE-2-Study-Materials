import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { search } from '@/lib/search';

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = search(query);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    } else {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function selectResult(path: string) {
    onOpenChange(false);
    navigate(path);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      selectResult(results[activeIndex].path);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader className="sr-only">
        <DialogTitle>Search</DialogTitle>
        <DialogDescription>Search topics, companies, and tags</DialogDescription>
      </DialogHeader>
      <DialogContent
        showCloseButton={false}
        className="top-1/3 max-w-lg translate-y-0 gap-0 overflow-hidden rounded-xl p-0"
      >
        <div className="flex items-center gap-2 border-b px-3 py-2.5">
          <SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search topics, companies, tags... (e.g. 'redis', 'Amazon', 'multithreading')"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-1">
          {query.trim() && results.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">No results found.</p>
          )}
          {results.map((doc, i) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => selectResult(doc.path)}
              onMouseEnter={() => setActiveIndex(i)}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                i === activeIndex ? 'bg-muted text-foreground' : 'text-foreground/80',
              )}
            >
              <span>{doc.title}</span>
              <span className="flex shrink-0 items-center gap-1.5">
                {doc.comingSoon && (
                  <Badge variant="outline" className="text-[10px] opacity-60">
                    soon
                  </Badge>
                )}
                <Badge variant="secondary" className="text-[10px]">
                  {doc.category}
                </Badge>
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
