"use client";

import React, { useState } from 'react';

export function GraphLegend() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/90 p-2.5 shadow-xl backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 hover:text-zinc-200"
        >
          <span className="h-2 w-2 rounded-full bg-zinc-500" />
          <span>Graph Legend</span>
          <span className="text-[9px] text-zinc-500">[{isOpen ? 'Hide' : 'Show'}]</span>
        </button>

        {/* Mini quick summary when collapsed */}
        {!isOpen && (
          <div className="flex items-center gap-2 text-[10px] text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Credit
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Debit
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> Divergence
            </span>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-zinc-800 pt-2.5 text-[11px] sm:grid-cols-3">
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/20 border border-emerald-500" />
            <span>Credit Transaction</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/20 border border-rose-500" />
            <span>Debit Transaction</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-950 border border-red-500 ring-1 ring-red-500" />
            <span>Divergence Point</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-500/20 border border-sky-500" />
            <span>Observed Role</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-orange-500/20 border border-orange-500" />
            <span>Duplicate Role</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/20 border border-dashed border-amber-500" />
            <span>Analytical State</span>
          </div>
        </div>
      )}
    </div>
  );
}
