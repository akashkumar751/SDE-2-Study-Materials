import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getHighlighter } from '@/lib/highlighter';
import { useThemeStore } from '@/store/useThemeStore';
import { cn } from '@/lib/utils';

export function CodeBlock({
  code,
  language,
  title,
}: {
  code: string;
  language: string;
  title?: string;
}) {
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    let cancelled = false;
    getHighlighter().then((highlighter) => {
      if (cancelled) return;
      const supported = highlighter.getLoadedLanguages().includes(language as never);
      const out = highlighter.codeToHtml(code, {
        lang: supported ? language : 'text',
        theme: theme === 'dark' ? 'github-dark' : 'github-light',
      });
      setHtml(out);
    });
    return () => {
      cancelled = true;
    };
  }, [code, language, theme]);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="group relative overflow-hidden rounded-lg border text-sm">
      {title && (
        <div className="flex items-center justify-between border-b bg-muted px-4 py-1.5 text-xs font-medium text-foreground/70">
          {title}
          <span className="rounded bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {language}
          </span>
        </div>
      )}
      <div className="relative">
        <Button
          size="icon"
          variant="ghost"
          className="absolute right-2 top-2 h-7 w-7 opacity-0 transition-opacity group-hover:opacity-100"
          onClick={handleCopy}
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
        {html ? (
          <div className={cn('overflow-x-auto [&_pre]:p-4')} dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <pre className="overflow-x-auto bg-muted p-4 text-muted-foreground">
            <code>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
