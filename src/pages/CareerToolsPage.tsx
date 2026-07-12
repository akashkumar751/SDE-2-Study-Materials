import { useMemo, useState } from 'react';
import { Download, Sparkles } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { SectionHeading } from '@/components/content/SectionHeading';
import { ResumeUploadZone } from '@/components/career/ResumeUploadZone';
import { ScoreDashboard } from '@/components/career/ScoreDashboard';
import { FindingsList } from '@/components/career/FindingsList';
import { JobBoardGrid } from '@/components/career/JobBoardGrid';
import { useResumeStore } from '@/store/useResumeStore';
import { parseResumeText, guessJobSearchQuery } from '@/lib/resumeParser';
import { analyzeResume } from '@/lib/resumeAnalyzer';
import { applyAcceptedFixes } from '@/lib/resumeFixer';
import { exportResumeAsPdf } from '@/lib/resumePdfExport';
import { buildJobSearchLinks } from '@/lib/jobSearchLinks';

export function CareerToolsPage() {
  const { rawText, fileName, acceptedFixIds, setResumeText, toggleFix } = useResumeStore();
  const [jobQuery, setJobQuery] = useState('');
  const [jobLocation, setJobLocation] = useState('');

  const parsed = useMemo(() => (rawText.trim() ? parseResumeText(rawText) : null), [rawText]);
  const analysis = useMemo(() => (parsed ? analyzeResume(parsed) : null), [parsed]);

  const acceptedIds = useMemo(
    () => new Set(Object.keys(acceptedFixIds).filter((id) => acceptedFixIds[id])),
    [acceptedFixIds],
  );

  const fixedText = useMemo(() => {
    if (!parsed || !analysis) return '';
    return applyAcceptedFixes(parsed, analysis.findings, acceptedIds);
  }, [parsed, analysis, acceptedIds]);

  const jobLinks = useMemo(() => buildJobSearchLinks(jobQuery, jobLocation), [jobQuery, jobLocation]);

  function handleAutofillFromResume() {
    if (!parsed) return;
    const guess = guessJobSearchQuery(parsed);
    setJobQuery([guess.role, ...guess.skills.slice(0, 3)].join(' '));
  }

  function handleOpenAll() {
    for (const link of jobLinks) {
      window.open(link.url, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Career Tools</h1>
        <p className="text-muted-foreground">
          Everything here runs locally in your browser — nothing is uploaded to a server. This is a
          resume checker plus a launcher for real job-board searches, not an auto-apply bot; see the
          notes below on why full auto-apply/aggregation isn't offered here.
        </p>
      </header>

      <Tabs defaultValue="resume">
        <TabsList>
          <TabsTrigger value="resume">Resume Analyzer</TabsTrigger>
          <TabsTrigger value="jobs">Job Search Launcher</TabsTrigger>
        </TabsList>

        <TabsContent value="resume" className="mt-6 flex flex-col gap-6">
          <SectionHeading id="upload">1. Upload or Paste Your Resume</SectionHeading>
          <ResumeUploadZone rawText={rawText} fileName={fileName} onTextChange={setResumeText} />

          {analysis && parsed && (
            <>
              <SectionHeading id="score">2. Score & Findings</SectionHeading>
              <ScoreDashboard analysis={analysis} />
              <FindingsList
                findings={analysis.findings}
                acceptedFixIds={acceptedFixIds}
                onToggleFix={toggleFix}
              />

              <SectionHeading id="download">3. Download Fixed Resume</SectionHeading>
              <Card className="flex-row items-center justify-between px-5 py-4">
                <p className="text-sm text-muted-foreground">
                  Downloads a PDF with every fix you toggled "on" above applied. Fixes you haven't
                  accepted (e.g. missing metrics — those need your real numbers) are left as-is.
                </p>
                <Button
                  className="shrink-0 gap-1.5"
                  disabled={acceptedIds.size === 0}
                  onClick={() => exportResumeAsPdf(fixedText, `${fileName?.replace(/\.[^.]+$/, '') || 'resume'}-fixed.pdf`)}
                >
                  <Download className="h-4 w-4" />
                  Download Fixed PDF
                </Button>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="jobs" className="mt-6 flex flex-col gap-6">
          <SectionHeading id="job-search">Search Every Major Board At Once</SectionHeading>
          <p className="-mt-3 text-sm text-muted-foreground">
            This builds real, pre-filled search links using each site's own public search
            parameters — it does not scrape or aggregate listings (most job boards' Terms of
            Service prohibit that), so results still open on each site itself.
          </p>

          <Card className="flex flex-col gap-3 px-5 py-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground" htmlFor="job-query">
                  Role / skills
                </label>
                <Input
                  id="job-query"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  placeholder="e.g. Backend Engineer Java Spring Kafka"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground" htmlFor="job-location">
                  Location
                </label>
                <Input
                  id="job-location"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  placeholder="e.g. Bangalore, or Remote"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                disabled={!parsed}
                onClick={handleAutofillFromResume}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Suggest from my resume
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={!jobQuery.trim()}
                onClick={handleOpenAll}
              >
                Open All Searches
              </Button>
            </div>
          </Card>

          <JobBoardGrid links={jobLinks} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
