interface RecommendedActionProps {
  action: string | null | undefined;
}

export function RecommendedAction({ action }: RecommendedActionProps) {
  if (!action) return null;

  return (
    <section className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">
        Next Investigation Step
      </h4>

      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm text-blue-900 leading-relaxed">{action}</p>
      </div>
    </section>
  );
}
