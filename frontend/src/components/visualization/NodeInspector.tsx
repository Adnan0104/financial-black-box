"use client";

import React from 'react';
import { TransactionNodeData } from './TransactionNode';
import { ReferenceNodeData } from './ReferenceNode';
import { AnalyticalNodeData } from './AnalyticalNode';

export type InspectedNodeData =
  | { type: 'transaction'; data: TransactionNodeData }
  | { type: 'reference'; data: ReferenceNodeData }
  | { type: 'analytical'; data: AnalyticalNodeData };

interface NodeInspectorProps {
  inspectedNode: InspectedNodeData | null;
  onClose: () => void;
}

export function NodeInspector({ inspectedNode, onClose }: NodeInspectorProps) {
  if (!inspectedNode) return null;

  return (
    <div className="absolute right-4 top-4 z-20 w-80 max-w-[calc(100%-2rem)] rounded-2xl border border-zinc-700/80 bg-zinc-900/95 p-4 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-right-4 duration-200">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          {inspectedNode.type === 'transaction' && (
            <span className="rounded bg-emerald-950 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300 border border-emerald-800">
              REAL TRANSACTION DATA
            </span>
          )}
          {inspectedNode.type === 'reference' && (
            <span className="rounded bg-indigo-950 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-300 border border-indigo-800">
              REFERENCE RELATIONSHIP
            </span>
          )}
          {inspectedNode.type === 'analytical' && (
            <span className="rounded bg-amber-950 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300 border border-amber-800">
              INVESTIGATION ANALYSIS
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition"
          aria-label="Close inspector"
        >
          ✕
        </button>
      </div>

      {inspectedNode.type === 'transaction' && (
        <div className="space-y-3 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">
              Transaction ID
            </span>
            <span className="font-mono text-sm font-bold text-zinc-100">
              {inspectedNode.data.transaction.id}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-zinc-950/60 p-2.5">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">
                Type
              </span>
              <span className="font-semibold uppercase text-zinc-200">
                {inspectedNode.data.transaction.type}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">
                Amount
              </span>
              <span className="font-mono font-bold text-emerald-400">
                ${inspectedNode.data.transaction.amount.toFixed(2)}{' '}
                {inspectedNode.data.transaction.currency}
              </span>
            </div>
            <div className="col-span-2 pt-2 border-t border-zinc-800/80">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">
                Reference
              </span>
              <span className="font-mono text-zinc-300">
                {inspectedNode.data.transaction.reference}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 block">
                Timestamp (ISO)
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                {inspectedNode.data.transaction.timestamp}
              </span>
            </div>
          </div>

          {inspectedNode.data.role && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 p-2.5">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">
                Investigation Semantic Role
              </span>
              <span className="inline-flex rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-300">
                {inspectedNode.data.role}
              </span>
            </div>
          )}

          {inspectedNode.data.isDivergence && (
            <div className="rounded-lg border border-red-800/80 bg-red-950/30 p-2.5 text-red-300">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block mb-1">
                First Divergence Point
              </span>
              <p className="text-[11px] text-red-200/90 leading-relaxed">
                This transaction marks where the financial state deviated from expected invariants.
              </p>
            </div>
          )}
        </div>
      )}

      {inspectedNode.type === 'reference' && (
        <div className="space-y-3 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-zinc-500 block mb-1">
              Reference Group
            </span>
            <span className="font-mono text-sm font-bold text-indigo-300">
              {inspectedNode.data.reference}
            </span>
          </div>

          <div className="space-y-2 rounded-lg bg-zinc-950/60 p-2.5">
            <div className="flex justify-between">
              <span className="text-zinc-500">Total Records</span>
              <span className="font-mono text-zinc-200">{inspectedNode.data.transactionCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Credits Sum</span>
              <span className="font-mono text-emerald-400">+${inspectedNode.data.totalCredit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Debits Sum</span>
              <span className="font-mono text-rose-400">-${inspectedNode.data.totalDebit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-1 border-t border-zinc-800 font-bold">
              <span className="text-zinc-400">Net Movement</span>
              <span className="font-mono text-zinc-100">
                ${(inspectedNode.data.totalCredit - inspectedNode.data.totalDebit).toFixed(2)} {inspectedNode.data.currency}
              </span>
            </div>
          </div>
        </div>
      )}

      {inspectedNode.type === 'analytical' && (
        <div className="space-y-3 text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-amber-500 block mb-1">
              Analytical State Title
            </span>
            <span className="text-sm font-semibold text-zinc-100">
              {inspectedNode.data.title}
            </span>
          </div>

          <div className="rounded-lg bg-zinc-950/60 p-2.5 text-zinc-300 leading-relaxed text-[11px]">
            {inspectedNode.data.description}
          </div>

          {inspectedNode.data.confidence !== undefined && (
            <div className="flex items-center justify-between rounded-lg border border-zinc-800 p-2 text-[11px]">
              <span className="text-zinc-500 uppercase tracking-wider">Detection Confidence</span>
              <span className="font-bold text-emerald-400">
                {Math.round(inspectedNode.data.confidence * 100)}%
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
