// src/components/home/HomeView.tsx
// Dual-portal learner home: warm winding S-curve road map for Primary School
// (P1-3, P4-6) and calm vertical course path for Secondary Studio (JSS, SSS).
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { PEOPLE } from "@/components/avatar/people";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SchoolSwitcherModal } from "@/components/nav/SchoolSwitcherModal";
import { SettingsMenu } from "@/components/nav/SettingsMenu";
import { APP_NAME } from "@/config/brand";
import { SPRINGS } from "@/config/motion";
import { v, type Token } from "@/config/palette";
import { getCastLine } from "@/lib/cast-voice";
import { speakCastLine, stopSpeech } from "@/lib/speech-prefs";
import { UI_COPY, getWorldTitleForUi } from "@/lib/ui-copy";
import {
  CURRICULUM_WORLDS,
  WORLD_META_MAP,
  getBandTopicCount,
} from "@/lib/curriculum/world-meta";
import type { WorldMeta, WorldTopicMeta } from "@/lib/curriculum/types";
import { useLanguage, useUiLanguage, type Language, type UiLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  CLASS_BAND_META,
  getExamReadiness,
  getRecommendedNextWorld,
  getWeakTopicsForBand,
  getWorldMasteryPct,
  isPrimaryBand,
  isTopicReviewDue,
  masteryKey,
  setClassBand,
  setSecondaryFocus,
  switchSchoolPortal,
  useProgress,
  useTodayIsoDate,
  type ClassBand,
  type ProgressState,
  type SchoolPortal,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { usePupilPerson } from "@/lib/pupil-storage";

const WORLD_BG_TOKEN: Record<WorldId, Token> = {
  "motor-park": "danfo",
  market: "laterite",
  football: "leaf",
  workshop: "ankara",
  "solar-lab": "adire",
  tailor: "ankara",
  clinic: "leaf",
  "exam-hall": "ink",
};

const PRIMARY_STOP_ALIGN: readonly string[] = [
  "md:self-start md:ml-4 lg:ml-8",
  "md:self-end md:mr-4 lg:mr-8",
  "md:self-start md:ml-14 lg:ml-24",
  "md:self-end md:mr-6 lg:mr-12",
  "md:self-start md:ml-4 lg:ml-10",
  "md:self-end md:mr-8 lg:mr-16",
  "md:self-start md:ml-10 lg:ml-20",
  "md:self-center",
];

type DomainKey = "algebra" | "geometry" | "calculus" | "logic";

type DomainStat = {
  key: DomainKey;
  title: string;
  avgPct: number;
  masteredCount: number;
  totalCount: number;
};

const CALCULUS_OR_MOTION_TOPICS = new Set([
  "fb-calc-diff",
  "fb-calc-int",
  "mp-kinematics-suvat",
  "mp-vector-dot",
  "ws-statics-force",
  "mp-ratio-fuel",
  "mp-unit-rate",
  "mp-dist-time",
  "fb-median-mode",
  "fb-range-var",
]);

const GEOMETRY_TOPICS = new Set([
  "ws-pythagoras",
  "ws-poly-angle",
  "ws-cylinder-vol",
  "ws-congruent-scale",
  "ws-circle-thm",
  "ws-trig-elev",
  "ws-sector-arc",
  "ws-cosine-rule",
  "mp-bearing-bus",
  "mp-coord-grad",
  "mp-coord-dist",
  "mp-midpoint-line",
]);

function classifyTopicDomain(worldId: WorldId, topicId: string): DomainKey {
  if (topicId.startsWith("sl-") || worldId === "solar-lab") return "logic";
  if (CALCULUS_OR_MOTION_TOPICS.has(topicId) || topicId === "cl-exp-decay") return "calculus";
  if (
    GEOMETRY_TOPICS.has(topicId) ||
    worldId === "workshop" ||
    (worldId === "tailor" && topicId !== "tl-linear-prog")
  ) {
    return "geometry";
  }
  if (worldId === "clinic" && (topicId === "cl-grouped-mean" || topicId === "cl-cum-freq" || topicId === "cl-quartile-iqr" || topicId === "cl-std-dev")) {
    return "logic";
  }
  if (worldId === "motor-park") return "calculus";
  return "algebra";
}

function computeSecondaryDomains(
  progress: ProgressState,
  band: ClassBand,
): DomainStat[] {
  const buckets: Record<DomainKey, { sum: number; mastered: number; total: number }> = {
    algebra: { sum: 0, mastered: 0, total: 0 },
    geometry: { sum: 0, mastered: 0, total: 0 },
    calculus: { sum: 0, mastered: 0, total: 0 },
    logic: { sum: 0, mastered: 0, total: 0 },
  };

  for (const world of CURRICULUM_WORLDS) {
    if (world.id === "exam-hall") continue;
    for (const topic of world.bandTopics[band]) {
      const domain = classifyTopicDomain(world.id, topic.id);
      const entry = progress.topicMastery[masteryKey(band, topic.id)];
      buckets[domain].total += 1;
      buckets[domain].sum += entry?.masteryPct ?? 0;
      if (entry?.mastered) buckets[domain].mastered += 1;
    }
  }

  const labels: Record<DomainKey, string> = {
    algebra: "Algebra",
    geometry: "Geometry",
    calculus: band === "sss" ? "Calculus" : "Rates",
    logic: "Logic",
  };

  const order: readonly DomainKey[] = ["algebra", "geometry", "calculus", "logic"];
  return order.map((key) => {
    const b = buckets[key];
    return {
      key,
      title: labels[key],
      avgPct: b.total > 0 ? Math.round(b.sum / b.total) : 0,
      masteredCount: b.mastered,
      totalCount: b.total,
    };
  });
}

function getActiveTopicsForWorld(
  world: WorldMeta,
  band: ClassBand,
  focus: SecondaryFocus,
): readonly WorldTopicMeta[] {
  const all = world.bandTopics[band];
  if (band !== "sss" || world.id === "exam-hall" || focus === "all") {
    return all;
  }
  const filtered = all.filter((t) =>
    focus === "further" ? t.track === "further" : t.track !== "further",
  );
  return filtered.length > 0 ? filtered : all;
}

function getWorldScorePct(
  progress: ProgressState,
  world: WorldMeta,
  band: ClassBand,
  topics: readonly WorldTopicMeta[],
): number {
  if (world.id === "exam-hall") {
    return progress.totalSessions > 0 &&
      progress.unlockedStamps.includes(`stamp:exam-hall:${band}`)
      ? 100
      : 0;
  }
  return getWorldMasteryPct(
    progress,
    world.id,
    band,
    topics.map((t) => t.id),
  );
}

function getSecondaryNextTopicTitle(
  progress: ProgressState,
  recMeta: WorldMeta,
  band: ClassBand,
  focus: SecondaryFocus,
  lang: Language,
): string {
  if (recMeta.id === "exam-hall") {
    return band === "sss" ? "WAEC Mixed Checkpoint" : "BECE Mixed Checkpoint";
  }
  const active = getActiveTopicsForWorld(recMeta, band, focus);
  const unmastered = active.find(
    (t) => !progress.topicMastery[masteryKey(band, t.id)]?.mastered,
  );
  return (unmastered ?? active[0])?.label[lang] ?? recMeta.title[lang];
}

/* --- Flat SVG Icons (zero emojis) --- */

function StreakBoltIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13 2L4 14h6l-1 8 11-13h-6l-1-7z" />
    </svg>
  );
}

