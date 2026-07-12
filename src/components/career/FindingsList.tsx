import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { ResumeFinding } from '@/types/resume';

const SEVERITY_STYLE: Record<ResumeFinding['severity'], string> = {
  high: 'bg-red-500/10 text-red-500 border-red-500/30',
  medium: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30',
  low: 'bg-muted text-muted-foreground border-transparent',
};

interface FindingsListProps {
  findings: ResumeFinding[];
  acceptedFixIds: Record<string, boolean>;
  onToggleFix: (id: string) => void;
}

export function FindingsList({ findings, acceptedFixIds, onToggleFix }: FindingsListProps) {
  if (findings.length === 0) {
    return (
      <Card className="px-5 py-6 text-center text-sm text-muted-foreground">
        No issues found by the checks below — always worth a final human read-through too.
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {findings.map((finding) => (
        <Card key={finding.id} className="px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={SEVERITY_STYLE[finding.severity]}>
                  {finding.severity}
                </Badge>
                <span className="text-sm font-medium">{finding.title}</span>
              </div>
              <p className="text-sm text-muted-foreground">{finding.detail}</p>

              {finding.suggestedText && (
                <div className="mt-1 flex flex-col gap-1 rounded-md bg-muted/50 p-2 text-xs">
                  <span className="text-muted-foreground line-through">{finding.originalText}</span>
                  <span className="text-foreground">{finding.suggestedText}</span>
                </div>
              )}
            </div>

            {finding.autoFixable && (
              <div className="flex shrink-0 flex-col items-center gap-1">
                <Switch
                  checked={!!acceptedFixIds[finding.id]}
                  onCheckedChange={() => onToggleFix(finding.id)}
                />
                <span className="text-[10px] text-muted-foreground">
                  {acceptedFixIds[finding.id] ? 'Applying' : 'Apply fix'}
                </span>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
