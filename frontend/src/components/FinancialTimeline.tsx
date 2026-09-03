"use client";

import React from 'react';
import { Discrepancy } from '@/lib/api';

interface FinancialTimelineProps {
  discrepancy: Discrepancy | null;
}

export function FinancialTimeline({ discrepancy }: FinancialTimelineProps) {
  const events = discrepancy?.timeline ?? [];

  if (!discrepancy || events.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/80 p-6 text-xs text-zinc-500 text-center">
        {discrepancy
          ? 'No verified timeline events exist for this finding.'
          : 'Select a finding to inspect its chronological transaction sequence.'}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-xl backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Financial Timeline
          </p>
          <h3 className="mt-1 text-base font-semibold text-white">
            Related Transaction Sequence ({events.length} events)
          </h3>
        </div>
        <span className="font-mono text-xs text-zinc-400">
          Ref: {discrepancy.reference || 'N/A'}
        </span>
      </div>

      <div className="relative pl-6">
        <div className="absolute left-2.5 top-0 h-full w-px bg-zinc-800" />
        {events.map((event, index) => (
          <div key={`${event.id}-${event.timestamp}-${index}`} className="relative mb-3.5 last:mb-0">
            <div
              className={`absolute -left-[18px] top-2 h-3.5 w-3.5 rounded-full border-2 ${
                event.is_divergence_point
                  ? 'border-red-500 bg-red-500 ring-4 ring-red-950'
                  : 'border-zinc-700 bg-zinc-900'
              }`}
            />
            <div
              className={`rounded-xl border p-3 text-xs transition-all ${
                event.is_divergence_point
                  ? 'border-red-800/80 bg-red-950/30'
                  : 'border-zinc-800 bg-zinc-950/80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono font-bold text-zinc-100">{event.id}</div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                      event.type.toLowerCase() === 'credit'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-rose-950 text-rose-400 border border-rose-800'
                    }`}
                  >
                    {event.type}
                  </span>
                  {event.is_divergence_point && (
                    <span className="rounded bg-red-950 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-red-300 border border-red-800">
                      Divergence
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
                <span className="font-mono">
                  {new Date(event.timestamp).toLocaleString()}
                </span>
                <span>•</span>
                <span className="font-mono font-bold text-zinc-200">
                  ${event.amount.toFixed(2)} {event.currency || ''}
                </span>
                <span>•</span>
                <span className="font-mono text-zinc-500">{event.reference}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
