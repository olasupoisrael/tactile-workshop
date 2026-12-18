// src/components/home/StreakGoal.tsx
// The app's one streak (with freezes, see progress-storage) and today's
// question goal. Phones show it at the top of Home's Today card; wide
// screens show it in the side rail. Gain-framed only: no "don't lose it".
"use client";

import { useState } from "react";
import {
  DAILY_GOALS,
  getDailyGoal,
  getLiveStreakDays,
  getSolvedTodayCount,
  getWeekStreak,
  usesWeeklyStreak,
  practisedToday,
  setDailyGoal,
  type ProgressState,
} from "@/lib/progress-storage";

function FlameIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.6 2.2c.3 2.7-.9 4.4-2.3 6-1.4 1.6-2.8 3.2-2.8 5.9a4.5 4.5 0 0 0 9 .4c.1-1.3-.3-2.5-1-3.5.9.3 1.7 1 2.2 1.9.6 1 .8 2.2.6 3.4A6.9 6.9 0 0 1 12 22a7 7 0 0 1-7-7c0-3.6 1.9-5.8 3.6-7.7 1.6-1.8 3.1-3.4 4-5.1z" />
    </svg>
  );
}

export function streakGoalOf(progress: ProgressState, today: string) {
  const streak = getLiveStreakDays(progress, today);
  const solved = getSolvedTodayCount(progress, today);
  const goal = getDailyGoal(progress);
  const done = Math.min(solved, goal);
  return {
    streak,
    today: practisedToday(progress, today),
    solved,
    goal,
    done,
    goalMet: solved >= goal,
    pct: Math.round((done / goal) * 100),
  };
}

/** "Today's goal 3/10 · Change": the learner picks 5, 10 or 20 questions a day. */
function GoalLabel({ progress, today, className = "" }: { progress: ProgressState; today: string; className?: string }) {
  const s = streakGoalOf(progress, today);
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <span role="group" aria-label="Questions a day" className={`inline-flex items-center gap-1 ${className}`}>
        <span className="pr-0.5">A day:</span>
        {DAILY_GOALS.map((g) => (
          <button
            key={g}
            type="button"
            data-testid={`goal-${g}`}
            aria-pressed={s.goal === g}
            onClick={() => {
              setDailyGoal(g);
              setOpen(false);
            }}
            className={`min-h-[36px] min-w-[40px] rounded-lg border-2 px-2 font-display font-extrabold text-xs cursor-pointer ${
              s.goal === g ? "border-leaf-lip bg-leaf text-chalk" : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
            }`}
          >
            {g}
          </button>
        ))}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span>
        {s.goalMet ? "Goal done" : "Today's goal"} {s.done}/{s.goal}
      </span>
      <button
        type="button"
        data-testid="goal-change"
        onClick={() => setOpen(true)}
        aria-label="Change today's goal"
        className="min-h-[32px] px-1 font-extrabold text-adire underline cursor-pointer"
      >
        Change
      </button>
    </span>
  );
}

/**
 * Title and line under it. Primary 1–3 get a weekly streak: 3 days a week
 * keeps it, so missing a day is never a disaster.
 */
export function streakWords(progress: ProgressState, today: string): { count: number; title: string; sub: string; unit: string } {
  if (usesWeeklyStreak(progress.classBand)) {
    const w = getWeekStreak(progress, today);
    const left = Math.max(0, w.target - w.daysThisWeek);
    return {
      count: w.weeks,
      unit: w.weeks === 1 ? "week" : "weeks",
      title: w.weeks === 0 ? "Start a week streak" : `${w.weeks}-week streak`,
      sub:
        left === 0
          ? `This week done: ${w.daysThisWeek} days of practice`
          : `${w.daysThisWeek} of ${w.target} days this week · ${left} more ${left === 1 ? "day" : "days"} to go`,
    };
  }
  const n = getLiveStreakDays(progress, today);
  return {
    count: n,
    unit: n === 1 ? "day" : "days",
    title: n === 0 ? "Start a streak" : `${n}-day streak`,
    sub: n === 0 ? "Answer one question today" : practisedToday(progress, today) ? "Practised today" : `One question today makes it ${n + 1}`,
  };
}

/** Compact row for the phone Today card. */
export function StreakGoalRow({ progress, today }: { progress: ProgressState; today: string }) {
  const s = streakGoalOf(progress, today);
  const words = streakWords(progress, today);
  const { title, sub } = words;
  return (
    <div data-testid="home-streak-goal" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 inline-flex items-center gap-2">
          <FlameIcon className={`w-6 h-6 shrink-0 ${words.count > 0 ? "text-laterite" : "text-ink/35"}`} />
          <span className="min-w-0">
            <span className="block font-display font-extrabold text-sm text-ink leading-tight">{title}</span>
            <span className="block text-xs text-ink/65 leading-tight">{sub}</span>
          </span>
        </span>
        <GoalLabel progress={progress} today={today} className="shrink-0 text-xs font-bold text-ink/70" />
      </div>
      <div
        className="h-2.5 w-full rounded-full bg-surface-soft overflow-hidden"
        role="progressbar"
        aria-label="Today's goal"
        aria-valuemin={0}
        aria-valuemax={s.goal}
        aria-valuenow={s.done}
      >
        <div className="h-full rounded-full bg-leaf" style={{ width: `${s.pct}%` }} />
      </div>
    </div>
  );
}

/** Side-rail card for wide screens. */
export function StreakGoalCard({
  progress,
  today,
  stamps,
  stampsTotal,
}: {
  progress: ProgressState;
  today: string;
  stamps: number;
  stampsTotal: number;
}) {
  const s = streakGoalOf(progress, today);
  const words = streakWords(progress, today);
  return (
    <section className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-ink/60">Streak</p>
          <p className="font-display font-black text-2xl text-ink inline-flex items-center gap-1.5">
            <FlameIcon className={`w-6 h-6 ${words.count > 0 ? "text-laterite" : "text-ink/35"}`} />
            {words.count} {words.unit}
          </p>
          {words.unit.startsWith("week") && <p className="text-[11px] font-bold text-ink/60">{words.sub}</p>}
        </div>
        <span className="rounded-2xl bg-danfo/25 px-3 py-1.5 font-display font-extrabold text-sm text-ink">
          {stamps}/{stampsTotal} Stamps
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-ink/70">
          <GoalLabel progress={progress} today={today} />
          <span>{progress.totalSolved} total</span>
        </div>
        <div className="h-3 w-full rounded-full bg-surface-soft overflow-hidden">
          <div className="h-full rounded-full bg-leaf" style={{ width: `${s.pct}%` }} />
        </div>
      </div>
    </section>
  );
}
