import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import { resolveWikilinks } from '@/lib/wikilinks';

export function Prose({ children }: { children: string }) {
  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-semibold prose-p:leading-relaxed prose-pre:bg-transparent prose-pre:p-0 prose-code:before:content-none prose-code:after:content-none prose-code:rounded prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:text-[0.85em] prose-code:font-normal prose-strong:font-semibold">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children: linkChildren }) =>
            href?.startsWith('/') ? (
              <Link to={href}>{linkChildren}</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {linkChildren}
              </a>
            ),
        }}
      >
        {resolveWikilinks(children)}
      </ReactMarkdown>
    </div>
  );
}
