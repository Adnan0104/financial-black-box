import { Discrepancy } from '@/lib/api';

interface DiscrepancyCardProps {
  discrepancy: Discrepancy;
  isSelected: boolean;
  onSelect: (id: string) => void;
  relatedTransactionIds: Set<string>;
}

const severityStyles: Record<string, string> = {
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-amber-100 text-amber-800',
  low: 'bg-zinc-100 text-zinc-700',
};

export function DiscrepancyCard({ discrepancy, isSelected, onSelect, relatedTransactionIds }: DiscrepancyCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(discrepancy.id)}
      className={`w-full rounded-lg border p-4 text-left transition-colors ${isSelected ? 'border-zinc-800 bg-zinc-50' : 'border-zinc-200 bg-white hover:bg-zinc-50'}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className={`rounded-full px-2 py-1 text-xs font-medium uppercase ${severityStyles[discrepancy.severity] || 'bg-zinc-100 text-zinc-700'}`}>
          {discrepancy.severity}
        </span>
        <span className="text-xs text-zinc-500">{discrepancy.type}</span>
      </div>

      <h4 className="text-lg font-semibold text-zinc-900">{discrepancy.title}</h4>
      <div className="mt-2 space-y-2 text-sm text-zinc-700">
        {discrepancy.reference && (
          <p><span className="font-medium">Reference:</span> {discrepancy.reference}</p>
        )}
        {discrepancy.expected_value !== null && discrepancy.expected_value !== undefined && (
          <p><span className="font-medium">Expected:</span> {discrepancy.expected_value.toFixed(2)}</p>
        )}
        {discrepancy.actual_value !== null && discrepancy.actual_value !== undefined && (
          <p><span className="font-medium">Observed:</span> {discrepancy.actual_value.toFixed(2)}</p>
        )}
        {discrepancy.difference !== null && discrepancy.difference !== undefined && (
          <p><span className="font-medium">Difference:</span> {discrepancy.difference.toFixed(2)}</p>
        )}
        {discrepancy.first_divergence && (
          <p className="font-medium text-zinc-900">First divergence detected</p>
        )}
      </div>

      <p className="mt-3 text-sm text-zinc-600">{discrepancy.description}</p>

      {relatedTransactionIds.size > 0 && (
        <div className="mt-3">
          <p className="text-xs uppercase tracking-wider text-zinc-500">Related transactions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[...relatedTransactionIds].map((txnId) => (
              <span key={txnId} className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-700">{txnId}</span>
            ))}
          </div>
        </div>
      )}
    </button>
  );
}
