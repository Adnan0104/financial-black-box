import { Discrepancy } from '@/lib/api';

interface FindingsPanelProps {
  discrepancies: Discrepancy[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const severityStyles: Record<string, string> = {
  critical: 'border-red-200 bg-red-50 text-red-700',
  high: 'border-orange-200 bg-orange-50 text-orange-700',
  medium: 'border-amber-200 bg-amber-50 text-amber-700',
  low: 'border-zinc-200 bg-zinc-50 text-zinc-700',
};

export function FindingsPanel({ discrepancies, selectedId, onSelect }: FindingsPanelProps) {
  if (!discrepancies.length) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm text-zinc-600">
        No findings detected in the current dataset.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {discrepancies.map((discrepancy) => {
        const isSelected = discrepancy.id === selectedId;
        return (
          <button
            key={discrepancy.id}
            type="button"
            onClick={() => onSelect(discrepancy.id)}
            className={`w-full rounded-xl border p-4 text-left transition-all ${
              isSelected
                ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm'
                : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50'
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${severityStyles[discrepancy.severity] ?? 'border-zinc-200 bg-zinc-50 text-zinc-700'}`}>
                {discrepancy.severity}
              </span>
              <span className={`text-[10px] uppercase tracking-[0.12em] ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                {discrepancy.type}
              </span>
            </div>

            <h3 className={`text-base font-semibold ${isSelected ? 'text-white' : 'text-zinc-900'}`}>
              {discrepancy.title}
            </h3>

            {discrepancy.reference && (
              <p className={`mt-2 text-sm ${isSelected ? 'text-zinc-200' : 'text-zinc-600'}`}>
                Reference: {discrepancy.reference}
              </p>
            )}

            <p className={`mt-3 text-sm ${isSelected ? 'text-zinc-200' : 'text-zinc-600'}`}>
              {discrepancy.description}
            </p>

            {(discrepancy.expected_value !== null && discrepancy.expected_value !== undefined) ||
            (discrepancy.actual_value !== null && discrepancy.actual_value !== undefined) ? (
              <div className={`mt-3 grid grid-cols-2 gap-3 text-xs ${isSelected ? 'text-zinc-200' : 'text-zinc-600'}`}>
                {discrepancy.expected_value !== null && discrepancy.expected_value !== undefined && (
                  <div>
                    <div className="uppercase tracking-[0.1em]">Expected</div>
                    <div className="mt-1 font-medium">{discrepancy.expected_value.toFixed(2)}</div>
                  </div>
                )}
                {discrepancy.actual_value !== null && discrepancy.actual_value !== undefined && (
                  <div>
                    <div className="uppercase tracking-[0.1em]">Actual</div>
                    <div className="mt-1 font-medium">{discrepancy.actual_value.toFixed(2)}</div>
                  </div>
                )}
              </div>
            ) : null}

            {discrepancy.difference !== null && discrepancy.difference !== undefined && (
              <p className={`mt-3 text-xs uppercase tracking-[0.12em] ${isSelected ? 'text-zinc-200' : 'text-zinc-600'}`}>
                Difference: {discrepancy.difference.toFixed(2)}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
