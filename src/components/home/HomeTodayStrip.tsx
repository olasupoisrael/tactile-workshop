// src/components/home/HomeTodayStrip.tsx
// "What do I do now?" strip under the Up Next hero: spaced-review topics due
// today (Leitner queue) and today's Daily Sabi Challenge status.
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ClassLeagueCard } from "@/components/league/ClassLeagueCard";
import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import { getPupilClassCode } from "@/lib/supabase-cloud";
import {
  EMPTY_DAILY_STATE,
  getWatDateKey,
  readDailyState,
  subscribeDailyState,
} from "@/lib/daily-challenge";
import type { Language } from "@/lib/language-prefs";
import {
  getDueReviewTopics,
  type ProgressState,
  type TopicMastery,
} from "@/lib/progress-storage";

export type DueReviewLink = {
  topicId: string;
  label: string;
  href: string;
};

/** Up to `limit` due review topics for the active band, each with a focused drill link. */
export function buildDueReviewLinks(
  progress: ProgressState,
  lang: Language,
  today: string,
  limit = 3,
): { total: number; links: DueReviewLink[] } {
  const due: TopicMastery[] = getDueReviewTopics(progress, progress.classBand, today);
  const links = due.slice(0, limit).map((entry) => {
    const world = WORLD_META_MAP[entry.worldId];
    const topic = world?.bandTopics[entry.band]?.find((t) => t.id === entry.topicId);
    return {
      topicId: entry.topicId,
      label: topic ? topic.label[lang] : entry.topicId,
      href: `${world?.route ?? "/exam-hall"}?topic=${encodeURIComponent(entry.topicId)}`,
    };
  });
  return { total: due.length, links };
}

function subscribeNothing(): () => void {
  return () => {};
}

function ArrowRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function HomeTodayStrip({
  progress,
  lang,
}: {
  progress: ProgressState;
  lang: Language;
}) {
  const daily = useSyncExternalStore(subscribeDailyState, readDailyState, () => EMPTY_DAILY_STATE);
  const todayWat = getWatDateKey();
  const dailyDone = daily.lastCompletedDate === todayWat;
  const { total, links } = buildDueReviewLinks(progress, lang, todayWat);
  const storedClassCode = useSyncExternalStore(subscribeNothing, getPupilClassCode, () => "");
  const [leagueHidden, setLeagueHidden] = useState(false);
  const classCode = leagueHidden ? "" : storedClassCode;

  return (
    <section
      aria-label="Today"
      data-testid="home-today-strip"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {total > 0 ? (
        <div
          data-testid="home-review-due"
          className="rounded-2xl border-2 border-laterite-lip border-b-4 bg-surface p-3.5 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-display font-extrabold text-sm text-ink">
              Review due today ({total})
            </p>
            <span className="rounded-full bg-laterite text-chalk px-2 py-0.5 text-[11px] font-extrabold">
              Keeps it in your head
            </span>
          </div>
          <ul className="flex flex-col gap-1.5">
            {links.map((link) => (
              <li key={link.topicId}>
                <Link
                  href={link.href}
                  prefetch={false}
                  className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3 py-2 flex items-center justify-between gap-2 font-display font-bold text-sm text-ink hover:border-laterite-lip"
                >
                  <span className="truncate">{link.label}</span>
                  <ArrowRight className="w-4 h-4 text-laterite shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div
          data-testid="home-review-clear"
          className="rounded-2xl border-2 border-line bg-surface p-3.5 flex items-center gap-3"
        >
          <p className="text-sm text-ink/75">
            <span className="font-display font-extrabold text-ink">No reviews due.</span>{" "}
            Topics you practise come back here on the right day so you don&apos;t forget them.
          </p>
        </div>
      )}

      <Link
        href="/daily"
        prefetch={false}
        data-testid="home-daily-card"
        className={`min-h-[60px] rounded-2xl border-2 border-b-4 p-3.5 flex items-center justify-between gap-3 ${
          dailyDone
            ? "border-leaf-lip bg-leaf text-chalk"
            : "border-danfo-lip bg-danfo/25 text-ink hover:bg-danfo/40"
        }`}
      >
        <div>
          <p className="font-display font-extrabold text-sm">
            {dailyDone ? "Daily Challenge done" : "Daily Sabi Challenge"}
          </p>
          <p className={`text-xs ${dailyDone ? "text-chalk/85" : "text-ink/70"}`}>
            {dailyDone
              ? `${daily.streakDays}-day streak. Come back tomorrow.`
              : daily.streakDays > 0
                ? `3 questions · keep your ${daily.streakDays}-day streak`
                : "3 fresh questions · Share on WhatsApp"}
          </p>
        </div>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </Link>

      {classCode && (
        <div className="sm:col-span-2">
          <ClassLeagueCard classCode={classCode} onForget={() => setLeagueHidden(true)} />
        </div>
      )}
    </section>
  );
}
