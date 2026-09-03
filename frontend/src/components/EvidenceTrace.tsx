"use client";

import React from 'react';
import { EvidenceEvent } from '@/lib/api';

interface EvidenceTraceProps {
  evidenceChain: EvidenceEvent[] | null | undefined;
}

const roleLabels: Record<string, string> = {
  expected: 'Expected',
  observed: 'Observed',
  conflicting: 'Conflicting',
  duplicate: 'Duplicate',
  missing_counterpart: 'Missing',
  divergence_point: 'Divergence',
  original: 'Original',
};

const roleColors: Record<string, string> = {
  expected: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80',
  observed: 'bg-sky-950/60 text-sky-300 border-sky-800/80',
  conflicting: 'bg-red-950/60 text-red-300 border-red-800/80',
  duplicate: 'bg-orange-950/60 text-orange-300 border-orange-800/80',
  missing_counterpart: 'bg-amber-950/60 text-amber-300 border-amber-800/80',
  divergence_point: 'bg-red-950/70 text-red-300 border-red-700',
  original: 'bg-zinc-900 text-zinc-300 border-zinc-700',
};

export function EvidenceTrace({ evidenceChain }: EvidenceTraceProps) {
  if (!evidenceChain || evidenceChain.length === 0) {
    return null;
  }

  return (
    <section className="space-y-2.5">
      <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
        Evidence Chain ({evidenceChain.length} Events)
      </h4>

      <div className="space-y-2">
        {evidenceChain.map((event, idx) => {
          const roleColor = roleColors[event.role] || roleColors.observed;
          const roleLabel = roleLabels[event.role] || event.role;
          const timestamp = new Date(event.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });

          return (
            <div key={`${event.transaction_id}-${idx}`} className="relative">
              {/* Connector line */}
              {idx < evidenceChain.length - 1 && (
                <div className="absolute left-4 top-7 w-0.5 h-6 bg-zinc-800" />
              )}

              {/* Event card */}
              <div className="relative pl-9">
                {/* Dot */}
                <div
                  className={`absolute left-2.5 top-3 w-3 h-3 rounded-full -translate-x-1/2 ${
                    event.role === 'divergence_point' || event.role === 'conflicting'
                      ? 'bg-red-500 ring-4 ring-red-950'
                      : 'bg-zinc-600 ring-2 ring-zinc-900'
                  }`}
                />

                <div className={`rounded-xl border p-3 text-xs ${roleColor}`}>
                  <div className="flex items-start justify-between gap-3 mb-1.5">
                    <div className="font-mono font-bold text-zinc-100">{event.transaction_id}</div>
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-950/60 border border-zinc-800">
                      {roleLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] opacity-90">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] uppercase tracking-wider text-zinc-400">Time:</span>
                      <span className="font-mono">{timestamp}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] uppercase tracking-wider text-zinc-400">Type:</span>
                      <span className="uppercase font-semibold">{event.transaction_type}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] uppercase tracking-wider text-zinc-400">Amount:</span>
                      <span className="font-mono font-bold">${event.amount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] uppercase tracking-wider text-zinc-400">Ref:</span>
                      <span className="font-mono truncate max-w-[90px]">{event.reference}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
