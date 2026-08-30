"use client";

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

export interface AnalyticalNodeData {
  title: string;
  description: string;
  expectedType?: string;
  expectedAmount?: number;
  currency?: string;
  status: 'missing' | 'drift' | 'mismatch' | 'hypothesis';
  reasoning?: string;
  confidence?: number;
  [key: string]: unknown;
}

const statusThemes: Record<
  string,
  { border: string; badgeBg: string; badgeText: string; dot: string; title: string }
> = {
  missing: {
    border: 'border-dashed border-amber-500/80 bg-amber-950/20 ring-1 ring-amber-500/30',
    badgeBg: 'bg-amber-950 border-amber-800',
    badgeText: 'text-amber-400',
    dot: 'bg-amber-400',
    title: 'EXPECTED COUNTERPART (MISSING)',
  },
  drift: {
    border: 'border-dashed border-rose-500/80 bg-rose-950/20 ring-1 ring-rose-500/30',
    badgeBg: 'bg-rose-950 border-rose-800',
    badgeText: 'text-rose-400',
    dot: 'bg-rose-400',
    title: 'BALANCE DRIFT STATE',
  },
  mismatch: {
    border: 'border-dashed border-orange-500/80 bg-orange-950/20 ring-1 ring-orange-500/30',
    badgeBg: 'bg-orange-950 border-orange-800',
    badgeText: 'text-orange-400',
    dot: 'bg-orange-400',
    title: 'AMOUNT CONFLICT STATE',
  },
  hypothesis: {
    border: 'border-dashed border-purple-500/80 bg-purple-950/20 ring-1 ring-purple-500/30',
    badgeBg: 'bg-purple-950 border-purple-800',
    badgeText: 'text-purple-400',
    dot: 'bg-purple-400',
    title: 'ROOT CAUSE HYPOTHESIS',
  },
};

function AnalyticalNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as AnalyticalNodeData;
  const { title, description, expectedType, expectedAmount, currency, status, confidence } = nodeData;

  const theme = statusThemes[status] || statusThemes.missing;

  return (
    <div
      className={`relative min-w-[250px] max-w-[290px] rounded-xl p-3.5 shadow-xl backdrop-blur transition-all ${
        theme.border
      } ${selected ? 'ring-2 ring-zinc-300' : ''}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-amber-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-amber-400"
      />

      {/* Analytical Marker Banner */}
      <div className="flex items-center justify-between gap-2 mb-2 pb-1.5 border-b border-zinc-800/80">
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${theme.dot} animate-ping`} />
          <span className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${theme.badgeBg} ${theme.badgeText}`}>
            ANALYTICAL STATE
          </span>
        </div>
        {confidence !== undefined && (
          <span className="text-[10px] font-semibold text-zinc-400">
            {Math.round(confidence * 100)}% conf
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <h4 className="text-xs font-semibold text-zinc-200">{title}</h4>
        <p className="text-[11px] text-zinc-400 leading-relaxed">{description}</p>
      </div>

      {(expectedAmount !== undefined || expectedType) && (
        <div className="mt-2.5 rounded-lg bg-zinc-950/70 p-2 text-[10px] space-y-1">
          <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">
            Expected Invariant
          </div>
          <div className="flex items-center justify-between text-zinc-300">
            <span>Type: <strong className="uppercase text-amber-300">{expectedType || 'N/A'}</strong></span>
            {expectedAmount !== undefined && (
              <span className="font-mono font-bold text-emerald-400">
                ${expectedAmount.toFixed(2)} {currency || ''}
              </span>
            )}
          </div>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-amber-400"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-amber-400"
      />
    </div>
  );
}

export const AnalyticalNode = memo(AnalyticalNodeComponent);
