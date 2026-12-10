// src/components/nav/StageScopeSwitch.tsx
// For parents: a one-line switch between the active child's stage and every
// class. Shows nothing for learners (they see their own stage only) or
// teachers (they always see every class).
"use client";

import { STAGE_LABELS, setShowAllClasses, type StageScope } from "@/lib/stage-scope";

export function StageScopeSwitch({ scope, className = "" }: { scope: StageScope; className?: string }) {
  if (!scope.canShowAll || !scope.own) return null;
  const own = STAGE_LABELS[scope.own];
  return (
    <p className={`text-xs text-ink/70 flex flex-wrap items-center gap-x-1.5 ${className}`} data-testid="stage-scope-switch">
      <span>{scope.showAll ? "Showing every class." : `Showing ${own} classes, your child's stage.`}</span>
      <button
        type="button"
        onClick={() => setShowAllClasses(!scope.showAll)}
        data-testid="stage-scope-toggle"
        className="min-h-[36px] font-display font-extrabold text-adire underline cursor-pointer"
      >
        {scope.showAll ? `Show ${own} only` : "Show all classes"}
      </button>
    </p>
  );
}
