"use client";

import React from 'react';
import { Discrepancy } from '@/lib/api';

interface FindingsPanelProps {
  discrepancies: Discrepancy[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const severityStyles: Record<string, string> = {
  critical: 'border-rose-800/80 bg-rose-950/80 text-rose-300',
  high: 'border-orange-800/80 bg-orange-950/80 text-orange-300',
  medium: 'border-amber-800/80 bg-amber-950/80 text-amber-300',
  low: 'border-zinc-700 bg-zinc-800 text-zinc-300',
};

export function FindingsPanel({ discrepancies, selectedId, onSelect }: FindingsPanelProps) {
  if (!discrepancies.length) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/80 p-5 text-sm text-zinc-500">
        No discrepancies in the current analysis. Upload data and run investigation if this panel is still empty.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {discrepancies.map((discrepancy) => {
        const isSelected = discrepancy.id === selectedId;
        return (
          <button
            key={discrepancy.id}
            type="button"
            onClick={() => onSelect(discrepancy.id)}
            className={`w-full rounded-xl border p-4 text-left transition-all ${
              isSelected
                ? 'border-indigo-500 bg-zinc-900 text-white ring-1 ring-indigo-500/50 shadow-lg shadow-indigo-950/20'
                : 'border-zinc-800 bg-zinc-950/80 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900'
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                  severityStyles[discrepancy.severity] ?? 'border-zinc-700 bg-zinc-800 text-zinc-300'
                }`}
              >
                {discrepancy.severity}
              </span>
              <span
                className={`text-[10px] uppercase tracking-[0.12em] font-mono ${
                  isSelected ? 'text-indigo-300' : 'text-zinc-500'
                }`}
              >
                {discrepancy.type.replaceAll('_', ' ')}
              </span>
            </div>

            <h3 className={`text-sm font-semibold ${isSelected ? 'text-white' : 'text-zinc-100'}`}>
              {discrepancy.title}
            </h3>

            {discrepancy.reference && (
              <p className={`mt-1.5 font-mono text-xs ${isSelected ? 'text-zinc-300' : 'text-zinc-400'}`}>
                Ref: {discrepancy.reference}
              </p>
            )}

            <p className={`mt-2 text-xs leading-relaxed ${isSelected ? 'text-zinc-300' : 'text-zinc-400'}`}>
              {discrepancy.description}
            </p>

            {((discrepancy.expected_value !== null && discrepancy.expected_value !== undefined) ||
              (discrepancy.actual_value !== null && discrepancy.actual_value !== undefined)) && (
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-zinc-950/70 p-2.5 text-xs">
                {discrepancy.expected_value !== null && discrepancy.expected_value !== undefined && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Expected</div>
                    <div className="mt-0.5 font-mono font-medium text-emerald-400">
                      ${discrepancy.expected_value.toFixed(2)}
                    </div>
                  </div>
                )}
                {discrepancy.actual_value !== null && discrepancy.actual_value !== undefined && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-zinc-500">Actual</div>
                    <div className="mt-0.5 font-mono font-medium text-zinc-200">
                      ${discrepancy.actual_value.toFixed(2)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {discrepancy.difference !== null && discrepancy.difference !== undefined && (
              <div className="mt-2.5 flex items-center justify-between text-[11px]">
                <span className="text-zinc-500 uppercase tracking-wider">Calculated Delta</span>
                <span className="font-mono font-bold text-rose-400">
                  ${discrepancy.difference.toFixed(2)}
                </span>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
