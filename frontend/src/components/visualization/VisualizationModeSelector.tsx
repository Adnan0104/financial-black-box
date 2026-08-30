"use client";

import React from 'react';

export type VisualizationMode = 'FLOW' | 'EVIDENCE' | 'DEBUG';

interface VisualizationModeSelectorProps {
  mode: VisualizationMode;
  onChange: (mode: VisualizationMode) => void;
}

export function VisualizationModeSelector({ mode, onChange }: VisualizationModeSelectorProps) {
  const modes: { id: VisualizationMode; label: string; description: string }[] = [
    {
      id: 'FLOW',
      label: 'Flow View',
      description: 'Transaction relationships & reference ledger flow',
    },
    {
      id: 'EVIDENCE',
      label: 'Evidence Chain',
      description: 'Chronological causal steps with semantic roles',
    },
    {
      id: 'DEBUG',
      label: 'Divergence Debug',
      description: 'Expected model vs observed state divergence',
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/90 p-1.5 backdrop-blur">
      {modes.map((m) => {
        const isActive = mode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onChange(m.id)}
            title={m.description}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              isActive
                ? 'bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-indigo-400' : 'bg-zinc-600'
              }`}
            />
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
