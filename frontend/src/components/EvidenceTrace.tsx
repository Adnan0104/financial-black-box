import { EvidenceEvent } from '@/lib/api';

interface EvidenceTraceProps {
  evidenceChain: EvidenceEvent[] | null | undefined;
}

const roleLabels: Record<string, string> = {
  expected: 'Expected',
  observed: 'Observed',
  conflicting: 'Conflicting',
  duplicate: 'Duplicate',
  missing_counterpart: 'Missing',
  divergence_point: 'Divergence',
  original: 'Original',
};

const roleColors: Record<string, string> = {
  expected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  observed: 'bg-blue-50 text-blue-700 border-blue-200',
  conflicting: 'bg-red-50 text-red-700 border-red-200',
  duplicate: 'bg-orange-50 text-orange-700 border-orange-200',
  missing_counterpart: 'bg-amber-50 text-amber-700 border-amber-200',
  divergence_point: 'bg-red-50 text-red-700 border-red-200',
  original: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export function EvidenceTrace({ evidenceChain }: EvidenceTraceProps) {
  if (!evidenceChain || evidenceChain.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
        Evidence Chain
      </h4>

      <div className="space-y-2">
        {evidenceChain.map((event, idx) => {
          const roleColor = roleColors[event.role] || roleColors.observed;
          const roleLabel = roleLabels[event.role] || event.role;
          const timestamp = new Date(event.timestamp).toLocaleTimeString();

          return (
            <div key={`${event.transaction_id}-${idx}`} className="relative">
              {/* Connector line */}
              {idx < evidenceChain.length - 1 && (
                <div className="absolute left-6 top-8 w-0.5 h-6 bg-zinc-300" />
              )}

              {/* Event */}
              <div className="relative pl-14">
                {/* Dot */}
                <div
                  className={`absolute -left-[13px] top-2 w-3 h-3 rounded-full ${
                    event.role === 'divergence_point' || event.role === 'conflicting'
                      ? 'bg-red-500 border-2 border-red-300'
                      : 'bg-white border-2 border-zinc-400'
                  }`}
                />

                {/* Card */}
                <div className={`rounded-lg border p-3 text-sm ${roleColor}`}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="font-mono font-semibold">{event.transaction_id}</div>
                    <div className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap">
                      {roleLabel}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="opacity-70 text-[11px] uppercase tracking-wider">Time</div>
                      <div className="font-mono">{timestamp}</div>
                    </div>
                    <div>
                      <div className="opacity-70 text-[11px] uppercase tracking-wider">Type</div>
                      <div className="capitalize font-medium">{event.transaction_type}</div>
                    </div>
                    <div>
                      <div className="opacity-70 text-[11px] uppercase tracking-wider">Amount</div>
                      <div className="font-mono">{event.amount.toFixed(2)}</div>
                    </div>
                    <div>
                      <div className="opacity-70 text-[11px] uppercase tracking-wider">Ref</div>
                      <div className="font-mono">{event.reference}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
