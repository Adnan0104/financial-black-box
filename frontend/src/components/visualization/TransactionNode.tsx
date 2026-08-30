"use client";

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Transaction } from '@/lib/api';

export interface TransactionNodeData {
  transaction: Transaction;
  role?: string;
  isDivergence?: boolean;
  stepNumber?: number;
  label?: string;
  sublabel?: string;
  [key: string]: unknown;
}

const roleStyles: Record<string, { bg: string; text: string; border: string; label: string }> = {
  original: { bg: 'bg-zinc-800', text: 'text-zinc-300', border: 'border-zinc-700', label: 'Original' },
  duplicate: { bg: 'bg-orange-950/80', text: 'text-orange-300', border: 'border-orange-600', label: 'Duplicate' },
  expected: { bg: 'bg-emerald-950/80', text: 'text-emerald-300', border: 'border-emerald-600', label: 'Expected' },
  observed: { bg: 'bg-sky-950/80', text: 'text-sky-300', border: 'border-sky-600', label: 'Observed' },
  conflicting: { bg: 'bg-red-950/80', text: 'text-red-300', border: 'border-red-600', label: 'Conflicting' },
  missing_counterpart: { bg: 'bg-amber-950/80', text: 'text-amber-300', border: 'border-amber-600', label: 'Missing' },
  divergence_point: { bg: 'bg-red-950/90', text: 'text-red-300', border: 'border-red-500', label: 'Divergence' },
};

function TransactionNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as TransactionNodeData;
  const { transaction, role, isDivergence, stepNumber, label } = nodeData;

  const isCredit = transaction.type.toLowerCase() === 'credit';
  const roleStyle = role ? roleStyles[role] : null;

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-xl border bg-zinc-900/95 p-3.5 shadow-xl backdrop-blur transition-all duration-200 ${
        isDivergence
          ? 'border-red-500 ring-2 ring-red-500/50 shadow-red-950/50'
          : selected
          ? 'border-zinc-300 ring-2 ring-zinc-400 shadow-zinc-900/80'
          : 'border-zinc-800 hover:border-zinc-700 hover:shadow-2xl'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-zinc-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-zinc-400"
      />

      {/* Header with Type & Divergence badge */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          {stepNumber !== undefined && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-800 text-[10px] font-bold text-zinc-300">
              {stepNumber}
            </span>
          )}
          <span
            className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isCredit
                ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                : 'bg-rose-950/80 text-rose-400 border border-rose-800/60'
            }`}
          >
            {isCredit ? 'CREDIT' : 'DEBIT'}
          </span>
          {label && (
            <span className="text-[10px] font-medium text-zinc-400 truncate max-w-[100px]">
              {label}
            </span>
          )}
        </div>

        {isDivergence && (
          <span className="inline-flex items-center gap-1 rounded-md bg-red-950 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400 border border-red-800 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            DIVERGENCE
          </span>
        )}
      </div>

      {/* Transaction ID & Amount */}
      <div className="space-y-1 my-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-zinc-200 truncate">
            {transaction.id}
          </span>
          <span
            className={`font-mono text-sm font-bold ${
              isCredit ? 'text-emerald-400' : 'text-zinc-100'
            }`}
          >
            {isCredit ? '+' : '-'}${transaction.amount.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="truncate max-w-[140px] font-mono text-[10px] text-zinc-500">
            Ref: {transaction.reference}
          </span>
          <span className="text-[10px] font-medium text-zinc-500">
            {transaction.currency}
          </span>
        </div>
      </div>

      {/* Timestamp & Role Footer */}
      <div className="mt-2.5 pt-2 border-t border-zinc-800/80 flex items-center justify-between gap-1 text-[10px] text-zinc-400">
        <span className="truncate">
          {new Date(transaction.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </span>
        {roleStyle && (
          <span
            className={`inline-flex items-center rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider border ${roleStyle.bg} ${roleStyle.text} ${roleStyle.border}`}
          >
            {roleStyle.label}
          </span>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-zinc-400"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-zinc-400"
      />
    </div>
  );
}

export const TransactionNode = memo(TransactionNodeComponent);
