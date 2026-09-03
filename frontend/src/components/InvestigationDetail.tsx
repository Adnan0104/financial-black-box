"use client";

import React from 'react';
import { Discrepancy } from '@/lib/api';
import { RootCauseCard } from '@/components/RootCauseCard';
import { DivergencePointCard } from '@/components/DivergencePointCard';
import { EvidenceTrace } from '@/components/EvidenceTrace';
import { RecommendedAction } from '@/components/RecommendedAction';

interface InvestigationDetailProps {
  discrepancy: Discrepancy | null;
}

const severityStyles: Record<string, string> = {
  critical: 'border-rose-800/80 bg-rose-950/80 text-rose-300',
  high: 'border-orange-800/80 bg-orange-950/80 text-orange-300',
  medium: 'border-amber-800/80 bg-amber-950/80 text-amber-300',
  low: 'border-zinc-700 bg-zinc-800 text-zinc-300',
};

export function InvestigationDetail({ discrepancy }: InvestigationDetailProps) {
  if (!discrepancy) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/80 p-6 text-xs text-zinc-500 text-center">
        Select a finding on the left to inspect the financial divergence, expected vs actual values, and verified evidence trail.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-5 shadow-xl space-y-5 backdrop-blur">
      <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-3.5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Selected Finding Details
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">{discrepancy.title}</h3>
          <p className="mt-0.5 font-mono text-xs text-indigo-400">
            {discrepancy.id} • {discrepancy.reference ? `Ref: ${discrepancy.reference}` : 'Unreferenced'}
          </p>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            severityStyles[discrepancy.severity] ?? 'border-zinc-700 bg-zinc-800 text-zinc-300'
          }`}
        >
          {discrepancy.severity}
        </span>
      </div>

      <div className="space-y-4 text-xs">
        {/* Explanation */}
        <section>
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
            What Happened
          </h4>
          <p className="text-xs leading-relaxed text-zinc-300 rounded-xl bg-zinc-950/70 p-3 border border-zinc-800/80">
            {discrepancy.investigation_explanation ?? discrepancy.description}
          </p>
        </section>

        {/* Expected vs Actual */}
        {((discrepancy.expected_value !== null && discrepancy.expected_value !== undefined) ||
          (discrepancy.actual_value !== null && discrepancy.actual_value !== undefined) ||
          (discrepancy.difference !== null && discrepancy.difference !== undefined)) && (
          <section>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
              Expected vs Observed Ledger State
            </h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {discrepancy.expected_value !== null && discrepancy.expected_value !== undefined && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3">
                  <div className="text-[9px] uppercase tracking-wider text-zinc-500">Expected Value</div>
                  <div className="mt-1 font-mono text-sm font-bold text-emerald-400">
                    ${discrepancy.expected_value.toFixed(2)}
                  </div>
                </div>
              )}
              {discrepancy.actual_value !== null && discrepancy.actual_value !== undefined && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-950/80 p-3">
                  <div className="text-[9px] uppercase tracking-wider text-zinc-500">Observed Value</div>
                  <div className="mt-1 font-mono text-sm font-bold text-zinc-100">
                    ${discrepancy.actual_value.toFixed(2)}
                  </div>
                </div>
              )}
              {discrepancy.difference !== null && discrepancy.difference !== undefined && (
                <div className="rounded-xl border border-rose-900/60 bg-rose-950/30 p-3">
                  <div className="text-[9px] uppercase tracking-wider text-rose-400 font-semibold">
                    Net Delta
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-rose-300">
                    ${discrepancy.difference.toFixed(2)}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Phase 3: Root Cause Card */}
        {discrepancy.investigation?.root_cause && (
          <RootCauseCard rootCause={discrepancy.investigation.root_cause} />
        )}

        {/* Phase 3: First Divergence Point */}
        {discrepancy.investigation?.divergence && (
          <DivergencePointCard divergence={discrepancy.investigation.divergence} />
        )}

        {/* Phase 3: Evidence Chain */}
        {discrepancy.investigation?.evidence_chain && (
          <EvidenceTrace evidenceChain={discrepancy.investigation.evidence_chain} />
        )}

        {/* Phase 3: Recommended Action */}
        {discrepancy.investigation?.recommended_action && (
          <RecommendedAction action={discrepancy.investigation.recommended_action} />
        )}

        {/* Related Transactions Badge List */}
        {discrepancy.related_transaction_ids?.length > 0 && (
          <section className="pt-2 border-t border-zinc-800">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
              Related Transactions ({discrepancy.related_transaction_ids.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {discrepancy.related_transaction_ids.map((id) => (
                <span
                  key={id}
                  className="rounded-lg bg-zinc-950 border border-zinc-800 px-2 py-1 font-mono text-[10px] text-zinc-300"
                >
                  {id}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
