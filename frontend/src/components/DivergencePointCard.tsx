import { DivergenceInfo } from '@/lib/api';

interface DivergencePointCardProps {
  divergence: DivergenceInfo | null | undefined;
}

export function DivergencePointCard({ divergence }: DivergencePointCardProps) {
  if (!divergence) return null;

  const timestamp = divergence.timestamp ? new Date(divergence.timestamp).toLocaleString() : 'Unknown time';

  return (
    <section className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
        First Divergence Point
      </h4>

      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <div className="space-y-3">
          {divergence.transaction_id && (
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-red-700 mb-1">Transaction</p>
              <p className="text-sm font-mono font-semibold text-red-900">{divergence.transaction_id}</p>
            </div>
          )}

          {divergence.timestamp && (
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-red-700 mb-1">When</p>
              <p className="text-sm text-red-900">{timestamp}</p>
            </div>
          )}

          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-red-700 mb-1">What Changed</p>
            <p className="text-sm text-red-900">{divergence.description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
