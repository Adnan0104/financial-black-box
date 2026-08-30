import { RootCauseAnalysis } from '@/lib/api';

interface RootCauseCardProps {
  rootCause: RootCauseAnalysis | null | undefined;
}

export function RootCauseCard({ rootCause }: RootCauseCardProps) {
  if (!rootCause) return null;

  const confidencePercent = Math.round(rootCause.confidence * 100);
  const confidenceColor =
    rootCause.confidence >= 0.85 ? 'text-emerald-600' :
    rootCause.confidence >= 0.70 ? 'text-amber-600' :
    'text-orange-600';

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
          Root Cause Hypothesis
        </h4>
        <span className={`text-sm font-semibold ${confidenceColor}`}>
          {confidencePercent}% confidence
        </span>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 mb-2">Hypothesis</p>
          <p className="text-sm font-medium text-zinc-900">{rootCause.hypothesis}</p>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-zinc-500 mb-2">Reasoning</p>
          <p className="text-sm text-zinc-700 leading-relaxed">{rootCause.reasoning}</p>
        </div>

        <div className="pt-2">
          <div className="w-full bg-zinc-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                rootCause.confidence >= 0.85 ? 'bg-emerald-600' :
                rootCause.confidence >= 0.70 ? 'bg-amber-600' :
                'bg-orange-600'
              }`}
              style={{ width: `${confidencePercent}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
