import { AnalysisSummary } from '@/lib/api';

interface InvestigationSummaryProps {
  summary: AnalysisSummary;
}

export function InvestigationSummary({ summary }: InvestigationSummaryProps) {
  return (
    <div className="space-y-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
      <h3 className="text-lg font-semibold text-zinc-800">Investigation Summary</h3>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-500">Transactions</p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900">{summary.transactions_analyzed}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-500">Discrepancies</p>
          <p className="mt-1 text-2xl font-semibold text-zinc-900">{summary.discrepancies_found}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-500">Critical</p>
          <p className="mt-1 text-2xl font-semibold text-red-600">{summary.critical}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-500">High</p>
          <p className="mt-1 text-2xl font-semibold text-orange-600">{summary.high}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-zinc-500">Medium</p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">{summary.medium}</p>
        </div>
      </div>
    </div>
  );
}
