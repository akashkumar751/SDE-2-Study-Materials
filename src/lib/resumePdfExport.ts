import { jsPDF } from 'jspdf';

const PAGE_MARGIN = 40;
const LINE_HEIGHT = 14;
const HEADER_KEYWORDS = [
  'summary',
  'objective',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'awards',
];

function looksLikeHeaderLine(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length === 0 || trimmed.length > 40) return false;
  const isAllCaps = trimmed === trimmed.toUpperCase() && /[A-Z]/.test(trimmed);
  const matchesKeyword = HEADER_KEYWORDS.some((kw) => trimmed.toLowerCase().includes(kw));
  return (isAllCaps || matchesKeyword) && trimmed.split(/\s+/).length <= 4;
}

export function exportResumeAsPdf(text: string, fileName = 'resume-fixed.pdf'): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - PAGE_MARGIN * 2;

  let y = PAGE_MARGIN;
  const lines = text.split('\n');

  for (const rawLine of lines) {
    const isHeader = looksLikeHeaderLine(rawLine);
    doc.setFont('helvetica', isHeader ? 'bold' : 'normal');
    doc.setFontSize(isHeader ? 11 : 10);

    const wrapped: string[] = rawLine.trim().length === 0 ? [''] : doc.splitTextToSize(rawLine, maxWidth);

    for (const wrappedLine of wrapped) {
      if (y > pageHeight - PAGE_MARGIN) {
        doc.addPage();
        y = PAGE_MARGIN;
      }
      doc.text(wrappedLine, PAGE_MARGIN, y);
      y += LINE_HEIGHT;
    }

    if (isHeader) y += 2;
  }

  doc.save(fileName);
}
