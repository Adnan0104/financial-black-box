import { Discrepancy } from '@/lib/api';
import { DiscrepancyCard } from '@/components/DiscrepancyCard';

interface DiscrepancyListProps {
  discrepancies: Discrepancy[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function DiscrepancyList({ discrepancies, selectedId, onSelect }: DiscrepancyListProps) {
  if (discrepancies.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-6 text-zinc-600">
        No discrepancies detected in the current uploaded dataset.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {discrepancies.map((discrepancy) => {
        const relatedTransactionIds = new Set(discrepancy.related_transaction_ids || []);
        return (
          <DiscrepancyCard
            key={discrepancy.id}
            discrepancy={discrepancy}
            isSelected={selectedId === discrepancy.id}
            onSelect={onSelect}
            relatedTransactionIds={relatedTransactionIds}
          />
        );
      })}
    </div>
  );
}