function CheckBadgeIcon({ className = "w-4 h-4" }: { className?: string }) {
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

function StarIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5z" />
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

function SwitchPortalIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <path d="M7 7h11l-3-3M17 17H6l3 3" />
    </svg>
  );
}

function ChevronIcon({
  expanded,
  className = "w-4 h-4",
}: {
  expanded: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={expanded ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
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

type NodeStatus = "completed" | "current" | "upcoming";

function PrimaryStopMedallion({
  world,
  pct,
  status,
  still,
}: {
  world: WorldMeta;
  pct: number;
  status: NodeStatus;
  still: boolean;
}) {
  const isExamHall = world.id === "exam-hall";

  if (isExamHall) {
    return (
      <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
        {status === "current" && !still && (
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.96, opacity: 0.8 }}
            animate={{ scale: 1.1, opacity: 0.2 }}
            transition={{ ...SPRINGS.pose, repeat: Infinity, repeatType: "reverse" }}
            className="absolute inset-1 rounded-2xl border-4 border-danfo pointer-events-none"
          />
        )}
        <svg viewBox="0 0 112 112" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <polygon
            points="34,6 78,6 106,34 106,78 78,106 34,106 6,78 6,34"
            fill={v("ink")}
            stroke={status === "completed" ? v("leaf") : v("danfo")}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
        <div className="relative z-10">
          <AvatarBadge
            who={world.hostId}
            size={80}
            ring={status === "completed" ? "leaf" : "danfo"}
            bg="ink"
            mood="determined"
            still={still}
          />
        </div>
        {status === "completed" && (
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -right-1 z-20 w-7 h-7 rounded-full border-2 border-ink bg-leaf text-chalk flex items-center justify-center"
          >
            <CheckBadgeIcon className="w-4 h-4" />
          </span>
        )}
      </div>
    );
  }

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const fillPct = status === "completed" ? 100 : pct;
  const offset = circumference * (1 - fillPct / 100);

  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      {status === "current" && !still && (
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.96, opacity: 0.85 }}
          animate={{ scale: 1.14, opacity: 0.15 }}
          transition={{ ...SPRINGS.pose, repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-0 rounded-full border-4 border-ankara pointer-events-none"
        />
      )}
      <svg viewBox="0 0 96 96" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={v("ink")}
          strokeOpacity={status === "upcoming" ? "0.14" : "0.2"}
          strokeWidth="6"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={
            status === "completed"
              ? v("leaf")
              : status === "current"
                ? v("ankara")
                : v("danfo")
          }
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 48 48)"
        />
      </svg>
      <AvatarBadge
        who={world.hostId}
        size={74}
        ring={status === "completed" ? "leaf" : "ink"}
        bg={WORLD_BG_TOKEN[world.id]}
        mood={status === "upcoming" ? "neutral" : "happy"}
        still={still}
      />
      {status === "completed" && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 z-10 w-6 h-6 rounded-full border-2 border-ink bg-leaf text-chalk flex items-center justify-center"
        >
          <CheckBadgeIcon className="w-3.5 h-3.5" />
        </span>
      )}
    </div>
  );
}

export function HomeView({ isDev = false }: { isDev?: boolean }) {
  const lang = useLanguage();
  const uiLang = useUiLanguage();
  const motionEnabled = useMotionEnabled();
  const progress = useProgress();
  const pupilPerson = usePupilPerson();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const band = progress.classBand;
  const isPrimary = isPrimaryBand(band);
  const bandMeta = CLASS_BAND_META[band];
  const recommended = getRecommendedNextWorld(progress);
  const recMeta = WORLD_META_MAP[recommended.worldId];
  const weakForBand = getWeakTopicsForBand(progress, band);
  const stampsInBand = CURRICULUM_WORLDS.filter((w) =>
    progress.unlockedStamps.includes(`stamp:${w.id}:${band}`),
  ).length;
  const still = !motionEnabled;

  const showLaunchBanner =
    !progress.schoolPicked && progress.totalSolved === 0 && !bannerDismissed;

  function handlePortalSelect(
    portal: SchoolPortal,
    nextBand: ClassBand,
    focus?: SecondaryFocus,
  ) {
    switchSchoolPortal(portal, nextBand);
    if (focus) {
      setSecondaryFocus(focus);
    }
    setBannerDismissed(true);
    setSwitcherOpen(false);
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-chalk text-ink flex flex-col overflow-x-hidden focus:outline-none"
    >
      {isPrimary ? (
        <PrimaryPortalView
          lang={lang}
          uiLang={uiLang}
          motionEnabled={motionEnabled}
          still={still}
          isDev={isDev}
          band={band}
          bandMeta={bandMeta}
          progress={progress}
          pupilPerson={pupilPerson}
          recommended={recommended}
          recMeta={recMeta}
          weakForBandCount={weakForBand.length}
          stampsInBand={stampsInBand}
          showLaunchBanner={showLaunchBanner}
          onDismissBanner={() => {
            switchSchoolPortal("primary", band);
            setBannerDismissed(true);
          }}
          onQuickPickPortal={handlePortalSelect}
          onOpenSwitcher={() => setSwitcherOpen(true)}
        />
      ) : (
        <SecondaryStudioView
          lang={lang}
          uiLang={uiLang}
          motionEnabled={motionEnabled}
          still={still}
          isDev={isDev}
          band={band}
          bandMeta={bandMeta}
          progress={progress}
          pupilPerson={pupilPerson}
          recommended={recommended}
          recMeta={recMeta}
          weakForBandCount={weakForBand.length}
          stampsInBand={stampsInBand}
          onOpenSwitcher={() => setSwitcherOpen(true)}
        />
      )}

      <SchoolSwitcherModal
        open={switcherOpen}
        currentBand={band}
        currentFocus={progress.secondaryFocus}
        onClose={() => setSwitcherOpen(false)}
        onSelect={handlePortalSelect}
      />
    </main>
  );
}

type PortalViewSharedProps = {
  lang: Language;
  uiLang: UiLanguage;
  motionEnabled: boolean;
  still: boolean;
  isDev: boolean;
  band: ClassBand;
  bandMeta: (typeof CLASS_BAND_META)[ClassBand];
  progress: ProgressState;
  pupilPerson: ReturnType<typeof usePupilPerson>;
  recommended: ReturnType<typeof getRecommendedNextWorld>;
  recMeta: WorldMeta;
  weakForBandCount: number;
  stampsInBand: number;
  onOpenSwitcher: () => void;
};

/* ============================================================================
   PORTAL 1: PRIMARY SCHOOL WORLD (P1-3, P4-6)
   ============================================================================ */

