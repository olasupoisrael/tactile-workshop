// src/components/home/HomeView.tsx
// Duolingo-inspired Nigerian Learning Path:
// - Persistent <AppShell> (Left Sidebar on desktop, 5-tab Bottom Bar on mobile)
// - Instant 1-row Class Level Bar (P1-3, P4-6, JSS, SSS + Core/Further toggle)
// - Vibrant Active Unit Banner with real YarnGPT Nigerian host voice preview
// - Winding 3D Stepping-Stone Trail with 3-star progress crowns, full-body cast beside path,
//   and snappy tap-to-start topic popover
// - Clean 1-tap First-Visit Class Picker sheet (never clutters returning learners)
"use client";

import { useEffect, useState } from "react";
import { OPEN_CLASS_SWITCHER_EVENT, useStageScope } from "@/lib/stage-scope";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { PEOPLE } from "@/components/avatar/people";
import { AppShell } from "@/components/nav/AppShell";
import { HomeTodayStrip } from "./HomeTodayStrip";
import { StreakGoalCard } from "./StreakGoal";
import { getResumeTarget } from "@/lib/home-resume";
import { SPRINGS } from "@/config/motion";
import { v, type Token } from "@/config/palette";
import { getCastLine } from "@/lib/cast-voice";
import {
  CURRICULUM_WORLDS,
  WORLD_META_MAP,
} from "@/lib/curriculum/world-meta";
import type { WorldMeta } from "@/lib/curriculum/types";
import { useLanguage, useUiLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  BAND_TO_EXACT_LEVELS,
  CLASS_BANDS,
  CLASS_BAND_META,
  EXACT_CLASS_LABELS,
  getRecommendedNextWorld,
  getWorldMasteryPct,
  isPrimaryBand,
  setExactClassLevel,
  setSecondaryFocus,
  switchSchoolPortal,
  useProgress,
  useTodayIsoDate,
  type ClassBand,
  type ExactClassLevel,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { useSavedStudyPods } from "@/lib/study-pods-storage";
import {
  loadPupilDraft,
  sanitizeNickname,
  savePupilDraft,
  usePupilDraft,
  withChosenGender,
  usePupilPerson,
} from "@/lib/pupil-storage";
import { loadRolePrefs, setUserRole, useRolePrefs, type AdultRole, type UserRole } from "@/lib/role-prefs";
import { AdultSetupModal } from "@/components/profiles/AdultSetupModal";
import { BoyGirlPicker } from "@/components/profiles/BoyGirlPicker";
import { BoyGirlAsk } from "@/components/profiles/BoyGirlAsk";
import { isAccountAuthAvailable, useAccountSyncState, useAuthSession } from "@/lib/supabase-auth";
import { useGuestMode } from "@/lib/device-reset";
import { useLightDownloadsActive } from "@/lib/data-saver";
import { speakCastLine, stopSpeech } from "@/lib/speech-prefs";
import { UI_COPY, getWorldTitleForUi } from "@/lib/ui-copy";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);
const SchoolSwitcherModal = dynamic(
  () => import("@/components/nav/SchoolSwitcherModal").then((m) => m.SchoolSwitcherModal),
  { ssr: false },
);

const ONBOARDED_KEY = "cast.onboarded.v1";

const NODE_STYLE: Record<
  WorldId,
  { bg: string; lip: string; text: string; badgeToken: Token }
> = {
  "motor-park": {
    bg: "bg-danfo",
    lip: "border-b-danfo-lip",
    text: "text-ink",
    badgeToken: "danfo",
  },
  market: {
    bg: "bg-laterite",
    lip: "border-b-laterite-lip",
    text: "text-chalk",
    badgeToken: "laterite",
  },
  football: {
    bg: "bg-leaf",
    lip: "border-b-leaf-lip",
    text: "text-chalk",
    badgeToken: "leaf",
  },
  workshop: {
    bg: "bg-ankara",
    lip: "border-b-ankara-lip",
    text: "text-ink",
    badgeToken: "ankara",
  },
  "solar-lab": {
    bg: "bg-adire",
    lip: "border-b-adire-lip",
    text: "text-chalk",
    badgeToken: "adire",
  },
  tailor: {
    bg: "bg-ankara",
    lip: "border-b-ankara-lip",
    text: "text-ink",
    badgeToken: "ankara",
  },
  clinic: {
    bg: "bg-leaf",
    lip: "border-b-leaf-lip",
    text: "text-chalk",
    badgeToken: "leaf",
  },
  "exam-hall": {
    bg: "bg-adire",
    lip: "border-b-adire-lip",
    text: "text-chalk",
    badgeToken: "adire",
  },
};

// Gentle S-curve horizontal offsets (px) for the 8 stepping stones
const STEP_OFFSETS_CLASS: readonly string[] = [
  "translate-x-0",
  "-translate-x-10 sm:-translate-x-16",
  "-translate-x-14 sm:-translate-x-24",
  "-translate-x-6 sm:-translate-x-10",
  "translate-x-8 sm:translate-x-14",
  "translate-x-14 sm:translate-x-24",
  "translate-x-6 sm:translate-x-12",
  "translate-x-0",
];

