// src/components/report/SkillBadges.tsx
// Visible mastery per skill (Not started → Started → Sabi → Master), a
// "Test out" link on every unmastered topic, and the stamp & gear collection.
"use client";

import Link from "next/link";
import { CURRICULUM_WORLDS } from "@/lib/curriculum/world-meta";
import type { Language } from "@/lib/language-prefs";
import {
  MASTERY_BADGE_LABELS,
  MAX_STREAK_FREEZES,
  getMasteryBadge,
  masteryKey,
  type ClassBand,
  type MasteryBadge,
  type ProgressState,
} from "@/lib/progress-storage";

const BADGE_CLASS: Record<MasteryBadge, string> = {
  new: "border-line bg-surface-soft text-ink/60",
  started: "border-danfo-lip bg-danfo/25 text-ink",
  sabi: "border-adire-lip bg-adire text-chalk",
  master: "border-leaf-lip bg-leaf text-chalk",
};

const GEAR_LABELS: Record<string, string> = {
  "gear:hard-hat": "Engineer Hard Hat",
  "gear:tablet-badge": "Solar Lab Tablet Badge",
};

export function SkillBadges({
  progress,
  band,
  lang,
}: {
  progress: ProgressState;
  band: ClassBand;
  lang: Language;
}) {
  const worlds = CURRICULUM_WORLDS.filter((w) => w.id !== "exam-hall");
  const counts: Record<MasteryBadge, number> = { new: 0, started: 0, sabi: 0, master: 0 };
  for (const w of worlds) {
    for (const t of w.bandTopics[band]) {
      counts[getMasteryBadge(progress.topicMastery[masteryKey(band, t.id)])]++;
    }
  }
  const stamps = worlds.filter((w) => progress.unlockedStamps.includes(`stamp:${w.id}:${band}`));
  const gear = progress.unlockedStamps.filter((s) => s.startsWith("gear:"));
  const freezes = progress.streakFreezes ?? 0;

  return (
    <section
      aria-label="Skills and collection"
      data-testid="skill-badges"
      className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-4 print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display font-extrabold text-base sm:text-lg">Story world skills</h2>
        <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
          {(["master", "sabi", "started", "new"] as const).map((b) => (
            <span key={b} className={`rounded-full border px-2 py-0.5 ${BADGE_CLASS[b]}`}>
              {MASTERY_BADGE_LABELS[b]} {counts[b]}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {worlds.map((w) => (
          <details key={w.id} className="group rounded-xl border border-line bg-surface-soft px-3 py-2">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden font-display font-extrabold text-sm min-h-[40px] flex items-center justify-between gap-2">
              <span className="min-w-0">{w.title[lang]}</span>
              <span className="flex items-center gap-2 shrink-0 text-xs font-bold text-ink/65">
                {w.bandTopics[band].filter((t) => {
                  const b = getMasteryBadge(progress.topicMastery[masteryKey(band, t.id)]);
                  return b === "sabi" || b === "master";
                }).length}{" "}
                of {w.bandTopics[band].length} sabi
                <svg viewBox="0 0 24 24" className="w-4 h-4 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </summary>
            <ul className="flex flex-col gap-1.5 pt-2">
              {w.bandTopics[band].map((t) => {
                const badge = getMasteryBadge(progress.topicMastery[masteryKey(band, t.id)]);
                return (
                  <li key={t.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">{t.label[lang]}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${BADGE_CLASS[badge]}`}>
                        {MASTERY_BADGE_LABELS[badge]}
                      </span>
                      {badge !== "master" && (
                        <Link
                          href={`${w.route}?topic=${t.id}&testout=1`}
                          prefetch={false}
                          data-testid={`testout-${t.id}`}
                          className="min-h-[32px] rounded-lg px-2 py-1 text-[11px] font-extrabold text-adire hover:bg-adire/10 inline-flex items-center"
                        >
                          Test out
                        </Link>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
      <p className="text-[11px] text-ink/60">
        Test out: get every question right first try in a 5-question round and the skill becomes Master.
      </p>

      <div className="border-t border-line pt-3 flex flex-col gap-2">
        <h3 className="font-display font-extrabold text-sm">Collection</h3>
        <div className="flex flex-wrap gap-1.5">
          {worlds.map((w) => {
            const got = stamps.includes(w);
            return (
              <span
                key={w.id}
                className={`rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold ${
                  got ? "border-leaf-lip bg-leaf text-chalk" : "border-dashed border-line text-ink/45"
                }`}
              >
                {got ? "★ " : ""}
                {w.title[lang]}
              </span>
            );
          })}
          {gear.map((g) => (
            <span key={g} className="rounded-xl border-2 border-danfo-lip bg-danfo px-2.5 py-1 text-[11px] font-extrabold text-ink">
              {GEAR_LABELS[g] ?? g}
            </span>
          ))}
        </div>
        <p className="text-xs text-ink/70" data-testid="streak-freezes">
          Streak freezes: {freezes} of {MAX_STREAK_FREEZES}. You earn one every 7 days in a row; each one
          covers a day you couldn&apos;t practise (no data, no light).
        </p>
      </div>
    </section>
  );
}
