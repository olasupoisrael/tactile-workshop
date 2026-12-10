// src/components/home/HomeTodayStrip.tsx
// "What do I do now?" strip under the Up Next hero: spaced-review topics due
// today (Leitner queue) and today's Daily Sabi Challenge status.
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { resolveTopicLink } from "@/lib/class-practice/resolve-topic";
import { getPupilClassCode } from "@/lib/supabase-cloud";
import {
  EMPTY_DAILY_STATE,
  getWatDateKey,
  readDailyState,
  subscribeDailyState,
} from "@/lib/daily-storage";
import type { Language } from "@/lib/language-prefs";
import {
  EXACT_CLASS_LABELS,
  getDueReviewTopics,
  getLiveStreakDays,
  useTodayIsoDate,
  type ClassBand,
  type ExactClassLevel,
  type ProgressState,
  type SecondaryFocus,
  type TopicMastery,
} from "@/lib/progress-storage";
import { useSavedStudyPods } from "@/lib/study-pods-storage";
import { StreakGoalRow } from "./StreakGoal";

const ClassLeagueCard = dynamic(
  () => import("@/components/league/ClassLeagueCard").then((m) => m.ClassLeagueCard),
  { ssr: false },
);

export type DueReviewLink = {
  topicId: string;
  label: string;
  href: string;
};

function defaultClassHrefForBand(
  band: ClassBand,
  focus: SecondaryFocus,
  exactLevel?: ExactClassLevel,
): { href: string; subtitle: string } {
  const trackParam = band === "sss" && focus === "further" ? "further" : "core";
  if (exactLevel) {
    const label = EXACT_CLASS_LABELS[exactLevel]?.label ?? exactLevel.toUpperCase();
    const trackSuffix =
      band === "sss"
        ? focus === "further"
          ? " Further Maths"
          : focus === "core"
            ? " Core Maths"
            : ""
        : "";
    const trackQs = band === "sss" ? `&track=${trackParam}` : "";
    return {
      href: `/past-questions?mode=class&level=${exactLevel}${trackQs}`,
      subtitle: `${label}${trackSuffix} · chapter by chapter`,
    };
  }
  switch (band) {
    case "p1_3":
      return {
        href: "/past-questions?mode=class&level=p2",
        subtitle: "Primary 1–3 · chapter by chapter",
      };
    case "p4_6":
      return {
        href: "/past-questions?mode=class&level=p5",
        subtitle: "Primary 4–6 · chapter by chapter",
      };
    case "jss":
      return {
        href: "/past-questions?mode=class&level=jss2",
        subtitle: "JSS 1–3 · chapter by chapter",
      };
    case "sss":
      if (focus === "core") {
        return {
          href: "/past-questions?mode=class&level=ss2&track=core",
          subtitle: "SSS 1–3 Core Maths · chapter by chapter",
        };
      }
      if (focus === "further") {
        return {
          href: "/past-questions?mode=class&level=ss3&track=further",
          subtitle: "SSS 1–3 Further Maths · chapter by chapter",
        };
      }
      return {
        href: "/past-questions?mode=class&level=ss2&track=core",
        subtitle: "SSS 1–3 Core & Further · chapter by chapter",
      };
  }
}

