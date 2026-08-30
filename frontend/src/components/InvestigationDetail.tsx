import { Discrepancy } from '@/lib/api';
import { RootCauseCard } from '@/components/RootCauseCard';
import { DivergencePointCard } from '@/components/DivergencePointCard';
import { EvidenceTrace } from '@/components/EvidenceTrace';
import { RecommendedAction } from '@/components/RecommendedAction';

interface InvestigationDetailProps {
  discrepancy: Discrepancy | null;
}

export function InvestigationDetail({ discrepancy }: InvestigationDetailProps) {
  if (!discrepancy) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm text-zinc-600">
        Select a finding to inspect the financial divergence, expected vs actual values, and the evidence trail.
      </div>
    );
  }

  const severityStyles: Record<string, string> = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-amber-100 text-amber-800 border-amber-200',
    low: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">Finding</p>
          <h3 className="mt-2 text-xl font-semibold text-zinc-900">{discrepancy.title}</h3>
        </div>
        <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${severityStyles[discrepancy.severity] ?? 'bg-zinc-100 text-zinc-700 border-zinc-200'}`}>
          {discrepancy.severity}
        </span>
      </div>

      {discrepancy.reference && (
        <div className="mb-4 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700">
          <span className="font-medium text-zinc-900">Reference:</span> {discrepancy.reference}
        </div>
      )}

      <div className="space-y-6">
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">What happened</h4>
          <p className="mt-2 text-sm leading-6 text-zinc-700">
            {discrepancy.investigation_explanation ?? discrepancy.description}
          </p>
        </section>

        {(discrepancy.expected_value !== null && discrepancy.expected_value !== undefined) ||
        (discrepancy.actual_value !== null && discrepancy.actual_value !== undefined) ||
        (discrepancy.difference !== null && discrepancy.difference !== undefined) ? (
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">Expected vs actual</h4>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              {discrepancy.expected_value !== null && discrepancy.expected_value !== undefined && (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">Expected</div>
                  <div className="mt-2 text-lg font-semibold text-zinc-900">{discrepancy.expected_value.toFixed(2)}</div>
                </div>
              )}
              {discrepancy.actual_value !== null && discrepancy.actual_value !== undefined && (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">Actual</div>
                  <div className="mt-2 text-lg font-semibold text-zinc-900">{discrepancy.actual_value.toFixed(2)}</div>
                </div>
              )}
              {discrepancy.difference !== null && discrepancy.difference !== undefined && (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">Difference</div>
                  <div className="mt-2 text-lg font-semibold text-zinc-900">{discrepancy.difference.toFixed(2)}</div>
                </div>
              )}
            </div>
          </section>
        ) : null}

        {/* Phase 3: Root Cause Analysis */}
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

        {(discrepancy.probable_cause || discrepancy.investigation?.probable_cause) && !discrepancy.investigation?.root_cause && (
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">Probable root cause</h4>
            <p className="mt-2 text-sm leading-6 text-zinc-700">
              {discrepancy.probable_cause ?? discrepancy.investigation?.probable_cause}
            </p>
          </section>
        )}

        {discrepancy.evidence && Object.keys(discrepancy.evidence).length > 0 && !discrepancy.investigation?.evidence_chain && (
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">Evidence</h4>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs text-zinc-100">
              {JSON.stringify(discrepancy.evidence, null, 2)}
            </pre>
          </section>
        )}

        {discrepancy.related_transaction_ids?.length > 0 && (
          <section>
            <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">Related transactions</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {discrepancy.related_transaction_ids.map((id) => (
                <span key={id} className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-700">{id}</span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
