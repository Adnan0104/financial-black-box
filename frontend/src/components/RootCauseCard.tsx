"use client";

import React from 'react';
import { RootCauseAnalysis } from '@/lib/api';

interface RootCauseCardProps {
  rootCause: RootCauseAnalysis | null | undefined;
}

export function RootCauseCard({ rootCause }: RootCauseCardProps) {
  if (!rootCause) return null;

  const confidencePercent = Math.round(rootCause.confidence * 100);
  const confidenceColor =
    rootCause.confidence >= 0.85
      ? 'text-emerald-400'
      : rootCause.confidence >= 0.70
      ? 'text-amber-400'
      : 'text-orange-400';

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
          Root Cause Hypothesis
        </h4>
        <span className={`font-mono text-xs font-bold ${confidenceColor}`}>
          {confidencePercent}% confidence
        </span>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3.5 space-y-2.5">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-zinc-500 mb-1">Hypothesis</p>
          <p className="text-xs font-semibold text-zinc-100 leading-snug">{rootCause.hypothesis}</p>
        </div>

        <div>
          <p className="text-[9px] uppercase tracking-wider text-zinc-500 mb-1">Deduction Reasoning</p>
          <p className="text-xs text-zinc-400 leading-relaxed">{rootCause.reasoning}</p>
        </div>

        <div className="pt-1">
          <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all ${
                rootCause.confidence >= 0.85
                  ? 'bg-emerald-500'
                  : rootCause.confidence >= 0.70
                  ? 'bg-amber-500'
                  : 'bg-orange-500'
              }`}
              style={{ width: `${confidencePercent}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