function StarGlyph({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-4 h-4 ${filled ? "text-danfo" : "text-line-strong"}`}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.4l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3 6.1 20.4l1.2-6.5-4.8-4.6 6.6-.9L12 2.4z" />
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

function computeStars(masteryPct: number, stamped: boolean): 0 | 1 | 2 | 3 {
  if (stamped || masteryPct >= 80) return 3;
  if (masteryPct >= 45) return 2;
  if (masteryPct > 0) return 1;
  return 0;
}

export function HomeView() {
  const router = useRouter();
  const progress = useProgress();
  const pupilDraft = usePupilDraft();
  const pupilPerson = usePupilPerson();
  const rolePrefs = useRolePrefs();
  const authSession = useAuthSession();
  const syncState = useAccountSyncState();
  // Data Saver or a slow network: don't download the next page ahead of time.
  const linkPrefetch = useLightDownloadsActive() ? false : undefined;
  // Just signed in: wait for the account's saved progress before deciding to show the welcome.
  const waitingForAccount = Boolean(authSession) && (syncState.status === "idle" || syncState.status === "syncing");
  const guestMode = useGuestMode();
  // The sign-in screen is covering the app: don't decide on "Who are you?" yet.
  // Who this is (new or returning account) is only known after signing in.
  const signInScreenUp = !authSession && !guestMode && isAccountAuthAvailable();
  const lang = useLanguage();
  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionEnabled = useMotionEnabled();
  const still = !motionEnabled;
  const isPcm = lang === "pcm";

  const band = progress.classBand;
  const bandMeta = CLASS_BAND_META[band];
  const secondaryFocus = progress.secondaryFocus;
  const exactMeta = progress.exactLevel ? EXACT_CLASS_LABELS[progress.exactLevel] : null;
  const todayIso = useTodayIsoDate();
  const savedPods = useSavedStudyPods();

  const recommended = getRecommendedNextWorld(progress);
  const activeWorld: WorldMeta = WORLD_META_MAP[recommended.worldId];
  const activeHost = PEOPLE[activeWorld.hostId];
  const activeTitle = getWorldTitleForUi(activeWorld.id, activeWorld.title[lang], uiLang);

  const [selectedStopId, setSelectedStopId] = useState<WorldId | null>(null);
  const [speakingHost, setSpeakingHost] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<"signup" | "signin">("signup");
  const [mobileClassModalOpen, setMobileClassModalOpen] = useState(false);
  // Only the learner's own school stage; moving stage goes through the class switcher.
  const scope = useStageScope();
  const homeBands = scope.bandInScope(band) ? scope.bands : CLASS_BANDS;
  const [onboardStep, setOnboardStep] = useState<0 | 1 | 2 | 3>(0);
  const [adultSetupOpen, setAdultSetupOpen] = useState(false);
  const [onboardRole, setOnboardRole] = useState<UserRole>(rolePrefs.role);
  const [onboardName, setOnboardName] = useState("");

  function routeToActiveRoleHome(role: UserRole) {
    if (role === "teacher") {
      router.push("/classroom");
    } else if (role === "parent") {
      router.push("/parent");
    }
  }

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(ONBOARDED_KEY);
      if (waitingForAccount || signInScreenUp) return undefined;
      // Signed in to an account that was already set up (on this phone or
      // another): close a welcome that opened before the account loaded.
      if (showOnboarding && seen === "1" && authSession && !adultSetupOpen && onboardStep === 0) {
        const t = window.setTimeout(() => setShowOnboarding(false), 0);
        return () => window.clearTimeout(t);
      }
      if (!seen && progress.totalSolved === 0 && progress.totalSessions === 0) {
        const t = window.setTimeout(() => setShowOnboarding(true), 0);
        return () => window.clearTimeout(t);
      }
      if (!showOnboarding && (seen === "1" || Boolean(authSession))) {
        if (rolePrefs.role === "teacher") {
          router.replace("/classroom");
        } else if (rolePrefs.role === "parent") {
          router.replace("/parent");
        }
      }
    } catch {
      // Ignore storage errors in private mode.
    }
    return undefined;
  }, [adultSetupOpen, authSession, onboardStep, progress.totalSessions, progress.totalSolved, rolePrefs.role, router, showOnboarding, signInScreenUp, waitingForAccount]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Settings → "My class" lands here with ?class=change to open the class switcher.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("class") !== "change") return undefined;
    sp.delete("class");
    const rest = sp.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${rest ? `?${rest}` : ""}`);
    const t = window.setTimeout(() => setMobileClassModalOpen(true), 0);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    const open = () => {
      setMobileClassModalOpen(true);
      // Drop ?class=change once the link has landed, so a reload doesn't reopen it.
      window.setTimeout(() => {
        if (new URLSearchParams(window.location.search).get("class") === "change") {
          window.history.replaceState(window.history.state, "", window.location.pathname);
        }
      }, 300);
    };
    window.addEventListener(OPEN_CLASS_SWITCHER_EVENT, open);
    return () => window.removeEventListener(OPEN_CLASS_SWITCHER_EVENT, open);
  }, []);

  function handleAdultSetupDone(roles: AdultRole[], childName: string) {
    setAdultSetupOpen(false);
    const chosen: AdultRole =
      onboardRole === "teacher" || onboardRole === "parent"
        ? roles.includes(onboardRole)
          ? onboardRole
          : (roles[0] ?? "parent")
        : (roles[0] ?? "parent");
    setUserRole(chosen);
    setOnboardRole(chosen);
    const cleanChild = sanitizeNickname(childName);
    if (cleanChild) {
      setOnboardName(cleanChild);
      savePupilDraft({ ...pupilDraft, nickname: cleanChild });
    }
    // A parent says if their child is a boy or a girl; a teacher goes straight to class.
    setOnboardStep(chosen === "parent" ? 1 : 2);
  }

  function finishOnboardingAndNavigate(role: UserRole) {
    try {
      window.localStorage.setItem(ONBOARDED_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    setShowOnboarding(false);
    routeToActiveRoleHome(role);
  }

  function selectClassBand(nextBand: ClassBand, focus?: SecondaryFocus, fromOnboard = false) {
    const portal = isPrimaryBand(nextBand) ? "primary" : "secondary";
    if (focus) setSecondaryFocus(focus);
    switchSchoolPortal(portal, nextBand);
    setSelectedStopId(null);
    if (fromOnboard) {
      if (onboardRole === "learner") {
        // Play first, sign up after winning: launch curated 3-question First Spark Warm-Up.
        finishOnboardingAndNavigate("learner");
        router.push("/motor-park?welcome=1");
        return;
      }
      if (authSession) {
        finishOnboardingAndNavigate(onboardRole);
      } else {
        setOnboardStep(3);
      }
      return;
    }
    try {
      window.localStorage.setItem(ONBOARDED_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    setShowOnboarding(false);
  }

  function handleSpeakHost(hostId: string) {
    if (speakingHost === hostId) {
      stopSpeech();
      setSpeakingHost(null);
      return;
    }
    setSpeakingHost(hostId);
    speakCastLine(hostId, "greeting", uiLang, 0, {
      onEnd: () => setSpeakingHost((cur) => (cur === hostId ? null : cur)),
    });
  }

  const stampsInBand = CURRICULUM_WORLDS.filter((w) =>
    progress.unlockedStamps.includes(`stamp:${w.id}:${band}`),
  ).length;
  const latestPod = savedPods[0];
  // Continue goes back to the chapter (or exam paper) practised last, when there is one.
  const resume = getResumeTarget(progress);
  const heroWorld: WorldMeta = resume ? WORLD_META_MAP[resume.worldId] : activeWorld;

  const rightRail = (
    <>
      {/* The one streak and today's goal (phones show these in the Today card) */}
      <StreakGoalCard
        progress={progress}
        today={todayIso}
        stamps={stampsInBand}
        stampsTotal={CURRICULUM_WORLDS.length}
      />

      {/* Active Study Pod / Next Review & Diagnostic Shortcut */}
      <section
        data-testid="home-how-to-use"
        className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-2"
      >
        <p className="font-display font-extrabold text-sm text-ink">Next Step</p>
        <Link
          href={latestPod ? `/pods?code=${encodeURIComponent(latestPod.podCode)}` : "/pods"}
          prefetch={false}
          className="min-h-[44px] rounded-xl bg-leaf/12 px-3 py-2 font-display font-extrabold text-xs text-ink flex items-center justify-between gap-2 hover:bg-leaf/25"
        >
          <span className="truncate">
            {latestPod ? `Group: ${latestPod.podName}` : "Start a Study Group with friends"}
          </span>
          <ArrowRightIcon className="w-3.5 h-3.5 shrink-0 text-leaf" />
        </Link>
        <Link
          href="/diagnostic"
          prefetch={false}
          data-testid="home-diagnostic-cta"
          className="min-h-[44px] rounded-xl bg-surface-soft px-3 py-2 font-display font-bold text-xs text-ink flex items-center justify-between hover:bg-danfo/20"
        >
          <span>Not sure your level? 3-Min Check</span>
          <ArrowRightIcon className="w-3.5 h-3.5 shrink-0" />
        </Link>
      </section>

      {/* Compact Learner Avatar Card (sign-in lives once in left rail) */}
      <section className="rounded-2xl border-2 border-line bg-surface p-4 flex items-center gap-3.5">
        <div className="shrink-0 rounded-2xl bg-surface-soft px-2 pt-1">
          <Avatar
            person={pupilPerson}
            pose={progress.totalSolved > 0 ? "cheer" : "idle"}
            mood="happy"
            height={104}
            still={still}
          />
        </div>
        <div className="min-w-0 flex-1 flex flex-col gap-2">
          <div>
            <p className="font-display font-extrabold text-base leading-tight truncate">
              {pupilPerson.name}
            </p>
            <p className="text-xs font-bold text-ink/65">
              {exactMeta ? exactMeta.label : bandMeta.track[lang]}
            </p>
          </div>
          <Link
            href="/pupil"
            prefetch={false}
            className="min-h-[40px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-3 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-surface-soft"
          >
            {copy.editAvatar}
          </Link>
        </div>
      </section>
    </>
  );

  const mobileTopPill = (
    <button
      type="button"
      data-testid="mobile-class-pill"
      onClick={() => setMobileClassModalOpen(true)}
      className="min-h-[36px] rounded-full border border-line-strong bg-surface-soft px-3 py-1 font-display font-extrabold text-xs text-ink inline-flex items-center gap-1 cursor-pointer hover:bg-danfo/25"
    >
      <span>{exactMeta ? exactMeta.short : bandMeta.short}</span>
      <span aria-hidden="true">▾</span>
    </button>
  );

  return (
    <AppShell active="learn" topSlot={mobileTopPill} rightRail={rightRail}>
      <div className="mx-auto max-w-xl w-full flex flex-col gap-5">
        {/* Desktop 1-Row Class Switcher (hidden on mobile where header pill opens SchoolSwitcherModal) */}
        <section
          aria-label="Class level selector"
          className="hidden lg:flex rounded-2xl border-2 border-line bg-surface p-1.5 flex-col gap-1.5"
        >
          {scope.ready && homeBands.length > 1 && (
            <div
              role="group"
              aria-label="Choose class level"
              className={`grid gap-1 ${homeBands.length === 4 ? "grid-cols-4" : homeBands.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}
            >
              {homeBands.map((b) => {
                const active = b === band;
                return (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={active}
                    data-testid={`home-band-${b}`}
                    onClick={() => selectClassBand(b)}
                    className={`min-h-[44px] rounded-xl px-2 py-1.5 font-display font-extrabold text-xs sm:text-sm cursor-pointer ${
                      active
                        ? "bg-adire text-chalk border-b-4 border-b-adire-lip"
                        : "bg-surface text-ink/75 hover:bg-surface-soft hover:text-ink"
                    }`}
                  >
                    {CLASS_BAND_META[b].short}
                  </button>
                );
              })}
            </div>
          )}

          {/* Exact Class Pills within Selected Band */}
          <div
            role="group"
            aria-label="Exact class"
            className={`flex flex-wrap items-center justify-between gap-2 px-1 ${
              scope.ready && homeBands.length > 1 ? "border-t border-line pt-1.5" : "py-0.5"
            }`}
          >
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-xs font-bold text-ink/65 pl-1 pr-1">Class:</span>
              {BAND_TO_EXACT_LEVELS[band].map((lvl: ExactClassLevel) => {
                const active = progress.exactLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    aria-pressed={active}
                    data-testid={`home-exact-${lvl}`}
                    onClick={() => {
                      setExactClassLevel(lvl);
                      setSelectedStopId(null);
                    }}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 font-display font-extrabold text-xs cursor-pointer ${
                      active
                        ? "bg-leaf text-chalk"
                        : "bg-surface-soft text-ink/75 hover:bg-danfo/25 hover:text-ink"
                    }`}
                  >
                    {EXACT_CLASS_LABELS[lvl].short}
                  </button>
                );
              })}
              {scope.ready && homeBands.length < CLASS_BANDS.length && (
                <button
                  type="button"
                  data-testid="home-change-stage"
                  onClick={() => setMobileClassModalOpen(true)}
                  className="min-h-[34px] px-1.5 font-display font-extrabold text-xs text-adire underline cursor-pointer"
                >
                  Change class
                </button>
              )}
            </div>

            {band === "sss" && (
              <div className="inline-flex items-center gap-1" role="group" aria-label="SSS Maths track">
                <span className="text-xs font-bold text-ink/65 pr-0.5">Track:</span>
                {(
                  [
                    { id: "core", label: "Core" },
                    { id: "further", label: "Further" },
                    { id: "all", label: "Core + Further" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={secondaryFocus === t.id}
                    onClick={() => setSecondaryFocus(t.id)}
                    className={`min-h-[34px] rounded-lg px-2.5 py-1 font-display font-bold text-xs cursor-pointer ${
                      secondaryFocus === t.id
                        ? "bg-danfo text-ink"
                        : "bg-surface-soft text-ink/70 hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Duolingo-Style Sticky Active Unit Banner */}
        <section
          aria-label="Current unit"
          className="rounded-2xl border-b-4 border-b-adire-lip bg-adire text-chalk p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="min-w-0 flex items-start gap-3">
            <AvatarBadge
              who={heroWorld.hostId}
              size={52}
              ring="chalk"
              bg={NODE_STYLE[heroWorld.id].badgeToken}
              mood="happy"
              still
            />
            {resume ? (
              <div className="min-w-0" data-testid="hero-resume">
                <span className="font-display font-extrabold text-xs uppercase tracking-wide text-danfo">
                  {resume.kicker}
                </span>
                <h1 className="font-display font-black text-xl sm:text-2xl leading-tight mt-0.5">
                  {resume.title}
                </h1>
                <p className="text-xs sm:text-sm text-chalk/85 leading-snug mt-0.5">
                  {resume.kind === "next-chapter"
                    ? "You mastered the last chapter. On to the next one."
                    : resume.masteryPct > 0
                      ? `Pick up where you stopped · ${resume.masteryPct}% mastered`
                      : "Pick up where you stopped."}
                </p>
              </div>
            ) : (
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-extrabold text-xs uppercase tracking-wide text-danfo">
                  {exactMeta ? exactMeta.short : bandMeta.short} · Up Next
                </span>
                <button
                  type="button"
                  onClick={() => handleSpeakHost(activeWorld.hostId)}
                  aria-pressed={speakingHost === activeWorld.hostId}
                  aria-label={`Hear ${activeHost.name}`}
                  className="min-h-[32px] rounded-full bg-chalk/15 text-chalk px-2.5 py-1 font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-danfo hover:text-ink"
                >
                  <SpeakerIcon className="w-3.5 h-3.5" />
                  <span>{speakingHost === activeWorld.hostId ? copy.stopListeningLabel : copy.listenLabel}</span>
                </button>
              </div>
              <h1 className="font-display font-black text-xl sm:text-2xl leading-tight mt-0.5">
                {activeTitle}
              </h1>
              <p className="text-xs sm:text-sm text-chalk/85 leading-snug mt-0.5">
                {getCastLine(activeWorld.hostId, "greeting", uiLang)}
              </p>
            </div>
            )}
          </div>

          <Link
            prefetch={linkPrefetch}
            href={resume ? resume.href : activeWorld.route}
            data-testid="hero-continue-cta"
            className="shrink-0 min-h-[48px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-5 py-2.5 font-display font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 hover:bg-danfo/95"
          >
            <span>{resume ? "Continue" : isPcm ? "Start Now" : "Continue"}</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </section>

        {/* Today: spaced reviews due + Daily Challenge, right under Up Next */}
        <HomeTodayStrip progress={progress} lang={lang} />

        {/* Swipe Maths: one question per screen, picked for the learner */}
        <Link
          href="/swipe"
          prefetch={linkPrefetch}
          data-testid="home-swipe-cta"
          className="rounded-2xl border-2 border-leaf-lip border-b-4 bg-surface p-3.5 flex items-center gap-3 hover:bg-surface-soft"
        >
          <span className="shrink-0 w-12 h-12 rounded-2xl bg-leaf text-chalk flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
              <path d="M12 15V8M9 11l3-3 3 3" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display font-black text-base leading-tight text-ink">Swipe Maths</span>
            <span className="block text-xs font-bold text-ink/65 leading-snug">
              One question at a time, picked for you. Swipe up for the next.
            </span>
          </span>
          <ArrowRightIcon className="w-4 h-4 shrink-0 text-ink/60" />
        </Link>

        {/* Snap and solve: photo of a homework question → board working */}
        <Link
          href="/snap"
          prefetch={false}
          data-testid="home-snap-cta"
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3.5 flex items-center gap-3 hover:bg-surface-soft"
        >
          <span className="shrink-0 w-12 h-12 rounded-2xl bg-danfo text-ink flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
              <circle cx="12" cy="13.5" r="3.5" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display font-black text-base leading-tight text-ink">Snap a question</span>
            <span className="block text-xs font-bold text-ink/65 leading-snug">
              Stuck on homework? Take a photo and see the working.
            </span>
          </span>
          <ArrowRightIcon className="w-4 h-4 shrink-0 text-ink/60" />
        </Link>

        {/* Winding Stepping-Stone Learning Map */}
        <section aria-label="Learning path" className="relative py-4 flex flex-col items-center">
          {/* Subtle vertical trail spine */}
          <svg
            viewBox="0 0 240 960"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-8 w-56 h-[calc(100%-4rem)]"
          >
            <path
              d="M 120 20 C 40 140, 30 260, 90 380 C 170 500, 200 620, 150 740 C 125 820, 120 880, 120 940"
              fill="none"
              stroke={v("hairRim")}
              strokeOpacity="0.45"
              strokeWidth="12"
              strokeDasharray="14 14"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 w-full flex flex-col items-center gap-7">
            {CURRICULUM_WORLDS.map((world, idx) => {
              const host = PEOPLE[world.hostId];
              const style = NODE_STYLE[world.id];
              const topics = world.bandTopics[band];
              const filteredTopics =
                band === "sss" && secondaryFocus !== "all"
                  ? topics.filter((t) => (t.track ?? "core") === secondaryFocus)
                  : topics;
              const masteryPct = getWorldMasteryPct(progress, world.id, band, filteredTopics.map((t) => t.id));
              const stamped = progress.unlockedStamps.includes(`stamp:${world.id}:${band}`);
              const stars = computeStars(masteryPct, stamped);
              const isCurrent = world.id === recommended.worldId;
              const isOpen = selectedStopId === world.id;
              const worldTitle = getWorldTitleForUi(world.id, world.title[lang], uiLang);
              const offsetClass = STEP_OFFSETS_CLASS[idx] ?? "translate-x-0";

              return (
                <div
                  key={world.id}
                  data-testid={`world-card-${world.id}`}
                  className="w-full flex flex-col items-center"
                >
                  <div className={`relative flex items-center justify-center ${offsetClass}`}>
                    {/* Full-body Host standing in open air beside the active stop */}
                    {isCurrent && (
                      <div className="hidden sm:block absolute -left-28 bottom-1 pointer-events-none">
                        <Avatar
                          who={world.hostId}
                          pose="cheer"
                          mood="happy"
                          height={118}
                          still={still}
                        />
                      </div>
                    )}

                    {/* Pupil cheering beside Stop 4 */}
                    {idx === 3 && !isCurrent && (
                      <div className="hidden sm:block absolute -right-24 bottom-1 pointer-events-none">
                        <Avatar
                          person={pupilPerson}
                          pose="idle"
                          mood="happy"
                          height={102}
                          still={still}
                        />
                      </div>
                    )}

                    <div className="flex flex-col items-center gap-1.5">
                      {/* Static START Callout on Current Stop */}
                      {isCurrent && !isOpen && (
                        <span className="rounded-xl border-2 border-line bg-surface px-3 py-1 font-display font-black text-xs text-adire shadow-xs">
                          {isPcm ? "START HERE" : "START"}
                        </span>
                      )}

                      {/* 3D Tactile Circular Stepping-Stone Button */}
                      <motion.button
                        type="button"
                        onClick={() =>
                          setSelectedStopId((cur) => (cur === world.id ? null : world.id))
                        }
                        aria-expanded={isOpen}
                        aria-label={`${worldTitle} with ${host.name}`}
                        whileTap={still ? undefined : { y: 3 }}
                        transition={SPRINGS.snap}
                        className={`w-22 h-22 rounded-full border-b-[6px] ${style.bg} ${style.lip} ${style.text} flex items-center justify-center cursor-pointer ${
                          isCurrent ? "ring-8 ring-danfo/35" : ""
                        }`}
                      >
                        <AvatarBadge
                          who={world.hostId}
                          size={62}
                          ring="chalk"
                          bg={style.badgeToken}
                          mood="happy"
                          still
                        />
                      </motion.button>

                      {/* 3-Star Crown Row + Clean Label */}
                      <div className="flex items-center gap-0.5" aria-label={`${stars} of 3 stars`}>
                        <StarGlyph filled={stars >= 1} />
                        <StarGlyph filled={stars >= 2} />
                        <StarGlyph filled={stars >= 3} />
                      </div>

                      <div className="text-center max-w-48">
                        <p className="font-display font-extrabold text-sm sm:text-base text-ink leading-tight">
                          {worldTitle}
                        </p>
                        <p className="text-xs font-bold text-ink/60 leading-tight">
                          {host.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Duolingo-Style Tap-to-Start Popover Card */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`popover-${world.id}`}
                        initial={still ? false : { opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={still ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
                        transition={SPRINGS.panel}
                        className="mt-3 w-full max-w-md rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-display font-extrabold text-xs text-adire">
                              Stop {idx + 1} · {host.name}
                            </span>
                            <h2 className="font-display font-black text-lg text-ink leading-tight">
                              {worldTitle}
                            </h2>
                            <p className="text-xs text-ink/75 mt-0.5">{world.tagline[lang]}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSpeakHost(world.hostId)}
                            aria-label={`Listen to ${host.name}`}
                            className="min-h-[40px] min-w-[40px] rounded-full bg-surface-soft text-ink px-2.5 inline-flex items-center justify-center gap-1 font-display font-bold text-xs cursor-pointer hover:bg-danfo/30"
                          >
                            <SpeakerIcon className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Direct Topic Pills (tap any topic to drill it!) */}
                        <div className="flex flex-wrap gap-1.5">
                          {filteredTopics.map((topic) => (
                            <Link
                              key={topic.id}
                              href={`${world.route}?topic=${encodeURIComponent(topic.id)}`}
                              prefetch={false}
                              className="min-h-[34px] rounded-xl bg-surface-soft px-2.5 py-1 text-xs font-bold text-ink/85 inline-flex items-center hover:bg-danfo/25 hover:text-ink"
                            >
                              {topic.label[lang]}
                            </Link>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Link
                            prefetch={linkPrefetch}
                            href={world.route}
                            data-testid={`enter-${world.id}`}
                            className="flex-1 min-h-[48px] rounded-2xl border-b-4 border-b-leaf-lip bg-leaf text-chalk px-4 py-2.5 font-display font-black text-sm inline-flex items-center justify-center gap-2 hover:bg-leaf/95"
                          >
                            <span>
                              {world.id === "exam-hall"
                                ? "Open Mock Exam Lobby"
                                : `Start 5-Question Round (${masteryPct}%)`}
                            </span>
                            <ArrowRightIcon className="w-4 h-4" />
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Visible Guest Save Prompt (placed below path so returning guests avoid above-the-fold CLS) */}
        {!authSession && progress.totalSessions >= 1 && (
          <section
            aria-label="Save progress to account"
            data-testid="home-guest-auth-banner"
            className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1">
              <p className="font-display font-extrabold text-sm text-ink">
                Save your progress to a free account
              </p>
              <p className="text-xs text-ink/70">
                Keep your streaks, avatar, and learners synced across any phone or computer.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-testid="home-guest-signup-btn"
                onClick={() => {
                  setAuthDefaultTab("signup");
                  setAuthModalOpen(true);
                }}
                className="min-h-[42px] rounded-xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-3.5 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-adire hover:border-adire-lip"
              >
                Create Account
              </button>
              <button
                type="button"
                data-testid="home-guest-signin-btn"
                onClick={() => {
                  setAuthDefaultTab("signin");
                  setAuthModalOpen(true);
                }}
                className="min-h-[42px] rounded-xl border-2 border-line-strong bg-surface-soft text-ink px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25"
              >
                Sign In
              </button>
            </div>
          </section>
        )}

        {/* Mobile Quick Cards Below Trail (since rightRail is xl+ only) */}
        <section className="xl:hidden grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Link
            href="/help"
            prefetch={false}
            data-testid="home-helper-card"
            className="min-h-[60px] rounded-2xl border-2 border-line bg-surface p-3.5 flex items-center justify-between gap-3 hover:border-adire-lip"
          >
            <div>
              <p className="font-display font-extrabold text-sm text-ink">Stuck on homework?</p>
              <p className="text-xs text-ink/65">Type the question, see the method</p>
            </div>
            <ArrowRightIcon className="w-4 h-4 text-adire shrink-0" />
          </Link>
          <Link
            href="/algebra-scale"
            prefetch={false}
            data-testid="home-algebra-card"
            className="min-h-[60px] rounded-2xl border-2 border-line bg-surface p-3.5 flex items-center justify-between gap-3 hover:border-adire-lip"
          >
            <div>
              <p className="font-display font-extrabold text-sm text-ink">Balance to Algebra</p>
              <p className="text-xs text-ink/65">Solve equations with bags and weights</p>
            </div>
            <ArrowRightIcon className="w-4 h-4 text-adire shrink-0" />
          </Link>
          <Link
            href="/diagnostic"
            prefetch={false}
            className="min-h-[60px] rounded-2xl border-2 border-line bg-surface p-3.5 flex items-center justify-between gap-3 hover:border-adire-lip"
          >
            <div>
              <p className="font-display font-extrabold text-sm text-ink">
                3-Minute Level Check
              </p>
              <p className="text-xs text-ink/65">Find your exact starting stop</p>
            </div>
            <ArrowRightIcon className="w-4 h-4 text-adire shrink-0" />
          </Link>
        </section>
      </div>

      {/* 2-Step Zero-Account Onboarding: Step 1 (Name + Role + Voice) -> Step 2 (Class Level) */}
      <AnimatePresence>
        {showOnboarding && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Welcome setup"
            data-testid="welcome-class-modal"
            initial={still ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={still ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/55 p-4 flex items-center justify-center"
          >
            <motion.div
              initial={still ? false : { scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              transition={SPRINGS.panel}
              className="w-full max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl bg-surface border-2 border-line-strong p-5 sm:p-6 flex flex-col gap-4 shadow-xl"
            >
              {onboardStep === 0 ? (
                <div data-testid="onboard-step-who" className="flex flex-col gap-3">
                  <div className="text-center">
                    <h2 className="font-display font-black text-2xl text-ink leading-tight">
                      Welcome to SabiMaths
                    </h2>
                    <p className="text-sm font-bold text-ink/60">Who are you?</p>
                  </div>
                  {(
                    [
                      { id: "learner" as const, title: "I'm a learner", hint: "I want to practise maths." },
                      { id: "parent" as const, title: "I'm a parent", hint: "My child will use this phone. I'll set a PIN." },
                      { id: "teacher" as const, title: "I'm a teacher", hint: "I run classes. I can add my own children later." },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      data-testid={`onboard-who-${o.id}`}
                      onClick={() => {
                        setOnboardRole(o.id);
                        if (o.id === "learner") setOnboardStep(1);
                        else setAdultSetupOpen(true);
                      }}
                      className="min-h-[76px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface p-3 flex items-center gap-3 text-left cursor-pointer hover:border-danfo-lip hover:bg-danfo/15"
                    >
                      {o.id === "learner" ? (
                        <AvatarBadge person={pupilPerson} size={56} ring="ink" bg="danfo" mood="happy" still />
                      ) : (
                        <AvatarBadge
                          who={o.id === "teacher" ? "mr-bello" : "mama-ngozi"}
                          size={56}
                          ring="ink"
                          bg="adire"
                          mood="happy"
                          still
                        />
                      )}
                      <span className="flex-1 min-w-0">
                        <span className="block font-display font-black text-base text-ink">{o.title}</span>
                        <span className="block text-xs font-bold text-ink/60 leading-snug">{o.hint}</span>
                      </span>
                      <ArrowRightIcon className="w-4 h-4 text-adire shrink-0" />
                    </button>
                  ))}
                  {!authSession && (
                    <button
                      type="button"
                      data-testid="onboard-have-account-btn"
                      onClick={() => {
                        setAuthDefaultTab("signin");
                        setAuthModalOpen(true);
                      }}
                      className="min-h-[40px] font-display font-extrabold text-sm text-adire cursor-pointer hover:underline"
                    >
                      I already have an account
                    </button>
                  )}
                </div>
              ) : onboardStep === 1 ? (
                <div data-testid="onboard-step-gender" className="flex flex-col gap-4">
                  <div className="text-center">
                    <h2 className="font-display font-black text-2xl text-ink leading-tight">
                      {onboardRole === "parent"
                        ? `Is ${sanitizeNickname(onboardName) || "your child"} a boy or a girl?`
                        : "Are you a boy or a girl?"}
                    </h2>
                  </div>
                  <BoyGirlPicker
                    draft={pupilDraft}
                    onPick={(g) => {
                      savePupilDraft(withChosenGender(loadPupilDraft(), g));
                      setOnboardStep(2);
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setOnboardStep(0)}
                    className="self-start min-h-[40px] rounded-xl px-2.5 py-1 font-display font-bold text-xs text-ink/70 cursor-pointer hover:text-ink"
                  >
                    &larr; Back
                  </button>
                </div>
              ) : onboardStep === 2 ? (
                <div data-testid="onboard-step-level" className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <AvatarBadge who="conductor-seyi" size={54} ring="ink" bg="danfo" mood="happy" still />
                    <div>
                      <span className="font-display font-extrabold text-xs text-adire">
                        {onboardRole === "learner" ? "Welcome to SabiMaths" : "Step 2 of 3 · Class Level"}
                      </span>
                      <h2 className="font-display font-black text-xl text-ink leading-tight">
                        {onboardRole === "teacher"
                          ? "Which class do you teach most?"
                          : onboardRole === "parent"
                            ? `Which class is ${sanitizeNickname(onboardName) || "your child"} in?`
                            : sanitizeNickname(onboardName)
                              ? `Hi ${sanitizeNickname(onboardName)}! What class are you in?`
                              : "What class are you in?"}
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    {(
                      [
                        {
                          band: "p1_3" as ClassBand,
                          title: "Primary 1–3",
                          sub: "Counting, Naira notes, shapes & early fractions (Ages 6–8)",
                        },
                        {
                          band: "p4_6" as ClassBand,
                          title: "Primary 4–6",
                          sub: "Common Entrance prep, ratios, speed & decimals (Ages 9–11)",
                        },
                        {
                          band: "jss" as ClassBand,
                          title: "JSS 1–3 (Junior Secondary)",
                          sub: "BECE algebra, bearings, Pythagoras & statistics (Ages 12–14)",
                        },
                        {
                          band: "sss" as ClassBand,
                          title: "SSS 1–3 (Senior Secondary)",
                          sub: "WAEC, NECO & JAMB maths, Further Maths & calculus (Ages 15–18)",
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.band}
                        type="button"
                        data-testid={`onboard-band-${opt.band}`}
                        onClick={() => selectClassBand(opt.band, undefined, true)}
                        className="min-h-[56px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface px-4 py-2.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-danfo/15 hover:border-danfo-lip"
                      >
                        <div>
                          <p className="font-display font-extrabold text-sm sm:text-base text-ink">
                            {opt.title}
                          </p>
                          <p className="text-xs text-ink/65">{opt.sub}</p>
                        </div>
                        <ArrowRightIcon className="w-4 h-4 text-adire shrink-0" />
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-line">
                    {onboardRole === "learner" ? (
                      <>
                        <div className={`grid ${authSession ? "grid-cols-1" : "grid-cols-2"} gap-2`}>
                          {!authSession && (
                            <button
                              type="button"
                              data-testid="onboard-have-account-btn"
                              onClick={() => {
                                setAuthDefaultTab("signin");
                                setAuthModalOpen(true);
                              }}
                              className="min-h-[44px] rounded-xl border-2 border-adire-lip bg-adire/10 px-3 py-2 font-display font-extrabold text-xs text-adire cursor-pointer hover:bg-adire hover:text-chalk"
                            >
                              I Have an Account
                            </button>
                          )}
                          <button
                            type="button"
                            data-testid="onboard-adult-btn"
                            onClick={() => setOnboardStep(0)}
                            className="min-h-[44px] rounded-xl border-2 border-line-strong bg-surface-soft px-3 py-2 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20 hover:border-danfo-lip"
                          >
                            Parent or Teacher
                          </button>
                        </div>
                        <Link
                          href="/diagnostic"
                          onClick={() => {
                            try {
                              window.localStorage.setItem(ONBOARDED_KEY, "1");
                            } catch {}
                            setShowOnboarding(false);
                          }}
                          className="min-h-[38px] text-xs font-display font-extrabold text-adire inline-flex items-center justify-center gap-1 hover:underline"
                        >
                          <span>Not sure your class? Take 3-min check</span>
                          <ArrowRightIcon className="w-3.5 h-3.5" />
                        </Link>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setOnboardStep(0)}
                        className="self-start min-h-[40px] rounded-xl px-2.5 py-1 font-display font-bold text-xs text-ink/70 cursor-pointer hover:text-ink"
                      >
                        &larr; Back
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div data-testid="onboard-step-account" className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <AvatarBadge
                      who={onboardRole === "teacher" ? "mr-bello" : "mama-ngozi"}
                      size={54}
                      ring="ink"
                      bg={onboardRole === "teacher" ? "adire" : "laterite"}
                      mood="happy"
                      still
                    />
                    <div>
                      <span className="font-display font-extrabold text-xs text-adire">
                        Step 2 of 2 · Save Your Account
                      </span>
                      <h2 className="font-display font-black text-xl text-ink leading-tight">
                        {onboardRole === "teacher"
                          ? "Create your Teacher Account"
                          : "Create your Family Account"}
                      </h2>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
                    {onboardRole === "teacher"
                      ? "Keep your school workspace and classrooms synced across your phone and laptop."
                      : "Keep your children's streaks, avatars, and progress reports synced across any phone or computer."}
                  </p>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      data-testid="onboard-create-account-btn"
                      onClick={() => {
                        setAuthDefaultTab("signup");
                        setAuthModalOpen(true);
                      }}
                      className="w-full min-h-[50px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-5 py-2.5 font-display font-black text-base cursor-pointer hover:bg-adire hover:border-adire-lip"
                    >
                      Create Free Account
                    </button>

                    <button
                      type="button"
                      data-testid="onboard-skip-account-btn"
                      onClick={() => finishOnboardingAndNavigate(onboardRole)}
                      className="w-full min-h-[42px] rounded-xl px-3 py-2 font-display font-bold text-xs text-ink/70 cursor-pointer hover:bg-surface-soft hover:text-ink"
                    >
                      {onboardRole === "teacher"
                        ? "Skip for now — open Teacher Tools"
                        : "Skip for now — open Parent Hub"}
                    </button>
                  </div>

                  <div className="pt-1 border-t border-line">
                    <button
                      type="button"
                      onClick={() => setOnboardStep(2)}
                      className="min-h-[36px] rounded-xl px-2.5 py-1 font-display font-bold text-xs text-ink/70 cursor-pointer hover:text-ink"
                    >
                      &larr; Back
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BoyGirlAsk
        enabled={
          !showOnboarding &&
          !adultSetupOpen &&
          rolePrefs.role === "learner" &&
          !waitingForAccount &&
          !signInScreenUp
        }
      />

      {adultSetupOpen && (
        <AdultSetupModal
          initialRoles={[onboardRole === "teacher" ? "teacher" : "parent"]}
          askChildName
          onClose={() => setAdultSetupOpen(false)}
          onDone={({ roles, childName }) => handleAdultSetupDone(roles, childName)}
        />
      )}

      {authModalOpen && (
        <AccountAuthModal
          open={authModalOpen}
          defaultTab={authDefaultTab}
          onClose={() => setAuthModalOpen(false)}
          onSignedIn={() => {
            try {
              window.localStorage.setItem(ONBOARDED_KEY, "1");
            } catch {}
            setShowOnboarding(false);
            routeToActiveRoleHome(loadRolePrefs().role);
          }}
        />
      )}

      {mobileClassModalOpen && (
        <SchoolSwitcherModal
          open={mobileClassModalOpen}
          currentBand={band}
          currentFocus={secondaryFocus}
          onClose={() => setMobileClassModalOpen(false)}
          onSelect={(portal, nextBand, focus) => {
            if (focus) setSecondaryFocus(focus);
            switchSchoolPortal(portal, nextBand);
            setMobileClassModalOpen(false);
          }}
        />
      )}
    </AppShell>
  );
}
