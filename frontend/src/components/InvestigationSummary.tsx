"use client";

import React from 'react';
import { AnalysisSummary } from '@/lib/api';

interface InvestigationSummaryProps {
  summary: AnalysisSummary;
}

export function InvestigationSummary({ summary }: InvestigationSummaryProps) {
  return (
    <>
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Transactions Analyzed</p>
        <p className="mt-1 text-2xl font-bold font-mono text-white">{summary.transactions_analyzed}</p>
      </div>
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Discrepancies Found</p>
        <p className="mt-1 text-2xl font-bold font-mono text-rose-400">{summary.discrepancies_found}</p>
      </div>
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">High / Critical</p>
        <p className="mt-1 text-2xl font-bold font-mono text-orange-400">{summary.critical + summary.high}</p>
      </div>
      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Medium / Low</p>
        <p className="mt-1 text-2xl font-bold font-mono text-amber-400">{summary.medium + summary.low}</p>
      </div>
    </>
  );
}
