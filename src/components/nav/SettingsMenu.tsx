// src/components/nav/SettingsMenu.tsx
// Round gear button + body-portal popover. Learners see four rows (Language,
// Sound, Data Saver, More settings) under their own picture with a Switch
// button. Parents and teachers see their locked profile, "Give phone to a
// child", PIN and children controls. Everything else sits under More settings.
"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { OPEN_CLASS_SWITCHER_EVENT } from "@/lib/stage-scope";
import { AnimatePresence, motion } from "motion/react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { AdultAvatar } from "@/components/profiles/AdultAvatar";
import { SPRINGS } from "@/config/motion";
import {
  BackIcon,
  ChatIcon,
  ChevronIcon,
  CloudIcon,
  DataIcon,
  DownloadIcon,
  GlobeIcon,
  LockIcon,
  PencilIcon,
  PlusIcon,
  ReadIcon,
  SignOutIcon,
  SlidersIcon,
  SpeakerIcon,
  SwapIcon,
  TrashIcon,
  UserIcon,
  WaveIcon,
} from "@/components/nav/settings-icons";
import { downloadOfflinePack, readOfflinePackDate, setDataSaverPreference, useDataSaverActive } from "@/lib/data-saver";
import { getManualInstallHint, promptInstall, useInstallState } from "@/lib/install-prompt";
import {
  UI_LANGUAGES,
  UI_LANGUAGE_LABELS,
  isBetaUiLanguage,
  BETA_LANGUAGE_NOTE,
  setUiLanguage,
  useUiLanguage,
} from "@/lib/language-prefs";
import { setMotionPreference, useMotionEnabled, useMotionPreference } from "@/lib/motion-prefs";
import { useOnlineStatus } from "@/lib/online-status";
import { openProfilePicker } from "@/lib/profile-picker-events";
import { useProfilesStore } from "@/lib/profiles-storage";
import { CLASS_BAND_META, EXACT_CLASS_LABELS, getLiveStreakDays, getTodayIsoDate, useProgress } from "@/lib/progress-storage";
import { buildPersonSpec, usePupilPerson } from "@/lib/pupil-storage";
import {
  adultDisplayName,
  adultRoleHref,
  adultRolesLabel,
  hasParentPin,
  setUserRole,
  useRolePrefs,
} from "@/lib/role-prefs";
import { useAuthSession } from "@/lib/supabase-auth";
import {
  VOICE_ACCENTS,
  previewVoiceAccent,
  setAudioPreference,
  setAutoReadPreference,
  setVoiceAccent,
  useAudioEnabled,
  useAutoReadPreference,
  useVoiceAccent,
  type AutoReadPreference,
} from "@/lib/speech-prefs";
import { UI_COPY } from "@/lib/ui-copy";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);
const FeedbackModal = dynamic(
  () => import("@/components/feedback/FeedbackModal").then((m) => m.FeedbackModal),
  { ssr: false },
);
const ProfileSwitcherModal = dynamic(
  () => import("@/components/profiles/ProfileSwitcherModal").then((m) => m.ProfileSwitcherModal),
  { ssr: false },
);
const RenameLearnerModal = dynamic(
  () => import("@/components/profiles/RenameLearnerModal").then((m) => m.RenameLearnerModal),
  { ssr: false },
);
const SetPinModal = dynamic(
  () => import("@/components/profiles/SetPinModal").then((m) => m.SetPinModal),
  { ssr: false },
);
const DeleteAccountModal = dynamic(
  () => import("@/components/auth/DeleteAccountModal").then((m) => m.DeleteAccountModal),
  { ssr: false },
);
const SignOutModal = dynamic(
  () => import("@/components/auth/SignOutModal").then((m) => m.SignOutModal),
  { ssr: false },
);
const AdultSetupModal = dynamic(
  () => import("@/components/profiles/AdultSetupModal").then((m) => m.AdultSetupModal),
  { ssr: false },
);

export type SettingsMenuProps = {
  tone: "light" | "dark";
  className?: string;
};

type PopoverPlacement = {
  side: "below" | "above";
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
};

type View = "main" | "more" | "language";

const ACCENT_SHORT: Record<string, string> = { ng: "Nigerian", gb: "British", us: "American" };

/* ---------- row building blocks ---------- */

