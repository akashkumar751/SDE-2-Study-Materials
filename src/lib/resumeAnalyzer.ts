import type {
  FindingCategory,
  ParsedResume,
  ResumeAnalysis,
  ResumeFinding,
} from '@/types/resume';

const BULLET_MARKER_PATTERN = /^\s*[-*•▪‣◦]\s+/;
const YEAR_PATTERN = /\b(19|20)\d{2}\b/;
const DATE_RANGE_PATTERN = /\b(19|20)\d{2}\b.{0,15}(present|current|\b(19|20)\d{2}\b)/i;
const WEAK_LEAD_INS = [
  'responsible for',
  'worked on',
  'helped with',
  'assisted in',
  'assisted with',
  'involved in',
  'tasked with',
  'in charge of',
  'duties included',
];
const BACKEND_KEYWORD_BANK = [
  'java',
  'spring',
  'microservices',
  'kafka',
  'redis',
  'rest api',
  'sql',
  'system design',
  'docker',
  'kubernetes',
  'aws',
  'ci/cd',
  'multithreading',
  'concurrency',
];

const SEVERITY_PENALTY: Record<ResumeFinding['severity'], number> = {
  high: 14,
  medium: 7,
  low: 3,
};

function findingId(prefix: string, ...parts: (string | number)[]): string {
  return [prefix, ...parts].join(':');
}

function hasSection(parsed: ParsedResume, name: string): boolean {
  return parsed.sections.some((s) => s.name.toLowerCase().includes(name));
}

function sectionLines(parsed: ParsedResume, matchers: string[]): { line: string; index: number }[] {
  const section = parsed.sections.find((s) =>
    matchers.some((m) => s.name.toLowerCase().includes(m)),
  );
  if (!section) return [];
  return parsed.lines
    .slice(section.startLine + 1, section.endLine + 1)
    .map((line, offset) => ({ line, index: section.startLine + 1 + offset }))
    .filter(({ line }) => line.trim().length > 0);
}

function looksLikeBullet(line: string): boolean {
  return BULLET_MARKER_PATTERN.test(line);
}

function looksLikeHeaderOrDateLine(line: string): boolean {
  const trimmed = line.trim();
  return DATE_RANGE_PATTERN.test(trimmed) && trimmed.split(/\s+/).length <= 8;
}

/**
 * PDF text extraction wraps a single logical bullet across multiple physical
 * lines (e.g. a metric like "by 80%" can land on the line after the one
 * containing the bullet marker). Checks that need the FULL bullet text (like
 * "does this contain a number anywhere") must operate on merged text, not a
 * single physical line, or they misfire on the wrapped fragment.
 */
function collectLogicalBullets(
  parsed: ParsedResume,
  matchers: string[],
): { text: string; startIndex: number }[] {
  const section = parsed.sections.find((s) =>
    matchers.some((m) => s.name.toLowerCase().includes(m)),
  );
  if (!section) return [];

  const bullets: { text: string; startIndex: number }[] = [];
  let current: { text: string; startIndex: number } | null = null;

  for (let i = section.startLine + 1; i <= section.endLine; i++) {
    const line = parsed.lines[i] ?? '';
    const trimmed = line.trim();
    if (trimmed.length === 0) continue;

    if (BULLET_MARKER_PATTERN.test(line)) {
      if (current) bullets.push(current);
      current = { text: trimmed, startIndex: i };
    } else if (looksLikeHeaderOrDateLine(trimmed)) {
      if (current) bullets.push(current);
      current = null; // job title/date lines end the current bullet and aren't bullets themselves
    } else if (current) {
      current.text += ' ' + trimmed; // wrapped continuation of the current bullet
    }
  }
  if (current) bullets.push(current);
  return bullets;
}

function checkContactInfo(parsed: ParsedResume): ResumeFinding[] {
  const findings: ResumeFinding[] = [];
  if (!parsed.contact.email) {
    findings.push({
      id: findingId('contact', 'email'),
      category: 'structure',
      severity: 'high',
      title: 'No email address found',
      detail:
        'Recruiters and ATS systems look for a valid email at the top of the resume. Make sure yours is clearly visible near your name.',
      autoFixable: false,
    });
  }
  if (!parsed.contact.phone) {
    findings.push({
      id: findingId('contact', 'phone'),
      category: 'structure',
      severity: 'medium',
      title: 'No phone number found',
      detail: 'Include a reachable phone number in your header so recruiters can call/text you directly.',
      autoFixable: false,
    });
  }
  if (!parsed.contact.linkedin && !parsed.contact.github) {
    findings.push({
      id: findingId('contact', 'profiles'),
      category: 'structure',
      severity: 'low',
      title: 'No LinkedIn or GitHub link found',
      detail:
        'For an SDE role, a GitHub link (with real projects) and/or LinkedIn profile gives recruiters a way to verify your work beyond the resume text.',
      autoFixable: false,
    });
  }
  return findings;
}

