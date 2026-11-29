import type { JobStatus, JobTimelineEntry } from '../types';
import { IconCheck } from './Icons';

const STANDARD_STAGES = ['Submitted', 'Queued', 'Scheduled', 'Running', 'Completed'];

export function JobTimeline({
  status,
  entries,
}: {
  status: JobStatus;
  entries: JobTimelineEntry[];
}) {
  const isTerminalError = status === 'failed' || status === 'cancelled';
  const stageMap = new Map(entries.map((e) => [e.stage, e]));

  const stages = isTerminalError
    ? [...STANDARD_STAGES.slice(0, 4), status === 'failed' ? 'Failed' : 'Cancelled']
    : STANDARD_STAGES;

  return (
    <div className="ic-surface p-5 space-y-4">
      <h3 className="text-base font-semibold">Execution Lifecycle</h3>
      <ol className="space-y-4">
        {stages.map((stage, index) => {
          const entry = stageMap.get(stage);
          const reached = Boolean(entry);
          const isErrorStage = reached && (stage === 'Failed' || stage === 'Cancelled');

          return (
            <li key={stage} className="flex items-start gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold border mt-0.5"
                style={{
                  backgroundColor: isErrorStage
                    ? 'var(--status-error-bg)'
                    : reached
                    ? 'var(--status-success-bg)'
                    : 'var(--bg-muted)',
                  borderColor: isErrorStage
                    ? 'var(--status-error-border)'
                    : reached
                    ? 'var(--status-success-border)'
                    : 'var(--border-subtle)',
                  color: isErrorStage
                    ? 'var(--status-error-text)'
                    : reached
                    ? 'var(--status-success-text)'
                    : 'var(--text-secondary)',
                }}
              >
                {reached && !isErrorStage ? <IconCheck size={14} /> : index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {stage}
                  </span>
                  {entry && (
                    <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {entry ? entry.note : 'Awaiting stage transition'}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
