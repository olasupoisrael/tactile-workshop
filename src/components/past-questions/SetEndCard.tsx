// src/components/past-questions/SetEndCard.tsx
// The finish line after a set of Question Bank questions: the score, a short
// celebration, any new milestone badge, the chapter's mastery, "Fix my misses"
// and the next set. It also carries the rest note (lib/rest-time): a
// 1-minute brain break after 15-25 minutes (by age), "come back tomorrow"
// after about an hour, a bedtime card late at night, and the parent's limit.
// Healthy motivation only: no "you'll lose it" messages.
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { newMilestones, type ProgressState } from "@/lib/progress-storage";
import type { RestNote } from "@/lib/rest-time";

const BREAK_SECONDS = 60;

function BrainBreak({ text }: { text: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  return (
    <div data-testid="pq-break-nudge" className="w-full max-w-sm rounded-xl bg-adire/10 px-3 py-3 flex flex-col items-center gap-2 text-sm text-ink/85">
      <p className="font-bold">{text}</p>
      <p className="text-xs text-ink/70">Stand up and stretch · Look at something far away · Drink some water</p>
      {left === null ? (
        <button
          type="button"
          data-testid="pq-break-start"
          onClick={() => setLeft(BREAK_SECONDS)}
          className="min-h-[44px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-4 py-1.5 font-display font-extrabold text-xs cursor-pointer"
        >
          Start 1-minute break
        </button>
      ) : left > 0 ? (
        <p data-testid="pq-break-timer" className="font-display font-black text-2xl text-ink" aria-live="polite">
          0:{String(left).padStart(2, "0")}
        </p>
      ) : (
        <p data-testid="pq-break-done" className="font-display font-extrabold text-sm text-leaf-lip">
          Break done. Ready when you are!
        </p>
      )}
    </div>
  );
}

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
  rest,
  extra,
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
  /** What to say about rest (see lib/rest-time). "limit" hides the next set. */
  rest: RestNote;
  /** Extra line under the score, e.g. the best run of right answers. */
  extra?: ReactNode;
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
        {extra}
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

      {rest?.kind === "break" && <BrainBreak key={rest.text} text={rest.text} />}
      {rest && rest.kind !== "break" && (
        <p
          data-testid={`pq-rest-${rest.kind}`}
          className={`w-full max-w-sm rounded-xl px-3 py-2 text-sm font-bold ${
            rest.kind === "limit" ? "bg-danfo/20 text-ink" : "bg-adire/10 text-ink/85"
          }`}
        >
          {rest.text}
        </p>
      )}

      <div className="w-full flex flex-col sm:flex-row sm:justify-center gap-2">
        {rest?.kind === "limit" ? (
          <Link
            href="/"
            data-testid="pq-done-today"
            className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm inline-flex items-center justify-center"
          >
            Back to Home
          </Link>
        ) : (
          <>
            {(rest?.kind === "bedtime" || rest?.kind === "day-done") && (
              <Link
                href="/"
                data-testid="pq-done-today"
                className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm inline-flex items-center justify-center"
              >
                Done for today
              </Link>
            )}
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
              className={
                rest?.kind === "bedtime" || rest?.kind === "day-done"
                  ? "min-h-[48px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft text-ink px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/20"
                  : "min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-ink"
              }
            >
              {rest?.kind === "bedtime" || rest?.kind === "day-done" ? "One more set" : "Next set of questions"}
            </button>
          </>
        )}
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
