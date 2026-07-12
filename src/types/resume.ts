export interface ResumeSection {
  name: string;
  startLine: number;
  endLine: number;
}

export interface ResumeContact {
  email: string | null;
  phone: string | null;
  linkedin: string | null;
  github: string | null;
}

export interface ParsedResume {
  rawText: string;
  lines: string[];
  contact: ResumeContact;
  sections: ResumeSection[];
  wordCount: number;
}

export type FindingCategory = 'structure' | 'content-impact' | 'ats-friendliness' | 'completeness';
export type FindingSeverity = 'high' | 'medium' | 'low';

export interface ResumeFinding {
  id: string;
  category: FindingCategory;
  severity: FindingSeverity;
  title: string;
  detail: string;
  /** true only for transformations that don't fabricate content (whitespace, bullet
   * normalization, filler-phrase stripping) — the user still approves each one. */
  autoFixable: boolean;
  lineIndex?: number;
  originalText?: string;
  suggestedText?: string;
}

export interface ResumeAnalysis {
  score: number;
  categoryScores: Record<FindingCategory, number>;
  findings: ResumeFinding[];
}

export interface JobBoardLink {
  name: string;
  url: string;
  prefilled: boolean;
  note?: string;
}
