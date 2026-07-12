import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { ParsedResume, ResumeContact, ResumeSection } from '@/types/resume';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const SECTION_HEADERS = [
  'summary',
  'objective',
  'profile',
  'experience',
  'work experience',
  'professional experience',
  'employment history',
  'education',
  'skills',
  'technical skills',
  'projects',
  'personal projects',
  'certifications',
  'achievements',
  'awards',
  'publications',
];

const EMAIL_PATTERN = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE_PATTERN = /(\+?\d[\d\s\-().]{7,}\d)/;
const LINKEDIN_PATTERN = /linkedin\.com\/[^\s,)]+/i;
const GITHUB_PATTERN = /github\.com\/[^\s,)]+/i;

export async function extractTextFromFile(file: File): Promise<string> {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return extractTextFromPdf(file);
  }
  return file.text();
}

async function extractTextFromPdf(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    // pdf.js gives disconnected text items per line fragment — group by
    // approximate Y position so wrapped/columnar text doesn't collapse onto one line.
    const rowsByY = new Map<number, string[]>();
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Math.round(item.transform[5]);
      const row = rowsByY.get(y) ?? [];
      row.push(item.str);
      rowsByY.set(y, row);
    }
    const sortedY = [...rowsByY.keys()].sort((a, b) => b - a);
    pageTexts.push(sortedY.map((y) => rowsByY.get(y)!.join(' ')).join('\n'));
  }

  return pageTexts.join('\n\n');
}

function extractContact(text: string): ResumeContact {
  return {
    email: text.match(EMAIL_PATTERN)?.[0] ?? null,
    phone: text.match(PHONE_PATTERN)?.[0]?.trim() ?? null,
    linkedin: text.match(LINKEDIN_PATTERN)?.[0] ?? null,
    github: text.match(GITHUB_PATTERN)?.[0] ?? null,
  };
}

function isLikelySectionHeader(line: string): string | null {
  const trimmed = line.trim();
  if (trimmed.length === 0 || trimmed.length > 40) return null;

  const normalized = trimmed.toLowerCase().replace(/[^a-z\s]/g, '').trim();
  const match = SECTION_HEADERS.find(
    (header) => normalized === header || normalized.startsWith(header + ' '),
  );
  if (!match) return null;

  // Heuristic: real headers are short, standalone lines — not part of a sentence.
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount > 4) return null;

  return trimmed;
}

function extractSections(lines: string[]): ResumeSection[] {
  const sections: ResumeSection[] = [];
  let current: ResumeSection | null = null;

  lines.forEach((line, index) => {
    const header = isLikelySectionHeader(line);
    if (header) {
      if (current) {
        current.endLine = index - 1;
        sections.push(current);
      }
      current = { name: header, startLine: index, endLine: lines.length - 1 };
    }
  });

  if (current) sections.push(current);
  return sections;
}

export function parseResumeText(rawText: string): ParsedResume {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');

  return {
    rawText: normalized,
    lines,
    contact: extractContact(normalized),
    sections: extractSections(lines),
    wordCount: normalized.split(/\s+/).filter(Boolean).length,
  };
}

const SKILL_KEYWORD_BANK = [
  'java',
  'python',
  'javascript',
  'typescript',
  'spring',
  'spring boot',
  'react',
  'node',
  'microservices',
  'kafka',
  'redis',
  'sql',
  'mysql',
  'postgresql',
  'mongodb',
  'aws',
  'docker',
  'kubernetes',
  'system design',
  'rest api',
  'graphql',
  'ci/cd',
];

// Best-effort guess of a search query from the resume, meant to pre-fill an
// editable field — not a claim of a guaranteed-correct extraction.
export function guessJobSearchQuery(parsed: ParsedResume): { role: string; skills: string[] } {
  const experienceSection = parsed.sections.find((s) => s.name.toLowerCase().includes('experience'));
  let role = '';

  if (experienceSection) {
    for (let i = experienceSection.startLine + 1; i <= experienceSection.endLine; i++) {
      const candidate = parsed.lines[i]?.trim();
      if (
        candidate &&
        candidate.length < 60 &&
        !/^[-*•▪‣◦]/.test(candidate) &&
        candidate.split(/\s+/).length <= 6
      ) {
        role = candidate.replace(/[|,–—-].*$/, '').trim();
        break;
      }
    }
  }

  const lowerText = parsed.rawText.toLowerCase();
  const skills = SKILL_KEYWORD_BANK.filter((kw) => lowerText.includes(kw)).slice(0, 6);

  return { role: role || 'Software Engineer', skills };
}
