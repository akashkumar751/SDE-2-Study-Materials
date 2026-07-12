import type { JobBoardLink } from '@/types/resume';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 60);
}

/**
 * Builds real search-result URLs using each board's own documented query
 * parameters — never scrapes, never fabricates an endpoint. Instahyre and
 * Wellfound don't have a verifiable keyword query param, so those link to
 * their real search pages unfilled rather than guessing one.
 */
export function buildJobSearchLinks(query: string, location: string): JobBoardLink[] {
  const q = query.trim();
  const loc = location.trim();
  const encodedQ = encodeURIComponent(q);
  const encodedLoc = encodeURIComponent(loc);
  const roleSlug = slugify(q) || 'jobs';

  const links: JobBoardLink[] = [
    {
      name: 'LinkedIn Jobs',
      url: `https://www.linkedin.com/jobs/search/?keywords=${encodedQ}${loc ? `&location=${encodedLoc}` : ''}`,
      prefilled: true,
    },
    {
      name: 'Naukri',
      url: `https://www.naukri.com/${roleSlug}-jobs?k=${encodedQ}${loc ? `&l=${encodedLoc}` : ''}`,
      prefilled: true,
    },
    {
      name: 'Indeed (India)',
      url: `https://in.indeed.com/jobs?q=${encodedQ}${loc ? `&l=${encodedLoc}` : ''}`,
      prefilled: true,
    },
    {
      name: 'Indeed (Global)',
      url: `https://www.indeed.com/jobs?q=${encodedQ}${loc ? `&l=${encodedLoc}` : ''}`,
      prefilled: true,
    },
    {
      name: 'Glassdoor',
      url: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodedQ}`,
      prefilled: true,
    },
    {
      name: 'Instahyre',
      url: 'https://www.instahyre.com/search-jobs/',
      prefilled: false,
      note: 'Opens their search page — type your keywords there (no verified pre-fill URL).',
    },
    {
      name: 'Wellfound (AngelList)',
      url: 'https://wellfound.com/jobs',
      prefilled: false,
      note: 'Opens their jobs page — type your keywords there (no verified pre-fill URL).',
    },
  ];

  return links;
}
