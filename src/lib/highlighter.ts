import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark', 'github-light'],
      langs: ['java', 'typescript', 'javascript', 'json', 'sql', 'yaml', 'bash', 'python'],
    });
  }
  return highlighterPromise;
}