function PrimaryPortalView({
  lang,
  uiLang,
  motionEnabled,
  still,
  isDev,
  band,
  bandMeta,
  progress,
  pupilPerson,
  recommended,
  recMeta,
  weakForBandCount,
  stampsInBand,
  showLaunchBanner,
  onDismissBanner,
  onQuickPickPortal,
  onOpenSwitcher,
}: PortalViewSharedProps & {
  showLaunchBanner: boolean;
  onDismissBanner: () => void;
  onQuickPickPortal: (
    portal: SchoolPortal,
    band: ClassBand,
    focus?: SecondaryFocus,
  ) => void;
}) {
  const primaryBands: readonly ClassBand[] = ["p1_3", "p4_6"];
  const guideGreeting = getCastLine(recMeta.hostId, "greeting", uiLang);
  const copy = UI_COPY[uiLang];
  const recWorldTitle = getWorldTitleForUi(recMeta.id, recMeta.title[lang], uiLang);
  const [speakingHostKey, setSpeakingHostKey] = useState<string | null>(null);
  const hostVoiceKey = `${recMeta.hostId}:${uiLang}`;
  const isSpeakingHost = speakingHostKey === hostVoiceKey;

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [hostVoiceKey]);

  function handleToggleHostGreeting() {
    if (isSpeakingHost) {
      stopSpeech();
      setSpeakingHostKey(null);
      return;
    }
    setSpeakingHostKey(hostVoiceKey);
    speakCastLine(recMeta.hostId, "greeting", uiLang, 0, {
      onEnd: () => setSpeakingHostKey((cur) => (cur === hostVoiceKey ? null : cur)),
    });
  }

  return (
    <>
      {/* Clean Single-Row Warm Danfo Primary Header */}
      <header className="border-b-4 border-ink bg-danfo text-ink">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          {/* Left: Portal Tag + P1-3/P4-6 + Switch School */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <span className="hidden md:inline-flex rounded-full border-2 border-ink bg-chalk text-ink pl-1.5 pr-3 py-1 font-mono text-xs font-bold uppercase items-center gap-2 shrink-0">
              <BrandLogo size={24} variant="dark" className="shrink-0" />
              <span>{copy.primarySchool}</span>
            </span>

            <div
              role="group"
              aria-label="Primary Class Level"
              className="inline-flex rounded-xl border-2 border-ink bg-chalk p-0.5 gap-0.5 shrink-0"
            >
              {primaryBands.map((bandId) => {
                const selected = band === bandId;
                return (
                  <motion.button
                    key={bandId}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`home-band-${bandId}`}
                    onClick={() => setClassBand(bandId)}
                    whileTap={motionEnabled ? { scale: 0.96 } : undefined}
                    transition={SPRINGS.snap}
                    className={`min-h-[38px] rounded-lg px-2 sm:px-3 py-1 font-mono text-xs font-bold cursor-pointer ${selected
                      ? "bg-ink text-danfo"
                      : "bg-chalk text-ink hover:bg-danfo/30"
                      }`}
                  >
                    {CLASS_BAND_META[bandId].short}
                  </motion.button>
                );
              })}
            </div>

            <motion.button
              type="button"
              data-testid="open-school-switcher"
              onClick={onOpenSwitcher}
              whileTap={motionEnabled ? { y: 2 } : undefined}
              transition={SPRINGS.snap}
              aria-label={copy.switchSchool}
              title={copy.switchSchool}
              className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-2.5 sm:px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-ink hover:text-danfo shrink-0"
            >
              <SwitchPortalIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{copy.switchSchool}</span>
            </motion.button>
          </div>

          {/* Right: Streak + SettingsMenu + Pupil AvatarBadge */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk px-1.5 sm:px-2.5 py-1 inline-flex items-center gap-1 font-mono text-xs font-bold">
              <StreakBoltIcon className="w-3.5 h-3.5 text-ankara" />
              <span>{progress.streakDays}d</span>
            </div>

            <div className="hidden sm:inline-flex min-h-[40px] rounded-xl border-2 border-ink bg-chalk px-2.5 py-1 items-center gap-1 font-mono text-xs font-bold">
              <CheckBadgeIcon className="w-3.5 h-3.5 text-leaf" />
              <span>{progress.totalSolved}</span>
            </div>

            <SettingsMenu tone="light" />

            <Link
              href="/pupil"
              aria-label="Open profile studio"
              className="min-h-[44px] min-w-[44px] rounded-full border-2 border-ink border-b-4 bg-chalk p-0.5 sm:pr-3 inline-flex items-center justify-center sm:justify-start gap-2 hover:bg-adire hover:text-chalk"
            >
              <AvatarBadge
                person={pupilPerson}
                size={36}
                ring="ink"
                bg="chalk"
                mood="happy"
                still={still}
              />
              <span className="hidden sm:inline font-mono text-xs font-bold max-w-24 truncate">
                {pupilPerson.name}
              </span>
            </Link>

            {isDev && (
              <Link
                href="/dev/parts"
                className="hidden md:inline-flex min-h-[40px] items-center rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-chalk"
              >
                /dev/parts
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl w-full px-3 sm:px-6 py-5 sm:py-7 flex flex-col gap-6">
        {/* Asymmetric Hero: 2 Panels Max */}
        <section
          aria-label="Primary Journey Hero"
          className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-5 items-stretch"
        >
          <div className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border-2 border-ink bg-danfo text-ink px-3 py-0.5 font-mono text-xs font-bold uppercase">
                  {bandMeta.label[lang]}
                </span>
                <span className="font-mono text-xs font-bold text-ink/75">
                  {APP_NAME} · {bandMeta.track[lang]}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl tracking-tight leading-tight">
                {lang === "pcm"
                  ? "Follow the Road, One Stop at a Time"
                  : "Eight Stops, Built for Your Pace"}
              </h1>

              {/* Guide Speech Box with AvatarBadge + getCastLine + Native Nigerian Voice */}
              <div className="rounded-xl border-2 border-ink bg-danfo/20 p-3 flex items-center gap-3">
                <AvatarBadge
                  who={recMeta.hostId}
                  size={56}
                  ring="ink"
                  bg={WORLD_BG_TOKEN[recMeta.id]}
                  mood="happy"
                  still={still}
                />
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <div className="font-mono text-xs font-bold uppercase text-ink/75">
                    {PEOPLE[recMeta.hostId].name}
                  </div>
                  <p className="text-sm sm:text-base font-bold leading-snug">
                    {guideGreeting}
                  </p>
                  <p className="text-xs font-mono font-bold text-ink/75">
                    {recommended.reason === "weak-review"
                      ? `${weakForBandCount} ${copy.reviewReadySuffix} · ${recWorldTitle}`
                      : `${copy.nextStopPrefix}: ${recWorldTitle}`}
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="home-hear-host-btn"
                  aria-pressed={isSpeakingHost}
                  aria-label={
                    isSpeakingHost
                      ? `Stop ${PEOPLE[recMeta.hostId].name} voice`
                      : `Hear ${PEOPLE[recMeta.hostId].name} speak`
                  }
                  onClick={handleToggleHostGreeting}
                  className={`min-h-[44px] min-w-[44px] shrink-0 rounded-full border-2 border-ink border-b-4 px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                    isSpeakingHost
                      ? "bg-adire text-chalk"
                      : "bg-chalk text-ink hover:bg-danfo"
                  }`}
                >
                  <SpeakerIcon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">
                    {isSpeakingHost ? copy.stopListeningLabel : copy.listenLabel}
                  </span>
                </button>
              </div>
            </div>

            <div className="border-t-2 border-ink/20 pt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold">
                <span className="rounded-lg border-2 border-ink bg-chalk px-2.5 py-1 inline-flex items-center gap-1.5">
                  <StarIcon className="w-3.5 h-3.5 text-danfo" />
                  <span>
                    {stampsInBand}/{CURRICULUM_WORLDS.length} {copy.stampsWord}
                  </span>
                </span>
                <span className="rounded-lg border-2 border-ink bg-chalk px-2.5 py-1 inline-flex items-center gap-1.5">
                  <StreakBoltIcon className="w-3.5 h-3.5 text-ankara" />
                  <span>{progress.streakDays}d {copy.streakWord}</span>
                </span>
              </div>

              <Link
                href={recMeta.route}
                data-testid="home-continue-cta"
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-5 py-2.5 font-display text-base sm:text-lg inline-flex items-center gap-2 hover:bg-ankara hover:text-ink"
              >
                <span>
                  {copy.continueCtaPrefix} {recWorldTitle}
                </span>
                <ArrowRightIcon />
              </Link>
            </div>
          </div>

          {/* Right Panel: Pupil Avatar & Daily Goal Card */}
          <div className="rounded-2xl border-2 border-ink border-b-4 bg-adire text-chalk p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-lg truncate">{pupilPerson.name}</span>
              <span className="rounded-full border border-chalk/40 bg-ink/40 px-2.5 py-0.5 font-mono text-xs font-bold uppercase">
                {bandMeta.short} · Junior
              </span>
            </div>

            <div className="flex items-center justify-around gap-3 py-1">
              <Avatar
                person={pupilPerson}
                pose={progress.totalSolved > 0 ? "cheer" : "idle"}
                mood={progress.totalSolved > 0 ? "happy" : "neutral"}
                height={142}
                still={still}
              />
              <div className="flex flex-col gap-2 min-w-28">
                <div className="rounded-xl border-2 border-chalk/30 bg-ink/45 px-3 py-2">
                  <div className="font-mono text-xs uppercase text-chalk/80">
                    {copy.passportGoal}
                  </div>
                  <div className="font-display text-xl text-danfo">
                    {stampsInBand}/{CURRICULUM_WORLDS.length}
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full border border-chalk/40 bg-ink overflow-hidden">
                    <div
                      className="h-full rounded-full bg-leaf"
                      style={{
                        width: `${Math.round((stampsInBand / CURRICULUM_WORLDS.length) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
                <Link
                  href="/pupil"
                  className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3 py-2 inline-flex items-center justify-center font-mono text-xs font-bold uppercase hover:bg-danfo"
                >
                  {copy.editAvatar}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Simple First-Visit Chooser (Primary Journey vs Secondary Studio) */}
        {showLaunchBanner && (
          <section
            aria-label="Choose Your School Portal"
            data-testid="launch-school-banner"
            className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-5 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl">
                {copy.choosePortalTitle}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/diagnostic"
                  data-testid="home-diagnostic-cta"
                  className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-leaf text-chalk px-3.5 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center hover:bg-ink hover:text-danfo"
                >
                  3-Min Level Check
                </Link>
                <button
                  type="button"
                  onClick={onDismissBanner}
                  className="min-h-[44px] rounded-xl border-2 border-ink bg-chalk px-3 py-1.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo"
                >
                  {copy.stayHere}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-2xl border-2 border-ink border-b-4 bg-danfo/25 p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AvatarBadge
                    who="mama-ngozi"
                    size={54}
                    ring="ink"
                    bg="danfo"
                    mood="happy"
                    still={still}
                  />
                  <div>
                    <h3 className="font-display text-base sm:text-lg">
                      Primary School Journey
                    </h3>
                    <p className="text-xs text-ink/85">
                      P1-3 Foundations & P4-6 Common Entrance winding stops.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <motion.button
                    type="button"
                    onClick={() => onQuickPickPortal("primary", "p1_3")}
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3.5 py-2 font-mono text-xs font-bold cursor-pointer hover:bg-danfo"
                  >
                    Start P1-3
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => onQuickPickPortal("primary", "p4_6")}
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-3.5 py-2 font-mono text-xs font-bold cursor-pointer hover:bg-ankara hover:text-ink"
                  >
                    Start P4-6
                  </motion.button>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-ink border-b-4 bg-adire text-chalk p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center gap-3">
                  <AvatarBadge
                    who="tech-amina"
                    size={54}
                    ring="chalk"
                    bg="adire"
                    mood="determined"
                    still={still}
                  />
                  <div>
                    <h3 className="font-display text-base sm:text-lg">
                      Secondary Studio
                    </h3>
                    <p className="text-xs text-chalk/85">
                      JSS 1-3 BECE & SSS 1-3 WAEC Core + Further Maths.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <motion.button
                    type="button"
                    onClick={() => onQuickPickPortal("secondary", "jss")}
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-3.5 py-2 font-mono text-xs font-bold cursor-pointer hover:bg-danfo"
                  >
                    Enter JSS 1-3
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => onQuickPickPortal("secondary", "sss", "all")}
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-3.5 py-2 font-mono text-xs font-bold cursor-pointer hover:bg-ankara hover:text-ink"
                  >
                    Enter SSS 1-3
                  </motion.button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Winding SVG S-Curve Learning Path */}
        <section aria-label="Primary Learning Path" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
            <h2 className="font-display text-xl sm:text-2xl">
              {lang === "pcm"
                ? `Maths Winding Path (${bandMeta.short})`
                : `Maths Learning Trail (${bandMeta.short})`}
            </h2>
            <span className="font-mono text-xs font-bold uppercase text-ink/75">
              {stampsInBand}/{CURRICULUM_WORLDS.length} Stops Stamped
            </span>
          </div>

          <div className="relative mx-auto w-full max-w-4xl py-3">
            {/* Desktop SVG Dotted/Dashed Winding S-Curve Road */}
            <svg
              viewBox="0 0 800 1600"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-0 w-full h-full"
            >
              <path
                d="M 220 100 C 220 200, 580 200, 580 300 C 580 400, 260 400, 260 500 C 260 600, 560 600, 560 700 C 560 800, 220 800, 220 900 C 220 1000, 560 1000, 560 1100 C 560 1200, 240 1200, 240 1300 C 240 1400, 400 1400, 400 1500"
                fill="none"
                stroke={v("danfo")}
                strokeOpacity="0.45"
                strokeWidth="22"
                strokeLinecap="round"
              />
              <path
                d="M 220 100 C 220 200, 580 200, 580 300 C 580 400, 260 400, 260 500 C 260 600, 560 600, 560 700 C 560 800, 220 800, 220 900 C 220 1000, 560 1000, 560 1100 C 560 1200, 240 1200, 240 1300 C 240 1400, 400 1400, 400 1500"
                fill="none"
                stroke={v("ink")}
                strokeWidth="5"
                strokeDasharray="12 14"
                strokeLinecap="round"
              />
              {[
                [220, 100],
                [580, 300],
                [260, 500],
                [560, 700],
                [220, 900],
                [560, 1100],
                [240, 1300],
                [400, 1500],
              ].map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="11"
                  fill={v("chalk")}
                  stroke={v("ink")}
                  strokeWidth="4"
                />
              ))}
            </svg>

            <div className="relative z-10 flex flex-col gap-0 md:gap-7">
              {CURRICULUM_WORLDS.map((world, idx) => {
                const host = PEOPLE[world.hostId];
                const topics = world.bandTopics[band];
                const mastery = getWorldScorePct(progress, world, band, topics);
                const stamped = progress.unlockedStamps.includes(`stamp:${world.id}:${band}`);
                const isNextStop = world.id === recommended.worldId;
                const isExamHall = world.id === "exam-hall";
                const status: NodeStatus = stamped
                  ? "completed"
                  : isNextStop
                    ? "current"
                    : "upcoming";
                const alignClass = PRIMARY_STOP_ALIGN[idx] ?? "md:self-center";

                return (
                  <div
                    key={world.id}
                    className={`flex flex-col ${alignClass} ${isExamHall ? "w-full md:w-[82%]" : "w-full md:w-[62%]"
                      }`}
                  >
                    <motion.div
                      initial={still ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...SPRINGS.panel, delay: still ? 0 : idx * 0.04 }}
                      data-testid={`world-card-${world.id}`}
                      data-status={status}
                      className={
                        isExamHall
                          ? `rounded-2xl border-4 border-ink bg-adire text-chalk p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-5 ${status === "current" ? "ring-4 ring-danfo" : ""
                          }`
                          : `rounded-2xl border-2 border-ink border-b-4 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 ${status === "current"
                            ? "bg-chalk ring-4 ring-danfo"
                            : status === "completed"
                              ? "bg-chalk"
                              : "bg-chalk/90"
                          }`
                      }
                    >
                      {/* AvatarBadge Medallion + Ring */}
                      <div className="flex items-center gap-3 sm:flex-col sm:gap-1.5">
                        <PrimaryStopMedallion
                          world={world}
                          pct={mastery}
                          status={status}
                          still={still}
                        />
                        <span
                          className={`rounded-full border border-ink px-2.5 py-0.5 font-mono text-xs font-bold uppercase ${isExamHall
                            ? "bg-danfo text-ink"
                            : status === "completed"
                              ? "bg-leaf text-chalk"
                              : status === "current"
                                ? "bg-ankara text-ink"
                                : "bg-ink text-chalk"
                            }`}
                        >
                          {isExamHall ? "Checkpoint" : `Stop ${idx + 1}`}
                        </span>
                      </div>

                      {/* Stop Details & Action */}
                      <div className="flex-1 min-w-0 w-full flex flex-col gap-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div
                              className={`font-mono text-xs font-bold uppercase ${isExamHall ? "text-danfo" : "text-ink/75"
                                }`}
                            >
                              {host.name}
                            </div>
                            <h3 className="font-display text-lg sm:text-xl leading-tight">
                              {getWorldTitleForUi(world.id, world.title[lang], uiLang)}
                            </h3>
                          </div>
                          <span
                            className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-mono text-xs font-bold uppercase shrink-0 ${status === "completed"
                              ? "bg-leaf text-chalk"
                              : status === "current"
                                ? "bg-ankara text-ink"
                                : isExamHall
                                  ? "bg-chalk text-ink"
                                  : "bg-chalk text-ink/80"
                              }`}
                          >
                            {status === "completed"
                              ? "✓ COMPLETED"
                              : status === "current"
                                ? "UP NEXT"
                                : `${mastery}%`}
                          </span>
                        </div>

                        <p
                          className={`text-xs sm:text-sm ${isExamHall ? "text-chalk/90" : "text-ink/85"
                            }`}
                        >
                          {isExamHall && weakForBandCount > 0
                            ? `${weakForBandCount} weak topic${weakForBandCount === 1 ? "" : "s"
                            } queued for your checkpoint review.`
                            : world.tagline[lang]}
                        </p>

                        <ul className="flex flex-wrap gap-1.5">
                          {topics.map((t) => (
                            <li
                              key={t.id}
                              className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-bold ${isExamHall
                                ? "border-chalk/35 bg-ink/40 text-chalk"
                                : "border-ink bg-danfo/15 text-ink"
                                }`}
                            >
                              {t.label[lang]}
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div
                            className={`flex-1 min-w-24 h-2.5 rounded-full border overflow-hidden ${isExamHall
                              ? "border-chalk/40 bg-ink"
                              : "border-ink bg-chalk"
                              }`}
                          >
                            <div
                              className="h-full rounded-full bg-leaf"
                              style={{ width: `${status === "completed" ? 100 : mastery}%` }}
                            />
                          </div>
                          <Link
                            href={world.route}
                            data-testid={`enter-${world.id}`}
                            className={`min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-4 py-2 font-display text-xs sm:text-sm uppercase inline-flex items-center gap-1.5 whitespace-nowrap ${isExamHall
                              ? "bg-danfo text-ink hover:bg-ankara hover:text-ink"
                              : status === "current"
                                ? "bg-danfo text-ink hover:bg-ankara hover:text-ink"
                                : status === "completed"
                                  ? "bg-leaf text-chalk hover:bg-ink hover:text-danfo"
                                  : "bg-ink text-danfo hover:bg-danfo hover:text-ink"
                              }`}
                          >
                            <span>
                              {isExamHall
                                ? "CHECKPOINT"
                                : status === "current"
                                  ? "NEXT STOP"
                                  : status === "completed"
                                    ? "PRACTICE"
                                    : "START"}
                            </span>
                            <ArrowRightIcon className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>

                    {/* Mobile Vertical Dotted Connector */}
                    {idx < CURRICULUM_WORLDS.length - 1 && (
                      <svg
                        viewBox="0 0 24 32"
                        aria-hidden="true"
                        className="w-6 h-8 mx-auto md:hidden"
                      >
                        <line
                          x1="12"
                          y1="2"
                          x2="12"
                          y2="30"
                          stroke={v("ink")}
                          strokeWidth="4"
                          strokeDasharray="4 6"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <HomeHowToUseSection lang={lang} />
      </div>
    </>
  );
}

/* ============================================================================
   PORTAL 2: SECONDARY STUDY STUDIO (Calm Vertical Course Path)
   ============================================================================ */

function SecondaryStudioView({
  lang,
  uiLang,
  motionEnabled,
  still,
  isDev,
  band,
  bandMeta,
  progress,
  pupilPerson,
  recommended,
  recMeta,
  weakForBandCount,
  onOpenSwitcher,
}: PortalViewSharedProps) {
  const [userToggledUnit, setUserToggledUnit] = useState<{
    unit: WorldId | null;
  } | null>(null);
  const expandedUnit = userToggledUnit ? userToggledUnit.unit : recommended.worldId;

  function toggleUnit(worldId: WorldId) {
    setUserToggledUnit({ unit: expandedUnit === worldId ? null : worldId });
  }

  const secondaryBands: readonly { id: ClassBand; label: string }[] = [
    { id: "jss", label: "JSS" },
    { id: "sss", label: "SSS" },
  ];
  const focusOptions: readonly { id: SecondaryFocus; label: string }[] = [
    { id: "all", label: "All" },
    { id: "core", label: "Core" },
    { id: "further", label: "Further" },
  ];

  const todayIso = useTodayIsoDate();
  const domains = computeSecondaryDomains(progress, band);
  const totalDomainTopics = domains.reduce((acc, d) => acc + d.totalCount, 0);
  const totalDomainMastered = domains.reduce((acc, d) => acc + d.masteredCount, 0);
  const readiness = getExamReadiness(
    progress,
    band,
    getBandTopicCount(band, progress.secondaryFocus),
    todayIso,
  );

  const recTopics = getActiveTopicsForWorld(recMeta, band, progress.secondaryFocus);
  const recMastery = getWorldScorePct(progress, recMeta, band, recTopics);
  const nextTopicTitle = getSecondaryNextTopicTitle(
    progress,
    recMeta,
    band,
    progress.secondaryFocus,
    lang,
  );
  const guideGreeting = getCastLine(recMeta.hostId, "greeting", uiLang);
  const copy = UI_COPY[uiLang];
  const recWorldTitle = getWorldTitleForUi(recMeta.id, recMeta.title[lang], uiLang);
  const [speakingHostKey, setSpeakingHostKey] = useState<string | null>(null);
  const hostVoiceKey = `${recMeta.hostId}:${uiLang}`;
  const isSpeakingHost = speakingHostKey === hostVoiceKey;

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [hostVoiceKey]);

  function handleToggleHostGreeting() {
    if (isSpeakingHost) {
      stopSpeech();
      setSpeakingHostKey(null);
      return;
    }
    setSpeakingHostKey(hostVoiceKey);
    speakCastLine(recMeta.hostId, "greeting", uiLang, 0, {
      onEnd: () => setSpeakingHostKey((cur) => (cur === hostVoiceKey ? null : cur)),
    });
  }

  return (
    <>
      {/* Slim Header: Logo/Wordmark, JSS|SSS, Streak, SettingsMenu, Pupil AvatarBadge */}
      <header className="bg-adire text-chalk border-b-2 border-ink">
        <div className="mx-auto max-w-4xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <motion.button
              type="button"
              data-testid="open-school-switcher"
              onClick={onOpenSwitcher}
              whileTap={motionEnabled ? { y: 1 } : undefined}
              transition={SPRINGS.snap}
              aria-label="Switch school level"
              className="min-h-[44px] min-w-[44px] rounded-xl px-2.5 py-1.5 inline-flex items-center gap-1.5 sm:gap-2 text-chalk hover:bg-ink/35 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
            >
              <BrandLogo size={26} variant="danfo" className="shrink-0" />
              <span className="font-display text-sm tracking-tight hidden sm:inline">
                {copy.secondaryStudio}
              </span>
              <SwitchPortalIcon className="w-3.5 h-3.5 text-chalk/75 shrink-0" />
            </motion.button>

            <div
              role="group"
              aria-label="Secondary Class Tier"
              className="inline-flex rounded-xl border border-chalk/30 bg-ink/35 p-0.5 gap-0.5 shrink-0"
            >
              {secondaryBands.map((item) => {
                const selected = band === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    data-testid={`home-band-${item.id}`}
                    onClick={() => {
                      setClassBand(item.id);
                      setUserToggledUnit(null);
                    }}
                    whileTap={motionEnabled ? { scale: 0.96 } : undefined}
                    transition={SPRINGS.snap}
                    className={`min-h-[38px] rounded-lg px-2 sm:px-3 py-1 font-mono text-xs font-bold cursor-pointer ${selected
                      ? "bg-danfo text-ink"
                      : "text-chalk hover:bg-chalk/15"
                      }`}
                  >
                    {item.label}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="min-h-[40px] rounded-full border border-chalk/30 bg-ink/35 px-2 sm:px-2.5 py-1 inline-flex items-center gap-1 font-mono text-xs font-bold">
              <StreakBoltIcon className="w-3.5 h-3.5 text-danfo" />
              <span>{progress.streakDays}d</span>
            </div>

            <SettingsMenu tone="dark" />

            <Link
              href="/pupil"
              aria-label="Open student profile"
              className="min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
            >
              <AvatarBadge
                person={pupilPerson}
                size={40}
                ring="chalk"
                bg="adire"
                mood="determined"
                still={still}
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Calm Single-Column Workspace */}
      <div className="mx-auto max-w-3xl w-full px-4 sm:px-6 py-7 sm:py-10 flex flex-col gap-8 sm:gap-10">
        {/* One "Continue" Hero Card */}
        <section
          aria-label="Continue Learning"
          className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-5 sm:p-7 flex items-center justify-between gap-6"
        >
          <div className="flex-1 min-w-0 flex flex-col gap-3.5">
            <span className="font-mono text-xs font-bold uppercase text-adire">
              {APP_NAME} · {recWorldTitle} · {bandMeta.short}
            </span>

            <h1 className="font-display text-xl sm:text-2xl text-ink leading-tight">
              {nextTopicTitle}
            </h1>

            <div className="flex items-center gap-2.5 min-w-0">
              <AvatarBadge
                who={recMeta.hostId}
                size={32}
                ring="ink"
                bg={WORLD_BG_TOKEN[recMeta.id]}
                mood="happy"
                still={still}
              />
              <p className="flex-1 text-sm text-ink/80 truncate">{guideGreeting}</p>
              <button
                type="button"
                data-testid="home-hear-host-btn"
                aria-pressed={isSpeakingHost}
                aria-label={
                  isSpeakingHost
                    ? `Stop ${PEOPLE[recMeta.hostId].name} voice`
                    : `Hear ${PEOPLE[recMeta.hostId].name} speak`
                }
                onClick={handleToggleHostGreeting}
                className={`min-h-[44px] min-w-[44px] shrink-0 rounded-full border-2 border-ink px-3 py-1 font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                  isSpeakingHost
                    ? "bg-adire text-chalk"
                    : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                <SpeakerIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {isSpeakingHost ? copy.stopListeningLabel : copy.listenLabel}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-3 pt-0.5">
              <div className="h-2 w-40 sm:w-52 rounded-full border border-ink/30 bg-chalk overflow-hidden">
                <div
                  className="h-full rounded-full bg-adire"
                  style={{ width: `${recMastery}%` }}
                />
              </div>
              <span className="font-mono text-xs font-bold text-ink/75">
                {recMastery}%
              </span>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <Link
                href={recMeta.route}
                data-testid="home-continue-cta"
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-5 py-2.5 font-display text-sm inline-flex items-center gap-2 hover:bg-ink hover:text-danfo"
              >
                <span>{copy.continueCtaPrefix}</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
              <Link
                href="/exam-hall?mode=cbt"
                data-testid="home-cbt-cta"
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center hover:bg-danfo"
              >
                {copy.examCbtMode}
              </Link>
            </div>
          </div>

          <div className="hidden sm:flex shrink-0 items-end">
            <Avatar
              person={pupilPerson}
              pose={progress.totalSolved > 0 ? "cheer" : "idle"}
              mood="determined"
              height={118}
              still={still}
            />
          </div>
        </section>

        {/* Compact Mastery Line (4 Domain Mini-Bars) */}
        <section
          aria-label="Mastery Summary"
          data-testid="domain-mastery-strip"
          className="border-y border-ink/15 py-4 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase text-ink/70">
              Mastery · {readiness.gradeLabel}
            </span>
            <span className="font-mono text-xs font-bold text-ink/75">
              {totalDomainMastered}/{totalDomainTopics} topics
              {readiness.dueCount > 0 ? ` · ${readiness.dueCount} ${copy.reviewDue.toLowerCase()}` : ""}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
            {domains.map((dom) => (
              <div key={dom.key} className="flex flex-col gap-1.5 min-w-0">
                <div className="flex items-baseline justify-between gap-1 text-xs">
                  <span className="font-sans font-bold text-ink truncate">
                    {dom.title}
                  </span>
                  <span className="font-mono font-bold text-ink/70 shrink-0">
                    {dom.avgPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-ink/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${dom.avgPct >= 75 ? "bg-leaf" : "bg-adire"
                      }`}
                    style={{ width: `${dom.avgPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Vertical Course Path */}
        <section aria-label="Course Path" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-ink">Course Path</h2>
              <p className="font-mono text-xs text-ink/70">{bandMeta.track[lang]}</p>
            </div>

            {band === "sss" && (
              <div
                role="group"
                aria-label="Syllabus Track Filter"
                className="inline-flex rounded-xl border border-ink/25 bg-chalk p-0.5 gap-0.5"
              >
                {focusOptions.map((opt) => {
                  const active = progress.secondaryFocus === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      data-testid={`home-focus-${opt.id}`}
                      onClick={() => setSecondaryFocus(opt.id)}
                      whileTap={motionEnabled ? { scale: 0.97 } : undefined}
                      transition={SPRINGS.snap}
                      className={`min-h-[38px] rounded-lg px-3 py-1 font-mono text-xs font-bold cursor-pointer ${active
                        ? "bg-adire text-chalk"
                        : "text-ink/75 hover:bg-adire/10 hover:text-ink"
                        }`}
                    >
                      {opt.label}
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="relative flex flex-col gap-4">
            {/* Straight Adire Spine */}
            <div
              aria-hidden="true"
              className="absolute left-[21px] sm:left-[23px] top-6 bottom-6 w-0.5 bg-adire/35"
            />

            {CURRICULUM_WORLDS.map((world, idx) => {
              const host = PEOPLE[world.hostId];
              const activeTopics = getActiveTopicsForWorld(
                world,
                band,
                progress.secondaryFocus,
              );
              const mastery = getWorldScorePct(progress, world, band, activeTopics);
              const stamped = progress.unlockedStamps.includes(`stamp:${world.id}:${band}`);
              const isNextStop = world.id === recommended.worldId;
              const isExamHall = world.id === "exam-hall";
              const isExpanded = expandedUnit === world.id;

              const status: NodeStatus = stamped
                ? "completed"
                : isNextStop
                  ? "current"
                  : "upcoming";

              return (
                <motion.div
                  key={world.id}
                  layout={!still}
                  transition={SPRINGS.panel}
                  data-testid={`world-card-${world.id}`}
                  data-status={status}
                  className="relative flex items-start gap-3.5 sm:gap-5"
                >
                  {/* Spine Node */}
                  <div className="relative z-10 shrink-0 pt-2.5">
                    {isExamHall ? (
                      <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center">
                        {status === "current" && !still && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.96, opacity: 0.75 }}
                            animate={{ scale: 1.16, opacity: 0.15 }}
                            transition={{
                              ...SPRINGS.pose,
                              repeat: Infinity,
                              repeatType: "reverse",
                            }}
                            className="absolute inset-0 rounded-xl border-2 border-adire pointer-events-none"
                          />
                        )}
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-ink bg-adire flex items-center justify-center">
                          <AvatarBadge
                            who={world.hostId}
                            size={38}
                            ring="danfo"
                            bg="adire"
                            mood="determined"
                            still={still}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center">
                        {status === "current" && !still && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.96, opacity: 0.75 }}
                            animate={{ scale: 1.18, opacity: 0.12 }}
                            transition={{
                              ...SPRINGS.pose,
                              repeat: Infinity,
                              repeatType: "reverse",
                            }}
                            className="absolute inset-0 rounded-full border-2 border-adire pointer-events-none"
                          />
                        )}
                        <AvatarBadge
                          who={world.hostId}
                          size={42}
                          ring={
                            status === "completed"
                              ? "leaf"
                              : status === "current"
                                ? "adire"
                                : "ink"
                          }
                          bg={status === "current" ? "danfo" : "chalk"}
                          mood={status === "upcoming" ? "neutral" : "happy"}
                          still={still}
                        />
                      </div>
                    )}
                  </div>

                  {/* Unit Card */}
                  <motion.div
                    layout={!still}
                    transition={SPRINGS.panel}
                    className={`flex-1 min-w-0 rounded-2xl border-2 p-4 ${isExamHall
                      ? "border-ink border-b-4 bg-adire text-chalk"
                      : status === "current"
                        ? "border-ink border-b-4 bg-chalk"
                        : status === "completed"
                          ? "border-ink bg-chalk"
                          : "border-ink/25 bg-chalk"
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={`unit-topics-${world.id}`}
                        onClick={() => toggleUnit(world.id)}
                        className="flex-1 min-w-0 text-left flex items-center justify-between gap-2 py-0.5 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
                      >
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                            <span
                              className={`font-bold uppercase ${isExamHall ? "text-danfo" : "text-ink/75"
                                }`}
                            >
                              {isExamHall
                                ? `Checkpoint · ${band === "sss" ? "WAEC" : "BECE"}`
                                : `Unit ${idx + 1} · ${host.name}`}
                            </span>
                            <span
                              className={`font-bold ${isExamHall
                                ? "text-chalk/90"
                                : status === "completed"
                                  ? "text-leaf"
                                  : "text-ink/75"
                                }`}
                            >
                              {status === "completed" ? "✓ Done" : `${mastery}%`}
                            </span>
                          </div>

                          <div className="text-sm font-bold leading-snug">
                            {getWorldTitleForUi(world.id, world.title[lang], uiLang)}
                          </div>

                          {/* Per-topic Mastery Dots Preview */}
                          {!isExamHall && (
                            <div className="flex items-center gap-1.5 pt-1" aria-hidden="true">
                              {activeTopics.map((t) => {
                                const entry = progress.topicMastery[masteryKey(band, t.id)];
                                const dotClass = entry?.mastered
                                  ? "bg-leaf border-leaf"
                                  : entry && entry.attempts > 0
                                    ? "bg-danfo border-ink border-dashed"
                                    : "bg-chalk border-ink/50";
                                return (
                                  <span
                                    key={t.id}
                                    className={`w-2.5 h-2.5 rounded-full border ${dotClass}`}
                                  />
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <span
                          aria-hidden="true"
                          className={`min-w-[36px] min-h-[36px] rounded-xl inline-flex items-center justify-center shrink-0 ${isExamHall
                            ? "text-chalk"
                            : "text-ink/80"
                            }`}
                        >
                          <ChevronIcon expanded={isExpanded} />
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Link
                          href={world.route}
                          data-testid={`enter-${world.id}`}
                          aria-label={`Open ${world.title[lang]}`}
                          className={`min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-3 py-2 font-mono text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap ${isExamHall
                            ? "bg-danfo text-ink hover:bg-chalk"
                            : status === "current"
                              ? "bg-adire text-chalk hover:bg-ink hover:text-danfo"
                              : "bg-chalk text-ink hover:bg-danfo"
                            }`}
                        >
                          <span>{isExamHall ? "Check" : "Open"}</span>
                          <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          key="unit-topics"
                          id={`unit-topics-${world.id}`}
                          initial={still ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={still ? undefined : { opacity: 0, height: 0 }}
                          transition={SPRINGS.panel}
                          className="overflow-hidden"
                        >
                          <div
                            className={`mt-3 pt-3 border-t flex flex-col gap-2.5 ${isExamHall ? "border-chalk/25" : "border-ink/15"
                              }`}
                          >
                            <p
                              className={`text-xs ${isExamHall ? "text-chalk/85" : "text-ink/80"
                                }`}
                            >
                              {isExamHall
                                ? weakForBandCount > 0
                                  ? `${weakForBandCount} weak topic${weakForBandCount === 1 ? "" : "s"
                                  } queued for targeted review.`
                                  : `Full ${band === "sss" ? "WAEC" : "BECE"} mixed checkpoint.`
                                : world.tagline[lang]}
                            </p>

                            <ul className="flex flex-col gap-2">
                              {activeTopics.map((t) => {
                                const entry =
                                  progress.topicMastery[masteryKey(band, t.id)];
                                const isFurther =
                                  band === "sss" && t.track === "further";
                                const topicStateLabel = entry?.mastered
                                  ? "Mastered"
                                  : entry && entry.attempts > 0
                                    ? "Practiced"
                                    : "Not started";
                                const dotClass = entry?.mastered
                                  ? "bg-leaf text-chalk border-ink"
                                  : entry && entry.attempts > 0
                                    ? "bg-danfo text-ink border-ink border-dashed"
                                    : isExamHall
                                      ? "border-chalk/60 text-chalk"
                                      : "border-ink/45 text-ink";

                                const reviewDue = isTopicReviewDue(entry, todayIso);
                                const topicHref = isExamHall
                                  ? "/exam-hall?mode=cbt"
                                  : `${world.route}?topic=${encodeURIComponent(t.id)}`;

                                return (
                                  <li
                                    key={t.id}
                                    className="flex items-center justify-between gap-2 text-sm"
                                  >
                                    <Link
                                      href={topicHref}
                                      data-testid={`topic-drill-link-${t.id}`}
                                      className={`flex items-center gap-2.5 min-w-0 flex-1 rounded-lg px-1.5 py-1 -mx-1.5 ${isExamHall
                                        ? "hover:bg-chalk/10"
                                        : "hover:bg-danfo/25"
                                        }`}
                                    >
                                      <span
                                        aria-hidden="true"
                                        className={`w-4 h-4 rounded-full border shrink-0 flex items-center justify-center font-mono text-[10px] font-bold leading-none ${dotClass}`}
                                      >
                                        {entry?.mastered ? "✓" : entry && entry.attempts > 0 ? "·" : ""}
                                      </span>
                                      <span className="sr-only">{topicStateLabel}: </span>
                                      <span className="truncate font-bold">{t.label[lang]}</span>
                                    </Link>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {reviewDue && !isExamHall && (
                                        <span className="rounded-full border border-ink bg-danfo text-ink px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                                          Due
                                        </span>
                                      )}
                                      {band === "sss" && !isExamHall && (
                                        <span
                                          className={`rounded-full border px-2 py-0.5 font-mono text-xs font-bold shrink-0 ${isFurther
                                            ? "border-ankara bg-ankara/15 text-ink"
                                            : "border-ink/30 text-ink/80"
                                            }`}
                                        >
                                          {isFurther ? "Further" : "Core"}
                                        </span>
                                      )}
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </section>

        <HomeHowToUseSection lang={lang} />

        {isDev && (
          <div className="pt-2 flex justify-end">
            <Link
              href="/dev/parts"
              className="font-mono text-xs font-bold uppercase text-ink/75 hover:text-ink"
            >
              /dev/parts
            </Link>
          </div>
        )}
      </div>
    </>
  );
}

/* ============================================================================
   HOW TO USE SABIMATHS — PLAIN-LANGUAGE QUICK NAVIGATION GUIDE
   ============================================================================ */

function HomeHowToUseSection({ lang }: { lang: Language }) {
  const isPcm = lang === "pcm";
  const items = isPcm
    ? [
        {
          step: "1",
          title: "Pick Your Class",
          desc: "Switch between Primary (P1-6) and Secondary (JSS/SSS) anytime, or take the quick 3-Min Level Check.",
          href: "/diagnostic",
          linkLabel: "3-Min Check",
        },
        {
          step: "2",
          title: "Practise & Hear Guides",
          desc: "Tap any of the 8 worlds to solve 5 hands-on questions. Tap Hear am to hear Nigerian voices.",
          href: "/motor-park",
          linkLabel: "Try Motor Park",
        },
        {
          step: "3",
          title: "Avatar & Siblings",
          desc: "Customise your look in Pupil Studio. Two or more children fit use one phone via Settings → Learners.",
          href: "/pupil",
          linkLabel: "Pupil Studio",
        },
        {
          step: "4",
          title: "Parents & Teachers",
          desc: "Check progress & 6-letter Sync Backup, or open free Teacher Classrooms and WhatsApp homework links.",
          href: "/report",
          linkLabel: "Progress",
          extraHref: "/classroom",
          extraLabel: "Classrooms",
        },
      ]
    : [
        {
          step: "1",
          title: "Pick Your Class",
          desc: "Switch between Primary (P1–6) and Secondary (JSS & SSS Core/Further) anytime, or take the 3-Min Level Check.",
          href: "/diagnostic",
          linkLabel: "3-Min Check",
        },
        {
          step: "2",
          title: "Explore 8 Worlds + Voice",
          desc: "Tap any stop for 5 fresh interactive questions with hints, rough work, and native Nigerian voice guides.",
          href: "/motor-park",
          linkLabel: "Try Motor Park",
        },
        {
          step: "3",
          title: "Avatar & Multi-Learner",
          desc: "Design your own avatar in Pupil Studio. Siblings sharing one device can switch profiles in Settings → Learners.",
          href: "/pupil",
          linkLabel: "Avatar Studio",
        },
        {
          step: "4",
          title: "Parents & Teachers",
          desc: "Track mastery & back up with a 6-character Sync Code, or set up free Teacher Classrooms and drill links.",
          href: "/report",
          linkLabel: "Progress",
          extraHref: "/classroom",
          extraLabel: "Classrooms",
        },
      ];

  return (
    <section
      aria-label="How to Use SabiMaths"
      data-testid="home-how-to-use"
      className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/15 pb-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-[11px] font-bold uppercase text-adire">
            {isPcm ? "New Here? Quick Map" : "New Here? Quick Navigation"}
          </span>
          <h2 className="font-display text-lg sm:text-xl text-ink leading-tight">
            {isPcm ? "How to Use SabiMaths" : "How to Use SabiMaths"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/daily"
            prefetch={false}
            data-testid="home-daily-challenge-link"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-ankara"
          >
            <span>{isPcm ? "Today's Daily Sabi" : "Daily Sabi Challenge"}</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/worksheet"
            prefetch={false}
            data-testid="home-worksheet-link"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-danfo"
          >
            <span>Printable Worksheets</span>
          </Link>
          <Link
            href="/guide"
            prefetch={false}
            data-testid="home-open-guide-link"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-adire text-chalk px-4 py-2 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-ink hover:text-danfo"
          >
            <span>{isPcm ? "Full App Guide" : "Full App Guide"}</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((item) => (
          <div
            key={item.step}
            className="rounded-xl border-2 border-ink bg-danfo/15 p-3.5 flex flex-col justify-between gap-3"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full border-2 border-ink bg-danfo text-ink font-display text-sm inline-flex items-center justify-center shrink-0">
                  {item.step}
                </span>
                <h3 className="font-display text-sm sm:text-base leading-tight text-ink">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs text-ink/85 leading-relaxed">{item.desc}</p>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              <Link
                href={item.href}
                prefetch={false}
                className="min-h-[44px] rounded-lg border-2 border-ink bg-chalk text-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1 hover:bg-danfo"
              >
                <span>{item.linkLabel}</span>
                <ArrowRightIcon className="w-3 h-3" />
              </Link>
              {"extraHref" in item && item.extraHref && item.extraLabel && (
                <Link
                  href={item.extraHref}
                  prefetch={false}
                  className="min-h-[44px] rounded-lg border-2 border-ink bg-chalk text-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase inline-flex items-center gap-1 hover:bg-danfo"
                >
                  <span>{item.extraLabel}</span>
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
