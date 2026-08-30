import { Discrepancy } from '@/lib/api';

interface FinancialTimelineProps {
  discrepancy: Discrepancy | null;
}

export function FinancialTimeline({ discrepancy }: FinancialTimelineProps) {
  const events = discrepancy?.timeline && discrepancy.timeline.length > 0
    ? discrepancy.timeline
    : discrepancy?.related_transaction_ids?.map((id) => ({
        id,
        timestamp: '',
        amount: 0,
        currency: '',
        type: 'debit' as const,
        reference: discrepancy.reference ?? '',
        is_divergence_point: false,
      })) ?? [];

  if (!discrepancy || events.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm text-zinc-600">
        No timeline available for the selected finding.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="mb-4">
        <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">Financial timeline</p>
        <h3 className="mt-2 text-xl font-semibold text-zinc-900">Related transaction flow</h3>
      </div>

      <div className="relative pl-6">
        <div className="absolute left-2 top-0 h-full w-px bg-zinc-200" />
        {events.map((event) => (
          <div key={`${event.id}-${event.timestamp}`} className="relative mb-5 last:mb-0">
            <div className={`absolute -left-[20px] top-1 h-3.5 w-3.5 rounded-full border-2 ${event.is_divergence_point ? 'border-red-500 bg-red-500' : 'border-zinc-300 bg-white'}`} />
            <div className={`rounded-lg border p-3 ${event.is_divergence_point ? 'border-red-200 bg-red-50' : 'border-zinc-200 bg-zinc-50'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-medium text-zinc-900">{event.id}</div>
                <div className="text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                  {event.is_divergence_point ? 'Divergence detected' : event.type}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-600">
                <span>{event.timestamp ? new Date(event.timestamp).toLocaleString() : 'Timeline event'}</span>
                <span>•</span>
                <span>{event.amount.toFixed(2)}</span>
                <span>•</span>
                <span>{event.currency || 'N/A'}</span>
                <span>•</span>
                <span>{event.reference}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
