"use client";

import React from 'react';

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

const statusConfig: Record<InvestigationStatus, { label: string; className: string; dot: string }> = {
  READY: {
    label: 'Awaiting data',
    className: 'bg-zinc-900 text-zinc-400 border-zinc-800',
    dot: 'bg-zinc-500',
  },
  DATA_READY: {
    label: 'Data ready for analysis',
    className: 'bg-sky-950/80 text-sky-300 border-sky-800',
    dot: 'bg-sky-400 animate-pulse',
  },
  ANALYZING: {
    label: 'Investigation in progress',
    className: 'bg-amber-950/80 text-amber-300 border-amber-800',
    dot: 'bg-amber-400 animate-ping',
  },
  INVESTIGATION_COMPLETE: {
    label: 'Investigation Complete',
    className: 'bg-emerald-950/80 text-emerald-300 border-emerald-800',
    dot: 'bg-emerald-400',
  },
  NO_ISSUES_FOUND: {
    label: 'Reconciled (No Issues)',
    className: 'bg-emerald-950/80 text-emerald-300 border-emerald-800',
    dot: 'bg-emerald-400',
  },
  ERROR: {
    label: 'Investigation Error',
    className: 'bg-rose-950/80 text-rose-300 border-rose-800',
    dot: 'bg-rose-400 animate-pulse',
  },
};

export function StatusIndicator({ status, count }: StatusIndicatorProps) {
  const config = statusConfig[status] || statusConfig.READY;

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${config.className}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
        {config.label}
      </span>
      {typeof count === 'number' && count > 0 && (
        <span className="text-xs font-mono text-zinc-400">
          {count} transactions
        </span>
      )}
    </div>
  );
}
