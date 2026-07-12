import type { ParsedResume, ResumeFinding } from '@/types/resume';

const SMART_CHAR_MAP: Record<string, string> = {
  '“': '"',
  '”': '"',
  '‘': "'",
  '’': "'",
};

function normalizeBulletMarkers(text: string): string {
  return text.replace(/^(\s*)[-*•▪‣◦](\s+)/gm, '$1-$2');
}

function cleanWhitespace(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

function normalizeSmartChars(text: string): string {
  return text.replace(/[“”‘’]/g, (char) => SMART_CHAR_MAP[char] ?? char);
}

/**
 * Applies only the findings the user explicitly accepted. Per-line content
 * fixes (e.g. weak-verb rewrites) are applied first against line indices,
 * then whole-text mechanical transforms run on the result.
 */
export function applyAcceptedFixes(
  parsed: ParsedResume,
  findings: ResumeFinding[],
  acceptedIds: Set<string>,
): string {
  const lines = [...parsed.lines];

  for (const finding of findings) {
    if (
      !acceptedIds.has(finding.id) ||
      finding.lineIndex === undefined ||
      finding.suggestedText === undefined
    ) {
      continue;
    }
    lines[finding.lineIndex] = finding.suggestedText;
  }

  let text = lines.join('\n');

  if (acceptedIds.has('mechanical:bullet-markers')) text = normalizeBulletMarkers(text);
  if (acceptedIds.has('mechanical:whitespace')) text = cleanWhitespace(text);
  if (acceptedIds.has('mechanical:smart-chars')) text = normalizeSmartChars(text);

  return text;
}
