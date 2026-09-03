"use client";

import React from 'react';
import { DivergenceInfo } from '@/lib/api';

interface DivergencePointCardProps {
  divergence: DivergenceInfo | null | undefined;
}

export function DivergencePointCard({ divergence }: DivergencePointCardProps) {
  if (!divergence) return null;

  const timestamp = divergence.timestamp
    ? new Date(divergence.timestamp).toLocaleString()
    : 'Unknown timestamp';

  return (
    <section className="space-y-2.5">
      <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
        First Divergence Point
      </h4>

      <div className="rounded-xl border border-red-900/80 bg-red-950/30 p-3.5 space-y-2 text-xs">
        {divergence.transaction_id && (
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10px] uppercase tracking-wider text-red-400 font-semibold">
              Trigger Transaction
            </span>
            <span className="font-mono font-bold text-red-200">
              {divergence.transaction_id}
            </span>
          </div>
        )}

        {divergence.timestamp && (
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[10px] uppercase tracking-wider text-red-400 font-semibold">
              Observed Time
            </span>
            <span className="font-mono text-[11px] text-red-300/90">
              {timestamp}
            </span>
          </div>
        )}

        <div className="pt-1.5 border-t border-red-900/60">
          <span className="text-[10px] uppercase tracking-wider text-red-400 font-semibold block mb-0.5">
            Divergence Description
          </span>
          <p className="text-red-200/90 leading-relaxed text-[11px] font-medium">
            {divergence.description}
          </p>
        </div>
      </div>
    </section>
  );
}
