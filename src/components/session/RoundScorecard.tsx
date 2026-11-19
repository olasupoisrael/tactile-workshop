// src/components/session/RoundScorecard.tsx
// End-of-round retention scorecard: SVG accuracy ring, topic mastery gains,
// unlocked stamps/gear, best combo streak, and a clear "Next up" CTA.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import type { NamedPersonId } from "@/components/avatar/people";
import type { PersonSpec } from "@/components/avatar/pivots";
import { SPRINGS } from "@/config/motion";
import { v, type Token } from "@/config/palette";
import { getCastLine } from "@/lib/cast-voice";
import type { Language, UiLanguage } from "@/lib/language-prefs";
import type { WorldId } from "@/lib/progress-storage";
import { speakText, stopSpeech } from "@/lib/speech-prefs";
import { UI_COPY } from "@/lib/ui-copy";
import { StreakBoltIcon } from "./SessionProgressBar";

export type RoundTopicSummary = {
  topicId: string;
  label: string;
  startPct: number;
  endPct: number;
  deltaPct: number;
};

function CheckCircleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.5l2.5 2.5 5-5.5" />
    </svg>
  );
}

function SpeakerIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  );
}

function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function AccuracyRing({
  accuracyPct,
  firstTryWins,
  totalCount,
  still,
}: {
  accuracyPct: number;
  firstTryWins: number;
  totalCount: number;
  still: boolean;
}) {
  const size = 116;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, accuracyPct));
  const targetOffset = circumference * (1 - clamped / 100);
  const ringStroke =
    clamped >= 80 ? v("leaf") : clamped >= 50 ? v("danfo") : v("ankara");

  return (
    <div
      className="relative w-28 h-28 shrink-0 flex items-center justify-center"
      data-testid="scorecard-accuracy-ring"
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full h-full"
        role="img"
        aria-label={`Round accuracy ${clamped}% (${firstTryWins} of ${totalCount} first try)`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={v("ink")}
          strokeOpacity={0.14}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringStroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={still ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={still ? { duration: 0 } : SPRINGS.pose}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-2xl leading-none text-ink">
          {clamped}%
        </span>
        <span className="font-mono text-[10px] font-bold uppercase text-ink/70 mt-0.5">
          {firstTryWins}/{totalCount} first try
        </span>
      </div>
    </div>
  );
}

export function RoundScorecard({
  worldId,
  worldTitle,
  accentToken,
  bandShort,
  hostId,
  hostName,
  pupilPerson,
  uiLang,
  contentLang,
  roundNumber,
  accuracyPct,
  firstTryWins,
  initialCount,
  bestCombo,
  recycledCount,
  streakDays,
  totalSolved,
  worldMastery,
  worldMasteryBoost,
  topicSummaries,
  worldStampUnlocked,
  hardHatUnlocked,
  tabletBadgeUnlocked,
  nextWorldTitle,
  nextWorldRoute,
  nextReason,
  still,
  onPlayFreshRound,
}: {
  worldId: WorldId;
  worldTitle: string;
  accentToken: Token;
  bandShort: string;
  hostId: NamedPersonId;
  hostName: string;
  pupilPerson: PersonSpec;
  uiLang: UiLanguage;
  contentLang: Language;
  roundNumber: number;
  accuracyPct: number;
  firstTryWins: number;
  initialCount: number;
  bestCombo: number;
  recycledCount: number;
  streakDays: number;
  totalSolved: number;
  worldMastery: number;
  worldMasteryBoost: number;
  topicSummaries: readonly RoundTopicSummary[];
  worldStampUnlocked: boolean;
  hardHatUnlocked: boolean;
  tabletBadgeUnlocked: boolean;
  nextWorldTitle: string;
  nextWorldRoute: string;
  nextReason: "weak-review" | "next-stop" | "continue";
  still: boolean;
  onPlayFreshRound: () => void;
}) {
  const sessionDoneLine = getCastLine(hostId, "sessionDone", uiLang, roundNumber);
  const copy = UI_COPY[uiLang];
  const [speakingSummary, setSpeakingSummary] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  function handleSpeakScorecard() {
    if (speakingSummary) {
      stopSpeech();
      setSpeakingSummary(false);
      return;
    }
    const summaryText = `${worldTitle} ${bandShort} round complete. Accuracy ${accuracyPct} percent, ${firstTryWins} of ${initialCount} first try. ${hostName}: ${sessionDoneLine}. World mastery ${worldMastery} percent. Next up: ${nextWorldTitle}.`;
    setSpeakingSummary(true);
    speakText(summaryText, {
      uiLang,
      onEnd: () => setSpeakingSummary(false),
    });
  }

  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={still ? { duration: 0 } : SPRINGS.panel}
      data-testid="session-complete-card"
      className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-5"
    >
      {/* Top celebration header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-4">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border-2 border-ink bg-leaf text-chalk px-3 py-0.5 font-mono text-xs font-bold uppercase">
              {contentLang === "pcm"
                ? "ROUND DON COMPLETE"
                : uiLang === "ha"
                  ? "ZANGO YA KAMMALA"
                  : uiLang === "yo"
                    ? "ÌPELE TI PARÍ"
                    : uiLang === "ig"
                      ? "AGBA EMECHIELE"
                      : "ROUND COMPLETE"}
            </span>
            <button
              type="button"
              onClick={handleSpeakScorecard}
              aria-pressed={speakingSummary}
              aria-label={speakingSummary ? "Stop reading summary" : "Read round summary aloud"}
              data-testid="scorecard-listen-btn"
              className={`min-h-[44px] min-w-[44px] rounded-full border-2 border-ink px-3 py-1 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer ${
                speakingSummary
                  ? "bg-adire text-chalk"
                  : "bg-chalk text-ink hover:bg-danfo"
              }`}
            >
              <SpeakerIcon className="w-3.5 h-3.5" />
              <span>{speakingSummary ? copy.stopListeningLabel : copy.listenLabel}</span>
            </button>
            {bestCombo >= 2 && (
              <span className="rounded-full border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1">
                <StreakBoltIcon className="w-3 h-3 text-ankara" />
                <span>Best {bestCombo}x streak</span>
              </span>
            )}
            {recycledCount > 0 && (
              <span className="rounded-full border-2 border-ink bg-ankara text-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase">
                Fix-it round cleared
              </span>
            )}
          </div>

          <h2 className="font-display text-xl sm:text-3xl leading-tight">
            {worldTitle} — {bandShort}
          </h2>

          {/* Host & Pupil AvatarBadges + Cast Session Done Line */}
          <div className="rounded-xl border-2 border-ink bg-danfo/20 p-3 flex items-center gap-3 mt-1">
            <div className="flex items-end shrink-0">
              <AvatarBadge
                who={hostId}
                size={48}
                ring="ink"
                bg={accentToken}
                mood="happy"
                pose="idle"
                still={still}
              />
              <AvatarBadge
                person={pupilPerson}
                size={36}
                ring="ink"
                bg="chalk"
                mood="happy"
                pose="idle"
                still={still}
                className="-ml-2.5"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[10px] font-bold uppercase text-ink/70">
                {hostName}
              </div>
              <p className="text-sm font-bold leading-snug text-ink">
                {sessionDoneLine}
              </p>
            </div>
          </div>
        </div>

        <AccuracyRing
          accuracyPct={accuracyPct}
          firstTryWins={firstTryWins}
          totalCount={initialCount}
          still={still}
        />
      </div>

      {/* Compact retention summary row (asymmetric 2+1 / 3-part inline strip) */}
      <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_0.8fr] gap-3">
        {/* Mastery gained per topic */}
        <div
          data-testid="scorecard-topic-mastery"
          className="rounded-xl border-2 border-ink bg-chalk p-3.5 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase text-ink">
              Mastery gained per topic
            </span>
            <span className="font-mono text-xs font-bold text-adire">
              World {worldMastery}%
              {worldMasteryBoost > 0 ? ` (+${worldMasteryBoost}%)` : ""}
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            {topicSummaries.map((topic) => (
              <li key={topic.topicId} className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate">{topic.label}</span>
                  <span className="font-mono shrink-0 inline-flex items-center gap-1.5">
                    <span>{topic.endPct}%</span>
                    {topic.deltaPct > 0 && (
                      <span className="rounded-lg bg-leaf text-chalk px-1.5 py-0.5 text-[10px]">
                        +{topic.deltaPct}%
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full border border-ink bg-chalk overflow-hidden">
                  <motion.div
                    initial={still ? false : { scaleX: topic.startPct / 100 }}
                    animate={{ scaleX: topic.endPct / 100 }}
                    transition={still ? { duration: 0 } : SPRINGS.panel}
                    style={{ originX: 0 }}
                    className="h-full w-full rounded-full bg-leaf"
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Streak & Stamps column */}
        <div className="flex flex-col gap-2.5">
          <div className="rounded-xl border-2 border-ink bg-adire text-chalk p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase text-chalk/80">
                Daily Streak
              </div>
              <div className="font-display text-2xl text-danfo">
                {streakDays}d
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono text-[10px] font-bold uppercase text-chalk/80">
                Total Solved
              </div>
              <div className="font-display text-2xl text-chalk">
                {totalSolved}
              </div>
            </div>
          </div>

          <div
            data-testid="scorecard-stamps"
            className="rounded-xl border-2 border-ink bg-chalk p-3 flex flex-col gap-2"
          >
            <span className="font-mono text-[11px] font-bold uppercase text-ink/75">
              Stamps & Gear
            </span>

            {worldStampUnlocked ? (
              <div className="rounded-lg border-2 border-ink bg-leaf text-chalk px-2.5 py-2 font-mono text-xs font-bold flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 shrink-0" />
                <span>
                  {worldTitle} ({bandShort}) Stamp
                </span>
              </div>
            ) : (
              <div className="rounded-lg border border-ink bg-danfo/25 text-ink px-2.5 py-2 font-mono text-xs font-bold">
                Score 60%+ first try to unlock the {worldTitle} stamp.
              </div>
            )}

            {worldId === "workshop" && hardHatUnlocked && (
              <div className="rounded-lg border-2 border-ink bg-danfo text-ink px-2.5 py-2 flex items-center justify-between gap-2 font-mono text-xs font-bold">
                <span>Engineer Hard Hat unlocked</span>
                <Link
                  href="/pupil"
                  className="rounded-lg border border-ink bg-ink text-danfo px-2 py-1 text-[10px] uppercase hover:bg-adire hover:text-chalk"
                >
                  Equip
                </Link>
              </div>
            )}

            {worldId === "solar-lab" && tabletBadgeUnlocked && (
              <div className="rounded-lg border-2 border-ink bg-adire text-chalk px-2.5 py-2 font-mono text-xs font-bold">
                Solar Lab Tablet Badge unlocked
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Clear "Next up" CTA + Round actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Link
          href={nextWorldRoute}
          data-testid="next-up-cta"
          className="min-h-[48px] flex-1 sm:flex-none rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-5 py-2.5 font-display text-base inline-flex items-center justify-center gap-2 hover:bg-ankara hover:text-ink"
        >
          <span>
            {nextReason === "weak-review"
              ? `Next up: Review in ${nextWorldTitle}`
              : `Next up: ${nextWorldTitle}`}
          </span>
          <ArrowRightIcon />
        </Link>

        <motion.button
          type="button"
          onClick={onPlayFreshRound}
          whileTap={still ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          data-testid="new-round-btn"
          className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-ink text-danfo px-4 py-2.5 font-display text-base cursor-pointer hover:bg-adire hover:text-chalk"
        >
          Play Fresh Round
        </motion.button>

        <Link
          href="/report"
          data-testid="scorecard-report-link"
          className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center hover:bg-ink hover:text-danfo"
        >
          {copy.progressReport}
        </Link>

        <Link
          href="/"
          className="min-h-[48px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center hover:bg-ink hover:text-chalk"
        >
          {copy.backToMap}
        </Link>
      </div>
    </motion.div>
  );
}
