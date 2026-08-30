export type InvestigationStatus =
  | 'DATA_READY'
  | 'ANALYZING'
  | 'INVESTIGATION_COMPLETE'
  | 'NO_ISSUES_FOUND'
  | 'ERROR'
  | 'READY';

interface StatusIndicatorProps {
  status: InvestigationStatus;
  count?: number;
}

const statusConfig: Record<InvestigationStatus, { label: string; className: string }> = {
  READY: { label: 'Awaiting data', className: 'bg-zinc-100 text-zinc-700 border-zinc-200' },
  DATA_READY: { label: 'Data ready', className: 'bg-sky-100 text-sky-800 border-sky-200' },
  ANALYZING: { label: 'Analyzing', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  INVESTIGATION_COMPLETE: { label: 'Investigation complete', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  NO_ISSUES_FOUND: { label: 'No issues found', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  ERROR: { label: 'Error', className: 'bg-red-100 text-red-800 border-red-200' },
};

export function StatusIndicator({ status, count }: StatusIndicatorProps) {
  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-3">
      <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium uppercase tracking-[0.12em] ${config.className}`}>
        {config.label}
      </span>
      {typeof count === 'number' && (
        <span className="text-sm text-zinc-500">{count} loaded</span>
      )}
    </div>
  );
}
