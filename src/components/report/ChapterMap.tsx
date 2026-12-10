// src/components/report/ChapterMap.tsx
// "SS1: 4 of 20 chapters mastered": every chapter of the learner's class,
// term by term, coloured by mastery, each one a tap away from practice.
// Plus the milestone badges (questions solved, chapters mastered, days in a row).
"use client";

import { useState } from "react";
import Link from "next/link";
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "@/lib/class-practice/chapter-index";
import { buildClassTopicId } from "@/lib/class-practice/resolve-topic";
import { CLASS_LEVEL_META, type ClassLevel, type ClassTrack } from "@/lib/class-practice/types";
import { classChapterHref } from "@/lib/home-resume";
import {
  BAND_TO_EXACT_LEVELS,
  MASTERY_BADGE_LABELS,
  getMasteryBadge,
  getMilestones,
  masteryKey,
  type ClassBand,
  type MasteryBadge,
  type ProgressState,
} from "@/lib/progress-storage";

const CHIP: Record<MasteryBadge, string> = {
  new: "border-line bg-surface-soft text-ink/70",
  started: "border-danfo-lip bg-danfo/25 text-ink",
  sabi: "border-adire-lip bg-adire text-chalk",
  master: "border-leaf-lip bg-leaf text-chalk",
};

const TERM_NAMES = { 1: "1st term", 2: "2nd term", 3: "3rd term" } as const;

export function ChapterMap({ progress, band }: { progress: ProgressState; band: ClassBand }) {
  const levels = BAND_TO_EXACT_LEVELS[band] as readonly ClassLevel[];
  const own = progress.exactLevel && levels.includes(progress.exactLevel as ClassLevel) ? (progress.exactLevel as ClassLevel) : null;
  const [picked, setPicked] = useState<ClassLevel | null>(null);
  const level: ClassLevel = picked ?? own ?? levels[0]!;
  const hasFurther = Boolean(SYLLABUS_CHAPTER_INDEX[`${level}:further`]);
  const defaultTrack: ClassTrack = hasFurther && progress.secondaryFocus === "further" ? "further" : "core";
  const [trackPick, setTrackPick] = useState<ClassTrack | null>(null);
  const track: ClassTrack = hasFurther ? (trackPick ?? defaultTrack) : "core";

  const key = `${level}:${track}`;
  const titles = SYLLABUS_CHAPTER_INDEX[key] ?? {};
  const terms = SYLLABUS_CHAPTER_TERMS[key] ?? {};
  const chapters = Object.keys(titles)
    .map(Number)
    .sort((a, b) => a - b)
    .map((n) => {
      const entry = progress.topicMastery[masteryKey(band, buildClassTopicId(level, track, n))];
      return { n, title: titles[n]!, term: terms[n] ?? 1, badge: getMasteryBadge(entry), pct: entry?.masteryPct ?? 0 };
    });
  const mastered = chapters.filter((c) => c.badge === "master").length;
  const started = chapters.filter((c) => c.badge !== "new").length;
  const milestones = getMilestones(progress);
  const label = `${CLASS_LEVEL_META[level].short}${track === "further" ? " Further Maths" : ""}`;

  return (
    <section
      aria-label="Chapter map"
      data-testid="chapter-map"
      className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4 print:hidden"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-extrabold text-base sm:text-lg">Chapter map</h2>
          {levels.length > 1 && (
            <div role="group" aria-label="Class" className="flex flex-wrap gap-1">
              {levels.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={l === level}
                  onClick={() => setPicked(l)}
                  className={`min-h-[36px] rounded-lg px-2.5 font-display font-extrabold text-xs cursor-pointer ${
                    l === level ? "bg-adire text-chalk" : "bg-surface-soft text-ink/75 hover:bg-danfo/20"
                  }`}
                >
                  {CLASS_LEVEL_META[l].short}
                </button>
              ))}
            </div>
          )}
        </div>
        <p data-testid="chapter-map-headline" className="font-display font-black text-xl text-ink">
          {label}: {mastered} of {chapters.length} chapters mastered
        </p>
        <div className="h-3 w-full rounded-full bg-surface-soft overflow-hidden flex">
          <div className="h-full bg-leaf" style={{ width: `${chapters.length ? (mastered / chapters.length) * 100 : 0}%` }} />
          <div className="h-full bg-danfo/60" style={{ width: `${chapters.length ? ((started - mastered) / chapters.length) * 100 : 0}%` }} />
        </div>
        <p className="text-xs text-ink/65">
          {started - mastered > 0 ? `${started - mastered} more on the way. ` : ""}Tap a chapter to practise it.
        </p>
        {hasFurther && (
          <div role="group" aria-label="Paper" className="flex gap-1">
            {(["core", "further"] as const).map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={t === track}
                onClick={() => setTrackPick(t)}
                className={`min-h-[36px] rounded-lg px-3 font-display font-extrabold text-xs cursor-pointer ${
                  t === track ? "bg-danfo text-ink" : "bg-surface-soft text-ink/75 hover:text-ink"
                }`}
              >
                {t === "core" ? "Core Maths" : "Further Maths"}
              </button>
            ))}
          </div>
        )}
      </div>

      {([1, 2, 3] as const).map((t) => {
        const list = chapters.filter((c) => c.term === t);
        if (list.length === 0) return null;
        return (
          <div key={t} className="flex flex-col gap-1.5">
            <h3 className="text-[11px] font-display font-extrabold uppercase tracking-wide text-ink/55">{TERM_NAMES[t]}</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {list.map((c) => (
                <li key={c.n}>
                  <Link
                    href={classChapterHref(level, track, c.n) ?? "/past-questions?mode=class"}
                    prefetch={false}
                    data-testid={`chapter-map-${c.n}`}
                    className={`min-h-[44px] rounded-xl border-2 px-3 py-1.5 flex items-center justify-between gap-2 text-xs font-bold ${CHIP[c.badge]}`}
                  >
                    <span className="min-w-0 leading-snug">
                      <span className="opacity-75">Ch {c.n} · </span>
                      {c.title}
                    </span>
                    <span className="shrink-0 text-[10px] font-extrabold">{MASTERY_BADGE_LABELS[c.badge]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      <div className="border-t border-line pt-3 flex flex-col gap-2" data-testid="milestones">
        <h3 className="font-display font-extrabold text-sm">Milestones</h3>
        <ul className="flex flex-wrap gap-1.5">
          {milestones.map((m) => (
            <li
              key={m.id}
              title={m.detail}
              className={`rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold ${
                m.earned ? "border-danfo-lip bg-danfo text-ink" : "border-dashed border-line text-ink/45"
              }`}
            >
              {m.earned ? m.label : m.detail}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
