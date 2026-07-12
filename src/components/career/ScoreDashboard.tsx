import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { FindingCategory, ResumeAnalysis } from '@/types/resume';

const CATEGORY_LABELS: Record<FindingCategory, string> = {
  structure: 'Structure',
  'content-impact': 'Content Impact',
  'ats-friendliness': 'ATS-Friendliness',
  completeness: 'Completeness',
};

function scoreColor(score: number): string {
  if (score >= 80) return 'text-green-500';
  if (score >= 60) return 'text-yellow-500';
  return 'text-red-500';
}

export function ScoreDashboard({ analysis }: { analysis: ResumeAnalysis }) {
  return (
    <Card className="px-5">
      <div className="flex items-center gap-4">
        <div className={`text-4xl font-bold ${scoreColor(analysis.score)}`}>{analysis.score}</div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Overall Resume Score</span>
          <span className="text-xs text-muted-foreground">
            {analysis.findings.length === 0
              ? 'No issues found — nice work.'
              : `${analysis.findings.length} issue${analysis.findings.length === 1 ? '' : 's'} found below`}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(Object.keys(CATEGORY_LABELS) as FindingCategory[]).map((category) => (
          <div key={category} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{CATEGORY_LABELS[category]}</span>
              <span className="font-medium">{analysis.categoryScores[category]}</span>
            </div>
            <Progress value={analysis.categoryScores[category]} className="h-1.5" />
          </div>
        ))}
      </div>
    </Card>
  );
}
