"use client";

import React from 'react';

interface RecommendedActionProps {
  action: string | null | undefined;
}

export function RecommendedAction({ action }: RecommendedActionProps) {
  if (!action) return null;

  return (
    <section className="space-y-2">
      <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
        Deterministic Recommended Action
      </h4>

      <div className="rounded-xl border border-sky-900/80 bg-sky-950/30 p-3.5 text-xs text-sky-200/90 leading-relaxed font-medium">
        {action}
      </div>
    </section>
  );
}
