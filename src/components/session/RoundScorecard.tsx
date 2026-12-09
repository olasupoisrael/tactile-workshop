// src/components/session/RoundScorecard.tsx
// End-of-round retention scorecard: SVG accuracy ring, topic mastery gains,
// unlocked stamps/gear, best combo streak, and a clear "Next up" CTA.
"use client";

import { QuickRatingCard } from "@/components/feedback/QuickRatingCard";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AccountAuthModal } from "@/components/auth/AccountAuthModal";
import { useAuthSession } from "@/lib/supabase-auth";
import type { NamedPersonId } from "@/components/avatar/people";
import type { PersonSpec } from "@/components/avatar/pivots";
import { SPRINGS } from "@/config/motion";
import { v, type Token } from "@/config/palette";
import { getCastLine } from "@/lib/cast-voice";
import type { Language, UiLanguage } from "@/lib/language-prefs";
import type { ClassBand, WorldId } from "@/lib/progress-storage";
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
          strokeOpacity={0.1}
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
        <span className="font-display font-black text-2xl leading-none text-ink">
          {clamped}%
        </span>
        <span className="font-mono text-[10px] font-bold text-ink/65 mt-0.5">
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
  band,
  bandShort,
  focusTopicId,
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
  isWelcomeWarmup = false,
  onPlayFreshRound,
}: {
  worldId: WorldId;
  worldTitle: string;
  accentToken: Token;
  band?: ClassBand;
  bandShort: string;
  focusTopicId?: string;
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
  isWelcomeWarmup?: boolean;
  onPlayFreshRound: () => void;
}) {
  const sessionDoneLine = getCastLine(hostId, "sessionDone", uiLang, roundNumber);
  const copy = UI_COPY[uiLang];
  const [speakingSummary, setSpeakingSummary] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [justSignedUp, setJustSignedUp] = useState(false);
  const authSession = useAuthSession();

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
      className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-5 sm:p-6 flex flex-col gap-5"
    >
      {/* Top celebration header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-line pb-4">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-leaf text-chalk px-3 py-0.5 text-xs font-extrabold">
              {isWelcomeWarmup
                ? "Warm-Up Complete!"
                : contentLang === "pcm"
                  ? "Round Complete!"
                  : uiLang === "ha"
                    ? "Zango Ya Kammala"
                    : uiLang === "yo"
                      ? "Ìpele Ti Parí"
                      : uiLang === "ig"
                        ? "Agba Emechiele"
                        : "Round Complete!"}
            </span>
            <button
              type="button"
              onClick={handleSpeakScorecard}
              aria-pressed={speakingSummary}
              aria-label={speakingSummary ? "Stop reading summary" : "Read round summary aloud"}
              data-testid="scorecard-listen-btn"
              className={`min-h-[44px] min-w-[44px] rounded-full border-2 px-3 py-1 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                speakingSummary
                  ? "border-adire-lip bg-adire text-chalk"
                  : "border-line-strong bg-surface-soft text-ink hover:bg-danfo/30"
              }`}
            >
              <SpeakerIcon className="w-3.5 h-3.5" />
              <span>{speakingSummary ? copy.stopListeningLabel : copy.listenLabel}</span>
            </button>
            {bestCombo >= 2 && (
              <span className="rounded-full border border-danfo-lip bg-danfo/30 text-ink px-2.5 py-0.5 text-xs font-extrabold inline-flex items-center gap-1">
                <StreakBoltIcon className="w-3 h-3 text-ankara" />
                <span>Best {bestCombo}x streak</span>
              </span>
            )}
            {recycledCount > 0 && (
              <span className="rounded-full bg-ankara text-ink px-2.5 py-0.5 text-xs font-extrabold">
                Fix-it round cleared
              </span>
            )}
          </div>

          <h2 className="font-display font-black text-2xl sm:text-3xl leading-tight">
            {worldTitle} — {bandShort}
          </h2>

          {/* Host & Pupil AvatarBadges + Cast Session Done Line */}
          <div className="rounded-2xl border-2 border-line bg-surface-soft p-3.5 flex items-center gap-3 mt-1">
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
              <div className="text-xs font-extrabold text-adire">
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

      {/* Compact retention summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_0.8fr] gap-3.5">
        {/* Mastery gained per topic */}
        <div
          data-testid="scorecard-topic-mastery"
          className="rounded-2xl border-2 border-line bg-surface-soft p-4 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-extrabold text-sm text-ink">
              Topic Mastery Gained
            </span>
            <span className="font-mono text-xs font-bold text-adire">
              World {worldMastery}%
              {worldMasteryBoost > 0 ? ` (+${worldMasteryBoost}%)` : ""}
            </span>
          </div>

          <ul className="flex flex-col gap-2.5">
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
                <div className="h-2.5 w-full rounded-full border border-line-strong bg-surface overflow-hidden">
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
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-chalk/80">
                Daily Streak
              </div>
              <div className="font-display font-black text-2xl text-danfo">
                {streakDays}d
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-chalk/80">
                Total Solved
              </div>
              <div className="font-display font-black text-2xl text-chalk">
                {totalSolved}
              </div>
            </div>
          </div>

          <div
            data-testid="scorecard-stamps"
            className="rounded-2xl border-2 border-line bg-surface-soft p-3.5 flex flex-col gap-2"
          >
            <span className="font-display font-extrabold text-xs text-ink/75">
              Stamps &amp; Gear
            </span>

            {worldStampUnlocked ? (
              <div className="rounded-xl bg-leaf text-chalk px-3 py-2 text-xs font-bold flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 shrink-0" />
                <span>
                  {worldTitle} ({bandShort}) Stamp
                </span>
              </div>
            ) : (
              <div className="rounded-xl border border-danfo-lip bg-danfo/20 text-ink px-3 py-2 text-xs font-bold">
                Score 60%+ first try to earn the {worldTitle} stamp.
              </div>
            )}

            {worldId === "workshop" && hardHatUnlocked && (
              <div className="rounded-xl border border-danfo-lip bg-danfo text-ink px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold">
                <span>Engineer Hard Hat unlocked</span>
                <Link
                  href="/pupil"
                  className="rounded-lg bg-ink text-danfo px-2.5 py-1 text-[11px] font-bold hover:bg-adire hover:text-chalk"
                >
                  Equip
                </Link>
              </div>
            )}

            {worldId === "solar-lab" && tabletBadgeUnlocked && (
              <div className="rounded-xl bg-adire text-chalk px-3 py-2 text-xs font-bold">
                Solar Lab Tablet Badge unlocked
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Peak-motivation post-celebration signup on Welcome Warm-Up vs standard next step */}
      {isWelcomeWarmup && !authSession ? (
        <div
          data-testid="scorecard-welcome-signup-card"
          className="rounded-2xl border-2 border-leaf-lip bg-leaf/10 p-4 flex flex-col gap-3"
        >
          <div>
            <p className="font-display font-black text-base text-ink">
              Great start! Save your streak to a free account
            </p>
            <p className="text-xs text-ink/75 mt-0.5">
              Keep your progress, avatar, and streaks synced across any phone or computer.
            </p>
          </div>
          <button
            type="button"
            data-testid="scorecard-welcome-signup-btn"
            onClick={() => setAuthOpen(true)}
            className="min-h-[52px] w-full rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-adire hover:border-adire-lip"
          >
            <span>Create Free Account &amp; Save Streak</span>
            <ArrowRightIcon />
          </button>
          <div className="flex items-center justify-center">
            <Link
              href="/"
              data-testid="scorecard-continue-guest-link"
              className="min-h-[42px] rounded-xl px-3 py-1.5 font-display font-bold text-xs text-ink/75 inline-flex items-center gap-1 hover:bg-surface-soft hover:text-ink"
            >
              <span>Continue without an account</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Confirmation banner right after creating an account from Warm-Up Scorecard */}
          {justSignedUp && authSession && (
            <div
              role="status"
              data-testid="scorecard-account-saved-banner"
              className="rounded-xl border-2 border-leaf-lip bg-leaf/15 px-3.5 py-2.5 text-xs font-extrabold text-ink flex items-center gap-2"
            >
              <CheckCircleIcon className="w-4 h-4 text-leaf shrink-0" />
              <span>Account created &amp; streak synced to {authSession.email}!</span>
            </div>
          )}

          {/* Guests: offer to save progress after a finished round (play first, sign up later) */}
          {!authSession && (
            <div
              data-testid="scorecard-save-prompt"
              className="rounded-xl border-2 border-adire-lip bg-adire/10 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <p className="text-xs text-ink">
                <span className="font-display font-extrabold">Keep this progress safe.</span>{" "}
                A free account syncs it to any phone.
              </p>
              <button
                type="button"
                data-testid="scorecard-save-btn"
                onClick={() => setAuthOpen(true)}
                className="min-h-[40px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-3 py-1 font-display font-extrabold text-xs cursor-pointer hover:bg-ink"
              >
                Save progress
              </button>
            </div>
          )}

          {/* One clear next step; everything else is a quiet secondary link */}
          <div className="flex flex-col gap-2 pt-1">
            <Link
              href={isWelcomeWarmup ? "/" : nextWorldRoute}
              data-testid="next-up-cta"
              className="min-h-[52px] w-full rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2.5 font-display font-extrabold text-base inline-flex items-center justify-center gap-2 hover:bg-ankara hover:border-ankara-lip hover:text-ink"
            >
              <span>
                {isWelcomeWarmup
                  ? "Explore Your Learning Path"
                  : nextReason === "weak-review"
                    ? `Next up: Review in ${nextWorldTitle}`
                    : `Next up: ${nextWorldTitle}`}
              </span>
              <ArrowRightIcon />
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-1">
              <button
                type="button"
                onClick={onPlayFreshRound}
                data-testid="new-round-btn"
                className="min-h-[44px] rounded-xl px-3 py-1.5 font-display font-extrabold text-sm text-adire cursor-pointer hover:bg-adire/10"
              >
                {accuracyPct < 60 ? "Try this world again" : "Play another round"}
              </button>
              {band && (
                <Link
                  href={`/pods?new=1&w=${worldId}&b=${band}${focusTopicId ? `&t=${encodeURIComponent(focusTopicId)}` : ""}&title=${encodeURIComponent(`${bandShort}: ${worldTitle}`.slice(0, 60))}`}
                  data-testid="scorecard-challenge-pod-link"
                  className="min-h-[44px] rounded-xl px-3 py-1.5 font-display font-extrabold text-sm text-leaf inline-flex items-center hover:bg-leaf/10"
                >
                  Challenge friends on this
                </Link>
              )}
              <Link
                href="/report"
                data-testid="scorecard-report-link"
                className="min-h-[44px] rounded-xl px-3 py-1.5 font-display font-extrabold text-sm text-ink/75 inline-flex items-center hover:bg-surface-soft hover:text-ink"
              >
                {copy.progressReport}
              </Link>
              <Link
                href="/"
                className="min-h-[44px] rounded-xl px-3 py-1.5 font-display font-extrabold text-sm text-ink/75 inline-flex items-center hover:bg-surface-soft hover:text-ink"
              >
                {copy.backToMap}
              </Link>
            </div>
          </div>
        </>
      )}

      {authOpen && (
        <AccountAuthModal
          open={authOpen}
          defaultTab="signup"
          onClose={() => setAuthOpen(false)}
          onSignedIn={() => setJustSignedUp(true)}
        />
      )}
      {!isWelcomeWarmup && <QuickRatingCard context={`after a ${bandShort} round in ${worldTitle}`} />}
    </motion.div>
  );
}