function Switch({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex w-[54px] h-[32px] shrink-0 rounded-full border-2 border-b-4 ${
        on ? "border-leaf-lip bg-leaf" : "border-line-strong bg-surface-soft"
      }`}
    >
      <span
        className={`absolute top-[2px] w-[22px] h-[22px] rounded-full border-2 bg-surface ${
          on ? "right-[3px] border-leaf-lip" : "left-[3px] border-line-strong"
        }`}
      />
    </span>
  );
}

function RowIcon({ children, tint }: { children: ReactNode; tint: string }) {
  return (
    <span
      className={`w-9 h-9 rounded-xl bg-surface-soft border border-line inline-flex items-center justify-center shrink-0 ${tint}`}
    >
      {children}
    </span>
  );
}

function RowText({ title, hint }: { title: string; hint?: string }) {
  return (
    <span className="min-w-0 flex-1 text-left">
      <span className="block font-display font-extrabold text-sm leading-tight text-ink">{title}</span>
      {hint && <span className="block text-[11px] font-bold text-ink/60 leading-snug">{hint}</span>}
    </span>
  );
}

const rowClass =
  "w-full min-h-[56px] flex items-center gap-3 py-2 cursor-pointer touch-manipulation text-ink focus-visible:outline-2 focus-visible:outline-adire";

function ToggleRow({
  icon,
  tint,
  title,
  hint,
  on,
  testId,
  label,
  onToggle,
}: {
  icon: ReactNode;
  tint: string;
  title: string;
  hint?: string;
  on: boolean;
  testId: string;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-testid={testId}
      onClick={onToggle}
      className={rowClass}
    >
      <RowIcon tint={tint}>{icon}</RowIcon>
      <RowText title={title} hint={hint} />
      <Switch on={on} />
    </button>
  );
}

function NavRow({
  icon,
  tint,
  title,
  hint,
  value,
  testId,
  onClick,
  href,
  label,
}: {
  icon: ReactNode;
  tint: string;
  title: string;
  hint?: string;
  value?: string;
  testId?: string;
  onClick?: () => void;
  href?: string;
  label?: string;
}) {
  const inner = (
    <>
      <RowIcon tint={tint}>{icon}</RowIcon>
      <RowText title={title} hint={hint} />
      <span className="inline-flex items-center gap-0.5 font-display font-extrabold text-xs text-ink/70 shrink-0">
        {value}
        <ChevronIcon className="w-4 h-4" />
      </span>
    </>
  );
  if (href) {
    return (
      <Link href={href} data-testid={testId} onClick={onClick} aria-label={label} className={rowClass}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" data-testid={testId} onClick={onClick} aria-label={label} className={rowClass}>
      {inner}
    </button>
  );
}

function SubHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="px-3.5 py-3 border-b-2 border-line flex items-center gap-2 sticky top-0 bg-surface z-10">
      <button
        type="button"
        aria-label="Back"
        data-testid="settings-back"
        onClick={onBack}
        className="w-10 h-10 rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft inline-flex items-center justify-center cursor-pointer"
      >
        <BackIcon className="w-4 h-4" />
      </button>
      <span className="font-display font-black text-base">{title}</span>
    </div>
  );
}

const POPOVER_WIDTH = 340;
const VIEWPORT_GAP = 12;
const PREFERRED_MIN_HEIGHT = 360;

const DEFAULT_PLACEMENT: PopoverPlacement = {
  side: "below",
  left: VIEWPORT_GAP,
  width: POPOVER_WIDTH,
  top: 64,
  maxHeight: 500,
};

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function computePlacement(rect: DOMRect): PopoverPlacement {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(POPOVER_WIDTH, vw - VIEWPORT_GAP * 2);
  const left = Math.max(
    VIEWPORT_GAP,
    Math.min(rect.right - width, vw - width - VIEWPORT_GAP),
  );

  const spaceBelow = vh - rect.bottom - VIEWPORT_GAP - 8;
  const spaceAbove = rect.top - VIEWPORT_GAP - 8;
  if (spaceBelow >= PREFERRED_MIN_HEIGHT || spaceBelow >= spaceAbove) {
    return {
      side: "below",
      left,
      width,
      top: rect.bottom + 8,
      maxHeight: Math.max(180, spaceBelow),
    };
  }
  return {
    side: "above",
    left,
    width,
    bottom: vh - rect.top + 8,
    maxHeight: Math.max(180, spaceAbove),
  };
}

function GearIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}


export function SettingsMenu({ tone, className = "" }: SettingsMenuProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("main");
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [adultEditOpen, setAdultEditOpen] = useState(false);
  const [packState, setPackState] = useState<"idle" | "saving" | "done" | "failed">("idle");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [placement, setPlacement] = useState<PopoverPlacement | null>(null);
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);

  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionPref = useMotionPreference();
  const motionEnabled = useMotionEnabled();
  const calmScreen = motionPref === "reduced";
  const audioOn = useAudioEnabled();
  const autoReadPref = useAutoReadPreference();
  const voiceAccent = useVoiceAccent();
  const dataSaver = useDataSaverActive();
  const isOnline = useOnlineStatus();
  const installState = useInstallState();
  const profilesStore = useProfilesStore();
  const rolePrefs = useRolePrefs();
  const authSession = useAuthSession();
  const progress = useProgress();
  const pupilPerson = usePupilPerson();

  const inAdultMode = rolePrefs.role !== "learner";
  const pinSet = hasParentPin(rolePrefs);
  const bothRoles = rolePrefs.adultRoles.length > 1;

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const el = triggerRef.current ?? rootRef.current;
      if (!el) return;
      setPlacement(computePlacement(el.getBoundingClientRect()));
    };
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const insideTrigger = rootRef.current?.contains(target) ?? false;
      const insidePopover = popoverRef.current?.contains(target) ?? false;
      if (!insideTrigger && !insidePopover) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const activePlacement = placement ?? DEFAULT_PLACEMENT;

  const triggerToneClass =
    tone === "dark"
      ? open
        ? "border-danfo-lip bg-danfo text-ink focus-visible:outline-chalk"
        : "border-chalk/35 bg-ink/35 text-chalk hover:bg-danfo hover:text-ink hover:border-danfo-lip focus-visible:outline-chalk"
      : open
        ? "border-danfo-lip bg-danfo text-ink focus-visible:outline-adire"
        : "border-line border-b-line-strong bg-surface text-ink hover:bg-surface-soft focus-visible:outline-adire";

  function closeAnd(fn: () => void) {
    setOpen(false);
    fn();
  }

  const classShort = progress.exactLevel
    ? EXACT_CLASS_LABELS[progress.exactLevel].short
    : CLASS_BAND_META[progress.classBand].short;

  const autoReadHint =
    autoReadPref === "auto" ? "On for Primary 1 to 3" : autoReadPref === "on" ? "On for every class" : "Off. Tap Listen to hear a question.";
  const autoReadValue = autoReadPref === "auto" ? "P1–3" : autoReadPref === "on" ? "All" : "Off";

  const packDate = isClient ? readOfflinePackDate() : null;
  const packHint =
    packState === "saving"
      ? "Saving…"
      : packState === "failed"
        ? "Some files didn't save. Try again on Wi-Fi."
        : packState === "done" || packDate
          ? "Saved. Works without internet."
          : dataSaver
            ? "About 2 MB, downloaded once"
            : "About 5 MB, downloaded once";

  /* ---------- header ---------- */
  const header = inAdultMode ? (
    <div className="p-3.5 pb-3 bg-adire text-chalk flex items-center gap-3" data-testid="settings-header-adult">
      <AdultAvatar who={rolePrefs.adultAvatar} size={52} ring="danfo" bg="chalk" />
      <div className="min-w-0 flex-1">
        <div className="font-display font-black text-lg leading-tight truncate">{adultDisplayName(rolePrefs)}</div>
        <div className="text-[11px] font-bold text-chalk/80 truncate">
          {authSession ? `${authSession.email} · synced` : adultRolesLabel(rolePrefs) || "Parent or teacher"}
        </div>
      </div>
      <button
        type="button"
        data-testid="settings-switch-profile"
        onClick={() => closeAnd(openProfilePicker)}
        className="min-h-[40px] rounded-xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-3 font-display font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
      >
        <SwapIcon className="w-4 h-4" /> Switch
      </button>
    </div>
  ) : (
    <div className="p-3.5 pb-3 bg-adire text-chalk flex items-center gap-3" data-testid="settings-header-learner">
      <Link href="/pupil" aria-label="Edit my picture" onClick={() => setOpen(false)} className="shrink-0 rounded-full">
        <AvatarBadge person={pupilPerson} size={52} ring="danfo" bg="chalk" mood="happy" still />
      </Link>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          data-testid="settings-edit-name"
          aria-label={`Change your name (${pupilPerson.name})`}
          onClick={() => closeAnd(() => setRenameOpen(true))}
          className="max-w-full -mx-1 px-1 rounded-lg inline-flex items-center gap-1.5 cursor-pointer hover:bg-chalk/10 focus-visible:outline-2 focus-visible:outline-danfo"
        >
          <span className="font-display font-black text-lg leading-tight truncate">{pupilPerson.name}</span>
          <PencilIcon className="w-4 h-4 shrink-0 text-danfo" />
        </button>
        <div className="text-[11px] font-bold text-chalk/80 truncate">
          {classShort}
          {getLiveStreakDays(progress, getTodayIsoDate()) > 0 ? ` · ${getLiveStreakDays(progress, getTodayIsoDate())}-day streak` : ""}
        </div>
      </div>
      <button
        type="button"
        data-testid="settings-switch-profile"
        onClick={() => closeAnd(openProfilePicker)}
        className="min-h-[40px] rounded-xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-3 font-display font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
      >
        <SwapIcon className="w-4 h-4" /> Switch
      </button>
    </div>
  );

  /* ---------- shared rows ---------- */
  const languageRow = (
    <NavRow
      icon={<GlobeIcon />}
      tint="text-adire"
      title="Language"
      value={UI_LANGUAGE_LABELS[uiLang]}
      testId="settings-language-row"
      onClick={() => setView("language")}
    />
  );
  const soundRow = (
    <ToggleRow
      icon={<SpeakerIcon />}
      tint="text-leaf"
      title="Sound"
      hint={audioOn ? "Reads questions out loud" : "Muted. Tap Listen to hear a question."}
      on={audioOn}
      testId="audio-toggle"
      label={`Sound and speech: ${audioOn ? "On" : "Off"}`}
      onToggle={() => setAudioPreference(audioOn ? "off" : "on")}
    />
  );
  const dataSaverRow = (
    <ToggleRow
      icon={<DataIcon />}
      tint="text-ankara"
      title="Data Saver"
      hint="Uses less data. Phone voice instead of recorded voice."
      on={dataSaver}
      testId="data-saver-toggle"
      label={`Data Saver: ${dataSaver ? "On" : "Off"}`}
      onToggle={() => setDataSaverPreference(dataSaver ? "off" : "on")}
    />
  );
  const moreRow = (
    <NavRow
      icon={<SlidersIcon />}
      tint="text-ink/70"
      title="More settings"
      hint={inAdultMode ? "Language, sound, Data Saver, account" : "Voice, reading, animations, install"}
      testId="settings-more-row"
      onClick={() => setView("more")}
    />
  );

  // Changing class (and school stage) is a deliberate step: it opens the
  // class switcher on Home. Elsewhere the app shows only the learner's stage.
  const myClassRow = (
    <NavRow
      icon={<UserIcon />}
      tint="text-adire"
      title="My class"
      hint="Change class, e.g. moving up to a new class"
      value={progress.schoolPicked ? classShort : "Not set"}
      testId="settings-my-class-row"
      href="/?class=change"
      onClick={() =>
        closeAnd(() => {
          // Already on Home: the page stays mounted, so ask it to open the switcher.
          if (window.location.pathname === "/") window.dispatchEvent(new Event(OPEN_CLASS_SWITCHER_EVENT));
        })
      }
    />
  );

  /* ---------- views ---------- */
  const learnerMain = (
    <div className="px-3.5 divide-y-2 divide-line">
      {myClassRow}
      {languageRow}
      {soundRow}
      {dataSaverRow}
      {moreRow}
    </div>
  );

  const adultMain = (
    <>
      {bothRoles && (
        <div className="px-3.5 pt-3">
          <div className="grid grid-cols-2 gap-1 rounded-2xl border-2 border-line bg-surface-soft p-1" role="group" aria-label="Workspace">
            {(["parent", "teacher"] as const).map((r) => {
              const active = rolePrefs.role === r;
              return (
                <Link
                  key={r}
                  href={adultRoleHref(r)}
                  data-testid={`settings-workspace-${r}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => closeAnd(() => setUserRole(r))}
                  className={`min-h-[40px] rounded-xl inline-flex items-center justify-center font-display font-extrabold text-xs ${
                    active ? "bg-danfo border-b-4 border-danfo-lip text-ink" : "text-ink/75 hover:bg-danfo/15"
                  }`}
                >
                  {r === "parent" ? "My family" : "My classes"}
                </Link>
              );
            })}
          </div>
        </div>
      )}
      <div className="px-3.5 pt-3">
        <button
          type="button"
          data-testid="settings-hand-to-child"
          onClick={() => closeAnd(openProfilePicker)}
          className="w-full rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk p-3 flex items-center gap-3 cursor-pointer text-left"
        >
          <span className="flex -space-x-3 shrink-0">
            {profilesStore.profiles.slice(0, 3).map((p) => (
              <ChildFace key={p.id} profileId={p.id} />
            ))}
          </span>
          <span className="flex-1 min-w-0">
            <span className="block font-display font-black text-sm">Give phone to a child</span>
            <span className="block text-[11px] font-bold text-chalk/85 leading-snug">
              {pinSet ? "Opens learner mode. PIN needed to come back." : "You'll choose a PIN first."}
            </span>
          </span>
          <ChevronIcon className="w-5 h-5 shrink-0" />
        </button>
      </div>
      <div className="px-3.5 divide-y-2 divide-line">
        <NavRow
          icon={<LockIcon />}
          tint="text-adire"
          title="Profile PIN"
          hint={pinSet ? "On · 4 digits" : "Not set. Children can open your profile."}
          value={pinSet ? "Change" : "Set"}
          testId="settings-pin-row"
          onClick={() => closeAnd(() => setPinOpen(true))}
        />
        <NavRow
          icon={<PlusIcon />}
          tint="text-leaf"
          title="Children on this phone"
          hint={`${profilesStore.profiles.length} of 6`}
          value="Manage"
          testId="settings-profiles-btn"
          onClick={() => closeAnd(() => setProfilesOpen(true))}
        />
        <NavRow
          icon={<UserIcon />}
          tint="text-adire"
          title="Your profile"
          hint={adultRolesLabel(rolePrefs) || "Name, picture, parent or teacher"}
          value="Edit"
          testId="settings-adult-profile-row"
          onClick={() => closeAnd(() => setAdultEditOpen(true))}
        />
        {moreRow}
      </div>
    </>
  );

  const moreView = (
    <>
      <SubHeader title="More settings" onBack={() => setView("main")} />
      {inAdultMode && (
        <div className="px-3.5 divide-y-2 divide-line border-b-2 border-line">
          {languageRow}
          {soundRow}
          {dataSaverRow}
        </div>
      )}
      <div className="px-3.5 pt-3 pb-1">
        <div className="flex items-center gap-2">
          <span className="font-display font-extrabold text-[11px] uppercase tracking-wide text-ink/55" id="settings-accent-label">
            Voice
          </span>
        </div>
        <div
          role="group"
          aria-labelledby="settings-accent-label"
          data-testid="voice-accent-group"
          className="mt-1.5 grid grid-cols-3 gap-1 rounded-2xl border-2 border-line bg-surface-soft p-1"
        >
          {VOICE_ACCENTS.map((acc) => {
            const active = voiceAccent === acc;
            return (
              <button
                key={acc}
                type="button"
                aria-pressed={active}
                data-testid={`voice-accent-${acc}`}
                onClick={() => {
                  setVoiceAccent(acc);
                  previewVoiceAccent(acc, uiLang);
                }}
                className={`min-h-[40px] rounded-xl font-display font-extrabold text-xs cursor-pointer ${
                  active ? "bg-adire text-chalk border-b-4 border-adire-lip" : "text-ink/75 hover:bg-danfo/15"
                }`}
              >
                {ACCENT_SHORT[acc] ?? acc}
              </button>
            );
          })}
        </div>
        <div className="text-[11px] font-bold text-ink/55 mt-1">Tap an accent to hear it.</div>
      </div>
      <div className="px-3.5 divide-y-2 divide-line">
        <NavRow
          icon={<ReadIcon />}
          tint="text-leaf"
          title="Read questions by itself"
          hint={autoReadHint}
          value={autoReadValue}
          testId="auto-read-toggle"
          label={`Auto-read questions mode: ${autoReadPref}`}
          onClick={() => {
            const next: AutoReadPreference =
              autoReadPref === "auto" ? "on" : autoReadPref === "on" ? "off" : "auto";
            setAutoReadPreference(next);
          }}
        />
        <ToggleRow
          icon={<WaveIcon />}
          tint="text-ink/70"
          title="Calm screen"
          hint="Fewer bouncing animations"
          on={calmScreen}
          testId="motion-toggle"
          label={`Calm screen (fewer animations): ${calmScreen ? "On" : "Off"}`}
          onToggle={() => setMotionPreference(calmScreen ? "on" : "reduced")}
        />
        <NavRow
          icon={<DownloadIcon />}
          tint="text-ankara"
          title="Save for offline"
          hint={packHint}
          value={packState === "saving" ? "" : packDate || packState === "done" ? "Update" : "Get"}
          testId="settings-offline-pack"
          onClick={() => {
            if (packState === "saving") return;
            setPackState("saving");
            void downloadOfflinePack(!dataSaver).then((r) => setPackState(r.ok ? "done" : "failed"));
          }}
        />
        {installState === "available" ? (
          <NavRow
            icon={<PlusIcon />}
            tint="text-adire"
            title={copy.installApp}
            hint="Add SabiMaths to your home screen"
            value="Install"
            testId="settings-install-btn"
            onClick={() => closeAnd(() => void promptInstall())}
          />
        ) : installState !== "installed" ? (
          <div>
            <NavRow
              icon={<PlusIcon />}
              tint="text-adire"
              title={copy.installApp}
              hint="Add SabiMaths to your home screen"
              value="How"
              testId="settings-install-help-btn"
              onClick={() => setShowInstallHelp((v) => !v)}
            />
            {showInstallHelp && (
              <p
                data-testid="settings-install-hint"
                className="mb-2 rounded-xl border border-adire-lip/40 bg-adire/10 p-2.5 text-[11px] font-bold text-ink leading-snug"
              >
                {getManualInstallHint(typeof navigator !== "undefined" ? navigator.userAgent : "")}
              </p>
            )}
          </div>
        ) : null}
        <NavRow
          icon={<CloudIcon />}
          tint="text-leaf"
          title={authSession ? "Account" : "Save progress to an account"}
          hint={authSession ? authSession.email : "Keep progress if this phone is lost"}
          value={authSession ? "Manage" : "Sign in"}
          testId="settings-account-btn"
          onClick={() => closeAnd(() => setAuthOpen(true))}
        />
        <NavRow
          icon={<SignOutIcon />}
          tint="text-laterite"
          title={authSession ? "Sign out of this phone" : "Reset this phone"}
          hint={authSession ? "Saves progress first" : "Deletes progress on this phone"}
          testId="settings-sign-out-row"
          onClick={() => closeAnd(() => setSignOutOpen(true))}
        />
        {authSession && (
          <NavRow
            icon={<TrashIcon />}
            tint="text-laterite"
            title="Delete account"
            hint="Asks for an email code, then waits 30 days"
            testId="settings-delete-account-row"
            onClick={() => closeAnd(() => setDeleteOpen(true))}
          />
        )}
        {!inAdultMode && (
          <NavRow
            icon={<UserIcon />}
            tint="text-adire"
            title="My picture"
            hint="Change your avatar"
            testId="settings-avatar-studio-link"
            href="/pupil"
            onClick={() => setOpen(false)}
          />
        )}
      </div>
    </>
  );

  const languageView = (
    <>
      <SubHeader title="Language" onBack={() => setView(inAdultMode ? "more" : "main")} />
      <div className="px-3.5 py-1 divide-y-2 divide-line" role="radiogroup" aria-label="Language" data-testid="language-toggle">
        {UI_LANGUAGES.map((code) => {
          const active = uiLang === code;
          return (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={active}
              data-testid={`language-toggle-${code}`}
              onClick={() => setUiLanguage(code)}
              className={rowClass}
            >
              <RowText
                title={UI_LANGUAGE_LABELS[code]}
                hint={isBetaUiLanguage(code) ? "Beta" : undefined}
              />
              <span
                className={`w-6 h-6 rounded-full border-2 shrink-0 inline-flex items-center justify-center ${
                  active ? "border-adire-lip bg-adire" : "border-line-strong"
                }`}
              >
                {active && <span className="w-2 h-2 rounded-full bg-chalk" />}
              </span>
            </button>
          );
        })}
      </div>
      {isBetaUiLanguage(uiLang) && (
        <p className="px-3.5 pb-2 text-[11px] font-bold text-ink/70" data-testid="language-beta-note">
          {BETA_LANGUAGE_NOTE}
        </p>
      )}
    </>
  );

  const footer = (
    <div className="px-3.5 py-2.5 border-t-2 border-line bg-surface-soft flex items-center justify-between gap-2">
      <span
        data-testid="network-status-pill"
        className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${isOnline ? "text-leaf" : "text-ankara"}`}
      >
        <CloudIcon className="w-4 h-4" />
        {isOnline ? (authSession ? "Synced · works offline" : "Saved on this phone") : "No internet · still works"}
      </span>
      <button
        type="button"
        data-testid="settings-feedback-btn"
        onClick={() => closeAnd(() => setFeedbackOpen(true))}
        className="min-h-[32px] inline-flex items-center gap-1 text-[11px] font-extrabold text-ink/60 hover:text-ink cursor-pointer"
      >
        <ChatIcon className="w-3.5 h-3.5" /> Send feedback
      </button>
    </div>
  );

  return (
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <motion.button
        ref={triggerRef}
        type="button"
        aria-label="Settings"
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="settings-menu-trigger"
        onClick={(e) => {
          if (!open) {
            setShowInstallHelp(false);
            setView("main");
            setPlacement(computePlacement(e.currentTarget.getBoundingClientRect()));
          }
          setOpen((prev) => !prev);
        }}
        whileTap={motionEnabled ? { y: 2 } : undefined}
        transition={SPRINGS.snap}
        className={`w-11 h-11 rounded-full border-2 border-b-4 inline-flex items-center justify-center cursor-pointer touch-manipulation shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${triggerToneClass}`}
      >
        <GearIcon className="w-5 h-5" />
      </motion.button>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popoverRef}
                role="dialog"
                aria-label="Settings"
                data-testid="settings-menu-popover"
                data-placement={activePlacement.side}
                data-view={view}
                initial={
                  motionEnabled
                    ? { opacity: 0, y: activePlacement.side === "below" ? -6 : 6, scale: 0.97 }
                    : false
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={motionEnabled ? { opacity: 0, scale: 0.98 } : undefined}
                transition={SPRINGS.panel}
                style={{
                  left: activePlacement.left,
                  width: activePlacement.width,
                  maxHeight: activePlacement.maxHeight,
                  ...(activePlacement.side === "below"
                    ? { top: activePlacement.top }
                    : { bottom: activePlacement.bottom }),
                }}
                className="fixed z-50 overflow-y-auto rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink shadow-xl flex flex-col"
              >
                {view === "main" && header}
                {view === "main" && (inAdultMode ? adultMain : learnerMain)}
                {view === "more" && moreView}
                {view === "language" && languageView}
                {footer}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {profilesOpen && <ProfileSwitcherModal open={profilesOpen} onClose={() => setProfilesOpen(false)} />}
      {renameOpen && (
        <RenameLearnerModal own profileId={profilesStore.activeProfileId} onClose={() => setRenameOpen(false)} />
      )}
      {feedbackOpen && <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />}
      {authOpen && <AccountAuthModal open={authOpen} onClose={() => setAuthOpen(false)} />}
      {signOutOpen && <SignOutModal onClose={() => setSignOutOpen(false)} />}
      {deleteOpen && <DeleteAccountModal onClose={() => setDeleteOpen(false)} />}
      {pinOpen && (
        <SetPinModal
          title={pinSet ? "Choose a new PIN" : undefined}
          onClose={() => setPinOpen(false)}
          onDone={() => setPinOpen(false)}
        />
      )}
      {adultEditOpen && (
        <AdultEditFlow onClose={() => setAdultEditOpen(false)} />
      )}
    </div>
  );
}

/** Edit name/picture/roles. Rendered only after a tap, so the router is mounted. */
function AdultEditFlow({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const rolePrefs = useRolePrefs();
  return (
    <AdultSetupModal
      onClose={onClose}
      onDone={({ roles }) => {
        onClose();
        if (rolePrefs.role !== "learner" && !roles.includes(rolePrefs.role)) {
          const next = roles[0] ?? "parent";
          setUserRole(next);
          router.push(adultRoleHref(next));
        }
      }}
    />
  );
}

function ChildFace({ profileId }: { profileId: string }) {
  const store = useProfilesStore();
  const profile = store.profiles.find((p) => p.id === profileId);
  if (!profile) return null;
  const person = buildPersonSpec(profile.pupil, CLASS_BAND_META[profile.progress.classBand].avatarSize);
  return <AvatarBadge person={person} size={38} ring="chalk" bg="chalk" mood="happy" still />;
}