/** Up to `limit` due review topics for the active band, each with a focused drill link. */
export function buildDueReviewLinks(
  progress: ProgressState,
  lang: Language,
  today: string,
  limit = 3,
): { total: number; links: DueReviewLink[] } {
  const due: TopicMastery[] = getDueReviewTopics(progress, progress.classBand, today);
  const links = due.slice(0, limit).map((entry) => {
    const resolved = resolveTopicLink(entry.topicId, entry.worldId, entry.band, lang);
    return {
      topicId: entry.topicId,
      label: resolved.label,
      href: resolved.href,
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
  const todayWat = useSyncExternalStore(subscribeNothing, () => getWatDateKey(), () => "");
  const dailyDone = Boolean(todayWat && daily.lastCompletedDate === todayWat);
  const { total, links } = todayWat
    ? buildDueReviewLinks(progress, lang, todayWat)
    : { total: 0, links: [] };
  const storedClassCode = useSyncExternalStore(subscribeNothing, getPupilClassCode, () => "");
  const savedPods = useSavedStudyPods();
  const [leagueHidden, setLeagueHidden] = useState(false);
  const classCode = leagueHidden ? "" : storedClassCode;
  const classEntry = defaultClassHrefForBand(
    progress.classBand,
    progress.secondaryFocus,
    progress.exactLevel,
  );
  const latestPod = savedPods[0];
  const todayIso = useTodayIsoDate();
  const streak = getLiveStreakDays(progress, todayIso);

  const dailySubtitle = dailyDone
    ? "New questions tomorrow."
    : streak > 0
      ? `3 questions · counts for your ${streak}-day streak`
      : "3 fresh questions · share on WhatsApp";
  const moreCount = total - links.length;

  return (
    <section
      aria-label="Today"
      data-testid="home-today-strip"
      className="flex flex-col gap-3"
    >
      <div className="rounded-2xl border-2 border-line border-b-4 bg-surface p-3.5 sm:p-4 flex flex-col gap-3">
        <h2 className="font-display font-extrabold text-base text-ink">Today</h2>

        {/* Wide screens show this in the side rail instead. */}
        <div className="xl:hidden">
          <StreakGoalRow progress={progress} today={todayIso} />
        </div>

        <Link
          href="/daily"
          prefetch={false}
          data-testid="home-daily-card"
          className={`min-h-[56px] rounded-xl border-2 border-b-4 px-3 py-2.5 flex items-center justify-between gap-3 ${
            dailyDone
              ? "border-leaf-lip bg-leaf text-chalk"
              : "border-danfo-lip bg-danfo/25 text-ink hover:bg-danfo/40"
          }`}
        >
          <span className="min-w-0">
            <span className="block font-display font-extrabold text-sm">
              {dailyDone ? "Daily Challenge done" : "Daily Sabi Challenge"}
            </span>
            <span className={`block text-xs ${dailyDone ? "text-chalk/85" : "text-ink/70"}`}>
              {dailySubtitle}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>

        <div className={`grid grid-cols-1 gap-2 ${latestPod ? "sm:grid-cols-2" : ""}`}>
          <Link
            href={classEntry.href}
            prefetch={false}
            data-testid="home-class-practice-card"
            className="min-h-[56px] rounded-xl border-2 border-adire-lip/55 border-b-4 bg-adire/10 px-3 py-2.5 flex items-center justify-between gap-2 text-ink hover:bg-adire/20"
          >
            <span className="min-w-0">
              <span className="block font-display font-extrabold text-sm">
                Class Practice
              </span>
              <span className="block text-xs text-ink/70 leading-snug">
                {classEntry.subtitle}
              </span>
            </span>
            <ArrowRight className="w-4 h-4 text-adire shrink-0" />
          </Link>

          {latestPod && (
            <Link
              href={`/pods?code=${encodeURIComponent(latestPod.podCode)}`}
              prefetch={false}
              data-testid="home-study-pods-card"
              className="min-h-[56px] rounded-xl border-2 border-leaf-lip/55 border-b-4 bg-leaf/10 px-3 py-2.5 flex items-center justify-between gap-2 text-ink hover:bg-leaf/20"
            >
              <span className="min-w-0">
                <span className="block font-display font-extrabold text-sm truncate">
                  {`Study Pod: ${latestPod.podName}`}
                </span>
                <span className="block text-xs text-ink/70 leading-snug">
                  {`${latestPod.podCode} · Open friend challenges`}
                </span>
              </span>
              <ArrowRight className="w-4 h-4 text-leaf shrink-0" />
            </Link>
          )}
        </div>

        {total > 0 ? (
          <div data-testid="home-review-due" className="flex flex-col gap-1.5">
            <p className="text-xs font-bold text-ink/70">
              Review so you don&apos;t forget · {total} due
            </p>
            <ul className="flex flex-col gap-1.5">
              {links.map((link) => (
                <li key={link.topicId} className="min-w-0">
                  <Link
                    href={link.href}
                    prefetch={false}
                    className="min-h-[44px] rounded-xl border-2 border-line bg-surface-soft px-3 py-2 flex items-center justify-between gap-2 font-display font-bold text-sm text-ink hover:border-laterite-lip"
                  >
                    <span className="min-w-0 leading-snug">{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-laterite shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
            {moreCount > 0 && (
              <p className="text-xs text-ink/60">
                {moreCount} more will show up here once you finish these.
              </p>
            )}
          </div>
        ) : (
          <p data-testid="home-review-clear" className="text-xs text-ink/70">
            No reviews due. Topics you practise come back here on the right day so you don&apos;t forget them.
          </p>
        )}
      </div>

      {classCode && (
        <ClassLeagueCard classCode={classCode} onForget={() => setLeagueHidden(true)} />
      )}
    </section>
  );
}