function checkSectionPresence(parsed: ParsedResume): ResumeFinding[] {
  const findings: ResumeFinding[] = [];
  const checks: { key: string; label: string; severity: ResumeFinding['severity'] }[] = [
    { key: 'experience', label: 'Experience', severity: 'high' },
    { key: 'education', label: 'Education', severity: 'medium' },
    { key: 'skills', label: 'Skills', severity: 'medium' },
    { key: 'project', label: 'Projects', severity: 'low' },
  ];

  for (const check of checks) {
    if (!hasSection(parsed, check.key)) {
      findings.push({
        id: findingId('section', check.key),
        category: 'completeness',
        severity: check.severity,
        title: `No "${check.label}" section detected`,
        detail: `A clearly labeled "${check.label}" section header helps both recruiters skimming quickly and ATS parsers. If you have this content, make sure the header text matches a standard label (not a stylized or merged heading).`,
        autoFixable: false,
      });
    }
  }
  return findings;
}

function checkBulletConsistency(parsed: ParsedResume): ResumeFinding[] {
  const markersUsed = new Set<string>();
  parsed.lines.forEach((line) => {
    const match = line.match(/^\s*([-*•▪‣◦])\s+/);
    if (match) markersUsed.add(match[1]);
  });

  if (markersUsed.size > 1) {
    return [
      {
        id: findingId('mechanical', 'bullet-markers'),
        category: 'ats-friendliness',
        severity: 'low',
        title: `Inconsistent bullet markers (${[...markersUsed].join(' ')})`,
        detail:
          'Mixing bullet characters (e.g. "-" and "•") looks inconsistent and can confuse some ATS parsers. Normalizing to one marker is a safe, purely cosmetic fix.',
        autoFixable: true,
      },
    ];
  }
  return [];
}

function checkWhitespaceAndSpecialChars(parsed: ParsedResume): ResumeFinding[] {
  const findings: ResumeFinding[] = [];
  const hasTrailingWhitespace = parsed.lines.some((l) => /\s+$/.test(l) && l.trim().length > 0);
  const hasMultiBlank = /\n{3,}/.test(parsed.rawText);
  const hasSmartChars = /[""'']/.test(parsed.rawText);

  if (hasTrailingWhitespace || hasMultiBlank) {
    findings.push({
      id: findingId('mechanical', 'whitespace'),
      category: 'ats-friendliness',
      severity: 'low',
      title: 'Extra whitespace or blank lines detected',
      detail:
        'Trailing spaces and multiple consecutive blank lines are common leftovers from copy-pasting between editors. Cleaning these up is a safe, automatic fix.',
      autoFixable: true,
    });
  }
  if (hasSmartChars) {
    findings.push({
      id: findingId('mechanical', 'smart-chars'),
      category: 'ats-friendliness',
      severity: 'low',
      title: 'Curly/smart quotes detected',
      detail:
        'Smart quotes (" " \' \') sometimes render incorrectly in older ATS parsers. Converting to plain straight quotes is a safe, automatic fix.',
      autoFixable: true,
    });
  }
  return findings;
}

function checkLength(parsed: ParsedResume): ResumeFinding[] {
  if (parsed.wordCount > 1100) {
    return [
      {
        id: findingId('length', 'too-long'),
        category: 'ats-friendliness',
        severity: 'medium',
        title: `Resume looks long (~${parsed.wordCount} words)`,
        detail:
          'For an SDE-2 candidate, 1-2 pages (roughly 500-900 words) is the norm. Consider trimming older/less relevant experience and tightening bullets.',
        autoFixable: false,
      },
    ];
  }
  if (parsed.wordCount < 150) {
    return [
      {
        id: findingId('length', 'too-short'),
        category: 'ats-friendliness',
        severity: 'medium',
        title: `Resume looks very sparse (~${parsed.wordCount} words)`,
        detail:
          'This seems short for a full resume — double check the upload/paste captured everything (tables or multi-column PDFs sometimes lose content when converted to text).',
        autoFixable: false,
      },
    ];
  }
  return [];
}

function checkWeakLeadIns(parsed: ParsedResume): ResumeFinding[] {
  const findings: ResumeFinding[] = [];
  const candidateLines = [
    ...sectionLines(parsed, ['experience', 'employment']),
    ...sectionLines(parsed, ['project']),
  ];

  for (const { line, index } of candidateLines) {
    const trimmed = line.trim();
    if (!looksLikeBullet(trimmed) || looksLikeHeaderOrDateLine(trimmed)) continue;

    const marker = trimmed.match(BULLET_MARKER_PATTERN)?.[0] ?? '';
    const body = trimmed.slice(marker.length);
    const lowerBody = body.toLowerCase();
    const weakLeadIn = WEAK_LEAD_INS.find((phrase) => lowerBody.startsWith(phrase));
    if (!weakLeadIn) continue;

    const rest = body.slice(weakLeadIn.length).trim();
    const cleaned = rest.length > 0 ? rest.charAt(0).toUpperCase() + rest.slice(1) : rest;

    findings.push({
      id: findingId('weak-verb', index),
      category: 'content-impact',
      severity: 'medium',
      title: `Weak lead-in phrase: "${weakLeadIn}"`,
      detail:
        'Phrases like "responsible for" or "worked on" describe a duty, not an accomplishment. Leading with a strong action verb (Built, Led, Optimized, Reduced, Designed) reads stronger. Review the suggested rewrite before accepting — you may want to swap in a more precise verb.',
      autoFixable: true,
      lineIndex: index,
      originalText: trimmed,
      suggestedText: marker + cleaned,
    });
  }
  return findings;
}

