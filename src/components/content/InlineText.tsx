import { Fragment } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import { resolveWikilinks } from '@/lib/wikilinks';

// Renders a single line/sentence of content (list items, inline answers) with
// wikilink resolution and markdown emphasis support, without wrapping it in a
// block-level <p>, so it drops cleanly into existing <li>/<p> containers.
export function InlineText({ children }: { children: string }) {
  return (
    <ReactMarkdown
      components={{
        p: ({ children: c }) => <Fragment>{c}</Fragment>,
        a: ({ href, children: c }) =>
          href?.startsWith('/') ? (
            <Link to={href}>{c}</Link>
          ) : (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {c}
            </a>
          ),
      }}
    >
      {resolveWikilinks(children)}
    </ReactMarkdown>
  );
}
