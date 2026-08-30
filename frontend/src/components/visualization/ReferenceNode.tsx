"use client";

import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

export interface ReferenceNodeData {
  reference: string;
  transactionCount: number;
  totalCredit: number;
  totalDebit: number;
  currency: string;
  [key: string]: unknown;
}

function ReferenceNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as unknown as ReferenceNodeData;
  const { reference, transactionCount, totalCredit, totalDebit, currency } = nodeData;
  const net = totalCredit - totalDebit;

  return (
    <div
      className={`relative min-w-[220px] rounded-xl border bg-zinc-900/90 p-3 shadow-lg backdrop-blur transition-all ${
        selected
          ? 'border-indigo-400 ring-2 ring-indigo-400/50'
          : 'border-zinc-700/80 hover:border-zinc-500'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-indigo-400"
      />
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-indigo-400"
      />

      <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-indigo-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
            REFERENCE CHANNEL
          </span>
        </div>
        <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[9px] font-mono text-zinc-400">
          {transactionCount} txns
        </span>
      </div>

      <div className="mt-2">
        <p className="font-mono text-xs font-semibold text-zinc-100 truncate">
          {reference || '(No Reference)'}
        </p>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-zinc-950/60 p-2 text-[10px]">
        <div>
          <span className="text-zinc-500 block uppercase tracking-wider">Credits</span>
          <span className="font-mono font-medium text-emerald-400">
            +${totalCredit.toFixed(2)}
          </span>
        </div>
        <div>
          <span className="text-zinc-500 block uppercase tracking-wider">Debits</span>
          <span className="font-mono font-medium text-zinc-200">
            -${totalDebit.toFixed(2)}
          </span>
        </div>
        <div className="col-span-2 pt-1 border-t border-zinc-800/80 flex items-center justify-between">
          <span className="text-zinc-500 uppercase tracking-wider">Net Movement</span>
          <span
            className={`font-mono font-bold ${
              Math.abs(net) <= 0.01
                ? 'text-zinc-400'
                : net > 0
                ? 'text-emerald-400'
                : 'text-rose-400'
            }`}
          >
            {net >= 0 ? '+' : ''}${net.toFixed(2)} {currency}
          </span>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-indigo-400"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-indigo-400"
      />
    </div>
  );
}

export const ReferenceNode = memo(ReferenceNodeComponent);
