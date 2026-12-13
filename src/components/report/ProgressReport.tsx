// src/components/report/ProgressReport.tsx
// Learner, parent & teacher progress report: printable mastery summary,
// WhatsApp sharing, and seamless cross-device SabiMaths Account sync.
"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { AppShell } from "@/components/nav/AppShell";
import { MeHubTabs, ParentHubTabs } from "@/components/nav/HubTabs";
import { SkillBadges } from "./SkillBadges";
import { ChapterMap } from "./ChapterMap";
import { useLanguage } from "@/lib/language-prefs";
import { useRolePrefs } from "@/lib/role-prefs";
import { APP_NAME } from "@/config/brand";
import {
  CLASS_BAND_META,
  CLASS_BANDS,
  useProgress,
  useTodayIsoDate,
  type ClassBand,
} from "@/lib/progress-storage";
import {
  buildProgressSummary,
  buildShareText,
  buildWhatsAppUrl,
} from "@/lib/progress-share";
import { usePupilPerson } from "@/lib/pupil-storage";

function getSiteUrl(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return window.location.origin;
}

let cachedTodayLabel: string | null = null;
function getTodayLabel(): string {
  if (cachedTodayLabel === null) {
    cachedTodayLabel = new Date().toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return cachedTodayLabel;
}
const noopSubscribe = () => () => {};

function useTodayLabel(): string {
  return useSyncExternalStore(noopSubscribe, getTodayLabel, () => "");
}

function MasteryBar({ pct, label }: { pct: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-3 w-full rounded-full border border-line-strong bg-surface-soft overflow-hidden"
    >
      <div className="h-full bg-leaf rounded-full" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressReport() {
  const rolePrefs = useRolePrefs();
  const progress = useProgress();
  const reportLang = useLanguage();
  const pupilPerson = usePupilPerson();
  const [bandChoice, setBand] = useState<ClassBand | null>(null);
  const band = bandChoice ?? progress.classBand;
  const [copied, setCopied] = useState(false);

  const todayIso = useTodayIsoDate();
  const summary = buildProgressSummary(progress, pupilPerson.name, band, todayIso);
  const today = useTodayLabel();

  async function copyShareSummary(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  async function handleShare() {
    const shareText = buildShareText(summary, getSiteUrl());
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: `${APP_NAME} progress`, text: shareText });
        return;
      } catch {
        // User cancelled or share unsupported: fall through to WhatsApp link.
      }
    }
    window.open(buildWhatsAppUrl(shareText), "_blank", "noopener,noreferrer");
  }

  const isParentView = rolePrefs.role === "parent";

  return (
    <AppShell active={isParentView ? "parent" : "me"}>
      <div className="mx-auto w-full max-w-4xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-5 print:p-0">
        {isParentView ? <ParentHubTabs active="report" /> : <MeHubTabs active="report" />}

        {/* Report Card */}
        <section
          aria-label="Progress summary"
          data-testid="report-card"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-4 sm:p-6 flex flex-col gap-5 print:border-none"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <AvatarBadge person={pupilPerson} size={60} ring="ink" bg="danfo" mood="happy" still />
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink/65 inline-flex items-center gap-1.5">
                  <BrandLogo size={18} variant="dark" className="shrink-0" />
                  <span>
                    {APP_NAME}
                    {today ? ` · ${today}` : ""}
                  </span>
                </p>
                <h1 className="font-display font-black text-xl sm:text-2xl leading-tight truncate">
                  {summary.pupilName}
                </h1>
                <p className="text-xs font-bold text-adire">{CLASS_BAND_META[band].track.en}</p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Class level shown in report"
              className="inline-flex flex-wrap rounded-xl border-2 border-line bg-surface-soft p-0.5 gap-0.5 print:hidden"
            >
              {CLASS_BANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={band === b}
                  data-testid={`report-band-${b}`}
                  onClick={() => setBand(b)}
                  className={`min-h-[40px] rounded-lg px-2.5 py-1 font-display font-extrabold text-xs cursor-pointer ${
                    band === b
                      ? "bg-danfo text-ink"
                      : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {CLASS_BAND_META[b].short}
                  {summary.practicedBands.includes(b) && band !== b ? " ·" : ""}
                </button>
              ))}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2.5">
            {[
              { label: "Questions solved", value: String(summary.totalSolved) },
              { label: "Rounds played", value: String(summary.totalSessions) },
              { label: "Day streak", value: `${summary.streakDays}d` },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-surface-soft p-3.5">
                <dt className="text-xs font-bold text-ink/65">{s.label}</dt>
                <dd className="font-display font-black text-2xl mt-0.5">{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* On screen the Skills card below lists the same worlds, so this list is for print only. */}
          <div className="hidden print:flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display font-extrabold text-base sm:text-lg">Progress by topic</h2>
              <div className="flex items-center gap-2 font-mono text-xs font-bold">
                <span>
                  {summary.readinessGrade} · {summary.overallMasteryPct}%
                </span>
                <span
                  data-testid="report-verification-tag"
                  className="rounded-full border border-danfo-lip bg-danfo/30 px-2.5 py-0.5 text-[10px]"
                >
                  Ref {summary.verificationTag}
                </span>
              </div>
            </div>
            <ul className="flex flex-col gap-2.5">
              {summary.worlds.map((w) => (
                <li key={w.worldId} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-sm font-bold">
                    <span className="truncate">
                      {w.title}
                      {w.stampEarned && (
                        <span className="ml-2 rounded-full bg-leaf text-chalk px-2 py-0.5 text-[10px] font-extrabold">
                          Stamp
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-xs text-ink/70 shrink-0">
                      {w.masteryPct}% · {w.practicedTopics}/{w.totalTopics} topics
                    </span>
                  </div>
                  <MasteryBar pct={w.masteryPct} label={`${w.title} mastery`} />
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 border-t-2 border-line pt-4">
            <h2 className="font-display font-extrabold text-base sm:text-lg">Practise next</h2>
            {summary.weakTopics.length === 0 ? (
              <p className="text-sm text-ink/75">
                No missed topics yet at this level. Keep playing one round a day.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5" data-testid="report-weak-topics">
                {summary.weakTopics.map((t) => (
                  <li
                    key={`${t.worldId}-${t.topicId}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-soft px-3.5 py-2.5 text-sm"
                  >
                    <span className="font-bold">
                      {t.topicLabel} <span className="font-normal text-ink/65">· {t.worldTitle}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold shrink-0">
                        missed {t.missedCount}x
                      </span>
                      <Link
                        href={t.href}
                        className="min-h-[40px] rounded-xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-3 py-1 font-display font-extrabold text-xs inline-flex items-center hover:bg-ankara hover:border-ankara-lip print:hidden"
                      >
                        Drill &rarr;
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              data-testid="report-share-btn"
              onClick={handleShare}
              className="min-h-[44px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-ink"
            >
              Share on WhatsApp
            </button>
            <button
              type="button"
              onClick={() => copyShareSummary(buildShareText(summary, getSiteUrl()))}
              className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-danfo/25"
            >
              {copied ? "Copied!" : "Copy Summary"}
            </button>
            <button
              type="button"
              data-testid="report-print-btn"
              onClick={() => window.print()}
              className="min-h-[44px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-xs sm:text-sm cursor-pointer hover:bg-danfo/25"
            >
              Print / Save PDF
            </button>
          </div>
        </section>

        <ChapterMap progress={progress} band={band} />
        <SkillBadges progress={progress} band={band} lang={reportLang} />

      </div>

    </AppShell>
  );
}
