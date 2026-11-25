// src/components/session/SessionProgressBar.tsx
// Segmented spring-animated lesson progress bar with Fix-it round indicator and combo streak.
"use client";

import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";

export type ProgressSegment = {
  key: string;
  done: boolean;
  current: boolean;
  isReview: boolean;
};

export function StreakBoltIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13 2L4 14h6l-1 8 11-13h-6l-1-7z" />
    </svg>
  );
}

export function SessionProgressBar({
  tone,
  contextLabel,
  segments,
  stepIdx,
  sessionDone,
  isFixItRound,
  comboStreak,
  still,
}: {
  tone: "light" | "dark";
  contextLabel?: string;
  segments: readonly ProgressSegment[];
  stepIdx: number;
  sessionDone: boolean;
  isFixItRound: boolean;
  comboStreak: number;
  still: boolean;
}) {
  const isDark = tone === "dark";
  const doneCount = segments.filter((s) => s.done).length;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {isFixItRound ? (
            <span
              data-testid="fix-it-round-badge"
              className="rounded-full border border-ankara-lip bg-ankara text-ink px-2.5 py-0.5 text-[11px] font-extrabold"
            >
              Fix-it round
            </span>
          ) : contextLabel ? (
            <span className={isDark ? "text-chalk/85 truncate" : "text-ink/70 truncate"}>
              {contextLabel}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {comboStreak >= 2 && !sessionDone && (
            <motion.span
              key={comboStreak}
              initial={still ? false : { scale: 0.75, y: 2 }}
              animate={{ scale: 1, y: 0 }}
              transition={still ? { duration: 0 } : SPRINGS.snap}
              data-testid="session-combo-badge"
              className="rounded-full border border-danfo-lip bg-danfo/30 text-ink px-2.5 py-0.5 inline-flex items-center gap-1 text-[11px] font-extrabold"
            >
              <StreakBoltIcon className="w-3 h-3 text-ankara" />
              <span>{comboStreak}x</span>
            </motion.span>
          )}
          <span
            data-testid="session-progress-label"
            className={`font-mono text-[11px] font-bold ${isDark ? "text-danfo" : "text-ink/75"}`}
          >
            {sessionDone ? "Complete" : `${stepIdx + 1} / ${segments.length}`}
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="Lesson round progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(1, segments.length)}
        aria-valuenow={doneCount}
        aria-valuetext={
          sessionDone
            ? "Round complete"
            : `Question ${stepIdx + 1} of ${segments.length}${isFixItRound ? ", Fix-it review round" : ""}`
        }
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${Math.max(1, segments.length)}, minmax(0, 1fr))` }}
      >
        {segments.map((seg) => {
          const trackBg = seg.isReview
            ? isDark
              ? "bg-ankara/30 border-dashed border-ankara"
              : "bg-ankara/15 border-dashed border-ankara-lip"
            : isDark
              ? "bg-chalk/20 border-solid border-chalk/30"
              : "bg-surface-soft border-solid border-line-strong";

          const fillColor = seg.done
            ? "bg-leaf"
            : seg.isReview
              ? "bg-ankara"
              : "bg-danfo";

          const targetScale = seg.done ? 1 : seg.current ? 0.38 : 0;

          return (
            <div
              key={seg.key}
              className={`h-3.5 border rounded-full overflow-hidden ${trackBg}`}
            >
              <motion.div
                initial={still ? false : { scaleX: 0 }}
                animate={{ scaleX: targetScale }}
                transition={still ? { duration: 0 } : SPRINGS.panel}
                style={{ originX: 0 }}
                className={`h-full w-full rounded-full ${fillColor}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