function checkQuantification(parsed: ParsedResume): ResumeFinding[] {
  const findings: ResumeFinding[] = [];
  const bullets = [
    ...collectLogicalBullets(parsed, ['experience', 'employment']),
    ...collectLogicalBullets(parsed, ['project']),
  ];

  for (const { text, startIndex } of bullets) {
    if (!/\d/.test(text) && text.length > 30) {
      findings.push({
        id: findingId('quantify', startIndex),
        category: 'content-impact',
        severity: 'low',
        title: 'Bullet has no quantified impact',
        detail: `"${text.replace(BULLET_MARKER_PATTERN, '')}" — consider adding a real number: latency reduced by X%, requests/sec handled, team size, users impacted, time saved. Only add numbers you can actually back up in an interview — this needs your own data, so it isn't auto-fixed.`,
        autoFixable: false,
        lineIndex: startIndex,
        originalText: text,
      });
    }
  }
  return findings;
}

function checkKeywordCoverage(parsed: ParsedResume): ResumeFinding[] {
  const lower = parsed.rawText.toLowerCase();
  const missing = BACKEND_KEYWORD_BANK.filter((kw) => !lower.includes(kw));

  // Only surface this if the resume already looks backend/Java-leaning —
  // otherwise this checklist isn't relevant to the candidate's actual track.
  const looksBackend = ['java', 'spring', 'backend', 'api', 'microservice'].some((kw) =>
    lower.includes(kw),
  );
  if (!looksBackend || missing.length === 0) return [];

  return [
    {
      id: findingId('keywords', 'backend'),
      category: 'content-impact',
      severity: 'low',
      title: `${missing.length} common SDE-2 backend keyword(s) not found`,
      detail: `For backend/Java SDE-2 roles, ATS and recruiters often scan for: ${missing.join(', ')}. Only add ones that genuinely apply to your experience — don't pad with unused buzzwords.`,
      autoFixable: false,
    },
  ];
}

function checkDatesInExperience(parsed: ParsedResume): ResumeFinding[] {
  const section = parsed.sections.find((s) => s.name.toLowerCase().includes('experience'));
  if (!section) return [];

  const body = parsed.lines.slice(section.startLine + 1, section.endLine + 1).join('\n');
  if (!YEAR_PATTERN.test(body)) {
    return [
      {
        id: findingId('dates', 'missing'),
        category: 'completeness',
        severity: 'medium',
        title: 'No dates found in Experience section',
        detail:
          'Recruiters and ATS systems expect employment dates (month/year) for each role. If your dates are formatted unusually, they may not be detected — double check they\'re present and clearly formatted.',
        autoFixable: false,
      },
    ];
  }
  return [];
}

const ALL_CHECKS: ((parsed: ParsedResume) => ResumeFinding[])[] = [
  checkContactInfo,
  checkSectionPresence,
  checkBulletConsistency,
  checkWhitespaceAndSpecialChars,
  checkLength,
  checkWeakLeadIns,
  checkQuantification,
  checkKeywordCoverage,
  checkDatesInExperience,
];

function computeCategoryScores(findings: ResumeFinding[]): Record<FindingCategory, number> {
  const categories: FindingCategory[] = ['structure', 'content-impact', 'ats-friendliness', 'completeness'];
  const scores = {} as Record<FindingCategory, number>;

  for (const category of categories) {
    const categoryFindings = findings.filter((f) => f.category === category);
    const penalty = categoryFindings.reduce((sum, f) => sum + SEVERITY_PENALTY[f.severity], 0);
    scores[category] = Math.max(0, 100 - penalty);
  }
  return scores;
}

export function analyzeResume(parsed: ParsedResume): ResumeAnalysis {
  const findings = ALL_CHECKS.flatMap((check) => check(parsed));
  const totalPenalty = findings.reduce((sum, f) => sum + SEVERITY_PENALTY[f.severity], 0);
  const score = Math.max(0, Math.min(100, 100 - totalPenalty));

  return {
    score,
    categoryScores: computeCategoryScores(findings),
    findings: findings.sort((a, b) => SEVERITY_PENALTY[b.severity] - SEVERITY_PENALTY[a.severity]),
  };
}
