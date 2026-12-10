// src/components/past-questions/SetEndCard.tsx
// The finish line after a set of Question Bank questions: the score, a short
// celebration, any new milestone badge, the chapter's mastery, "Fix my misses"
// and the next set. After about 20 minutes it suggests a short break.
// Healthy motivation only: no countdowns, no "you'll lose it" messages.
"use client";

import { motion } from "motion/react";
import { newMilestones, type ProgressState } from "@/lib/progress-storage";

function Star({ filled, delay, animate }: { filled: boolean; delay: number; animate: boolean }) {
  const glyph = (
    <svg viewBox="0 0 24 24" className={`w-10 h-10 ${filled ? "text-danfo" : "text-line-strong"}`} fill="currentColor" aria-hidden="true">
      <path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.4l1.2-6.5-4.8-4.6 6.6-.9L12 2.4z" />
    </svg>
  );
  if (!animate || !filled) return glyph;
  return (
    <motion.span
      initial={{ scale: 0, rotate: -30, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 16, delay }}
      className="inline-flex"
    >
      {glyph}
    </motion.span>
  );
}

export function SetEndCard({
  score,
  total,
  wasFix,
  missedCount,
  chapterPct,
  chapterTitle,
  before,
  after,
  minutes,
  breakAfter,
  motion: animate,
  onFix,
  onNext,
  backLabel,
  onBack,
}: {
  score: number;
  total: number;
  wasFix: boolean;
  missedCount: number;
  chapterPct: number | null;
  chapterTitle: string | null;
  before: ProgressState | null;
  after: ProgressState;
  minutes: number;
  breakAfter: number;
  motion: boolean;
  onFix: () => void;
  onNext: () => void;
  backLabel: string | null;
  onBack?: () => void;
}) {
  const ratio = total > 0 ? score / total : 0;
  const stars = ratio >= 1 ? 3 : ratio >= 0.7 ? 2 : ratio > 0 ? 1 : 0;
  const heading = wasFix
    ? missedCount === 0
      ? "All fixed!"
      : "Good effort"
    : ratio >= 1
      ? "Perfect set!"
      : ratio >= 0.7
        ? "Great work!"
        : ratio >= 0.4
          ? "Set done. You're getting there."
          : "Set done. Every try teaches you something.";
  const badges = before ? newMilestones(before, after) : [];

  return (
    <section
      data-testid="pq-set-end"
      aria-live="polite"
      className="rounded-2xl border-2 border-leaf-lip border-b-4 bg-surface p-5 sm:p-6 flex flex-col items-center gap-4 text-center"
    >
      <div className="flex items-end gap-1" aria-label={`${stars} of 3 stars`}>
        <Star filled={stars >= 1} delay={0.05} animate={animate} />
        <Star filled={stars >= 2} delay={0.2} animate={animate} />
        <Star filled={stars >= 3} delay={0.35} animate={animate} />
      </div>
      <div>
        <h2 className="font-display font-black text-2xl text-ink">{heading}</h2>
        <p className="text-sm font-bold text-ink/70 mt-1" data-testid="pq-set-score">
          {wasFix ? `You fixed ${score} of ${total} misses.` : `You got ${score} of ${total} right.`}
        </p>
      </div>

      {chapterPct !== null && chapterTitle && (
        <div className="w-full max-w-sm flex flex-col gap-1.5" data-testid="pq-set-mastery">
          <div className="flex items-center justify-between text-xs font-bold text-ink/70">
            <span className="truncate">{chapterTitle}</span>
            <span>{chapterPct}% mastered</span>
          </div>
          <div className="h-3 w-full rounded-full bg-surface-soft overflow-hidden">
            <div className="h-full rounded-full bg-leaf" style={{ width: `${Math.max(4, chapterPct)}%` }} />
          </div>
        </div>
      )}

      {badges.length > 0 && (
        <div data-testid="pq-new-badges" className="flex flex-wrap justify-center gap-1.5">
          {badges.map((b) => (
            <span key={b.id} className="rounded-xl border-2 border-danfo-lip bg-danfo px-3 py-1 font-display font-extrabold text-xs text-ink">
              New badge: {b.label}
            </span>
          ))}
        </div>
      )}

      {minutes >= breakAfter && (
        <p data-testid="pq-break-nudge" className="rounded-xl bg-adire/10 px-3 py-2 text-sm text-ink/80">
          You&apos;ve practised for {minutes} minutes. Good time for a short break: drink water, stretch, then come back.
        </p>
      )}

      <div className="w-full flex flex-col sm:flex-row sm:justify-center gap-2">
        {missedCount > 0 && (
          <button
            type="button"
            data-testid="pq-fix-misses"
            onClick={onFix}
            className="min-h-[48px] rounded-2xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-ink"
          >
            Fix my {missedCount} {missedCount === 1 ? "miss" : "misses"}
          </button>
        )}
        <button
          type="button"
          data-testid="pq-next-set"
          onClick={onNext}
          className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-ink"
        >
          Next set of questions
        </button>
        {backLabel && onBack && (
          <button
            type="button"
            data-testid="pq-end-back"
            onClick={onBack}
            className="min-h-[48px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft text-ink px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/20"
          >
            {backLabel}
          </button>
        )}
      </div>
    </section>
  );
}
