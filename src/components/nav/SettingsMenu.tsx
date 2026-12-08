// src/components/nav/SettingsMenu.tsx
// Focused round gear button + body-portal popover for language, voice accent,
// sound, auto-read, motion, learner profile switching, role workspace switching,
// and the anonymous feedback form.
"use client";

import { DataSaverSettings } from "./DataSaverSettings";

import { useEffect, useRef, useState, useSyncExternalStore, type JSX } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import dynamic from "next/dynamic";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { AnimatePresence, motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import { getManualInstallHint, promptInstall, useInstallState } from "@/lib/install-prompt";
import {
  UI_LANGUAGES,
  uiLanguageOptionLabel,
  isBetaUiLanguage,
  BETA_LANGUAGE_NOTE,
  setUiLanguage,
  useUiLanguage,
  type UiLanguage,
} from "@/lib/language-prefs";
import {
  setMotionPreference,
  useMotionEnabled,
  useMotionPreference,
} from "@/lib/motion-prefs";
import { useOnlineStatus } from "@/lib/online-status";
import { useProfilesStore } from "@/lib/profiles-storage";
import { hasParentPin, setUserRole, useRolePrefs, type UserRole } from "@/lib/role-prefs";
import { useAuthSession } from "@/lib/supabase-auth";
import {
  VOICE_ACCENTS,
  VOICE_ACCENT_LABELS,
  previewVoiceAccent,
  setAudioPreference,
  setAutoReadPreference,
  setVoiceAccent,
  useAudioEnabled,
  useAutoReadPreference,
  useVoiceAccent,
  type AutoReadPreference,
  type VoiceAccent,
} from "@/lib/speech-prefs";
import { UI_COPY } from "@/lib/ui-copy";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);
const AdultGateModal = dynamic(
  () => import("@/components/nav/AdultGateModal").then((m) => m.AdultGateModal),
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

const POPOVER_WIDTH = 300;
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

export function SettingsMenu({
  tone,
  className = "",
}: SettingsMenuProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [placement, setPlacement] = useState<PopoverPlacement | null>(null);
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);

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

  const activePlacement = placement ?? DEFAULT_PLACEMENT;

  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionPref = useMotionPreference();
  const motionEnabled = useMotionEnabled();
  const animationsOn = motionPref === "on";
  const audioOn = useAudioEnabled();
  const autoReadPref = useAutoReadPreference();
  const voiceAccent = useVoiceAccent();
  const isOnline = useOnlineStatus();
  const installState = useInstallState();
  const profilesStore = useProfilesStore();
  const rolePrefs = useRolePrefs();
  const authSession = useAuthSession();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const insideTrigger = rootRef.current?.contains(target) ?? false;
      const insidePopover = popoverRef.current?.contains(target) ?? false;
      if (!insideTrigger && !insidePopover) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const pinLockActive =
    rolePrefs.role === "learner" && hasParentPin(rolePrefs);

  const triggerToneClass =
    tone === "dark"
      ? open
        ? "border-danfo-lip bg-danfo text-ink focus-visible:outline-chalk"
        : "border-chalk/35 bg-ink/35 text-chalk hover:bg-danfo hover:text-ink hover:border-danfo-lip focus-visible:outline-chalk"
      : open
        ? "border-danfo-lip bg-danfo text-ink focus-visible:outline-adire"
        : "border-line border-b-line-strong bg-surface text-ink hover:bg-surface-soft focus-visible:outline-adire";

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
                className="fixed z-50 overflow-y-auto rounded-2xl border-2 border-line-strong bg-surface text-ink p-3.5 flex flex-col gap-2.5 shadow-xl"
              >
                {/* Language Picker */}
                <div className="flex flex-col gap-1.5">
                  <span
                    id="settings-lang-label"
                    className="font-display font-extrabold text-xs text-ink/75"
                  >
                    Language
                  </span>
                  <ToggleGroup.Root
                    type="single"
                    aria-labelledby="settings-lang-label"
                    data-testid="language-toggle"
                    value={uiLang}
                    onValueChange={(val) => {
                      if ((UI_LANGUAGES as readonly string[]).includes(val)) {
                        setUiLanguage(val as UiLanguage);
                      }
                    }}
                    className="grid grid-cols-2 gap-1.5"
                  >
                    {UI_LANGUAGES.map((code) => {
                      const active = uiLang === code;
                      return (
                        <ToggleGroup.Item
                          key={code}
                          value={code}
                          data-testid={`language-toggle-${code}`}
                          className={`min-h-[42px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                            active
                              ? "border-adire-lip bg-adire text-chalk"
                              : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                          }`}
                        >
                          {uiLanguageOptionLabel(code)}
                        </ToggleGroup.Item>
                      );
                    })}
                  </ToggleGroup.Root>
                  {isBetaUiLanguage(uiLang) && (
                    <p className="text-[11px] text-ink/70" data-testid="language-beta-note">
                      {BETA_LANGUAGE_NOTE}
                    </p>
                  )}
                </div>

                {/* Voice Accent Picker ($0 Native Neural Ranking) */}
                <div className="border-t border-line pt-2.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      id="settings-accent-label"
                      className="font-display font-extrabold text-xs text-ink"
                    >
                      Voice Accent
                    </span>
                    <button
                      type="button"
                      data-testid="voice-accent-preview"
                      onClick={() => previewVoiceAccent(voiceAccent, uiLang)}
                      className="min-h-[30px] rounded-lg border border-danfo-lip bg-danfo/25 text-ink px-2.5 py-0.5 font-display font-extrabold text-[11px] cursor-pointer hover:bg-danfo"
                    >
                      Test Voice
                    </button>
                  </div>
                  <div
                    role="group"
                    aria-labelledby="settings-accent-label"
                    data-testid="voice-accent-group"
                    className="grid grid-cols-3 gap-1"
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
                            setVoiceAccent(acc as VoiceAccent);
                            previewVoiceAccent(acc as VoiceAccent, uiLang);
                          }}
                          className={`min-h-[40px] rounded-xl border-2 px-1.5 py-1 font-display font-extrabold text-[11px] cursor-pointer ${
                            active
                              ? "border-adire-lip bg-adire text-chalk"
                              : "border-line bg-surface-soft text-ink hover:bg-danfo/20"
                          }`}
                        >
                          {VOICE_ACCENT_LABELS[acc]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sound & Auto-Read */}
                <div className="border-t border-line pt-2.5 flex items-center justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-display font-extrabold text-xs text-ink">
                      {copy.soundLabel}
                    </span>
                    <span className="text-[11px] text-ink/65 truncate">
                      {audioOn ? copy.soundOn : copy.soundOff}
                    </span>
                  </div>
                  <motion.button
                    type="button"
                    aria-pressed={audioOn}
                    aria-label={`Sound and speech: ${audioOn ? "On" : "Off"}`}
                    data-testid="audio-toggle"
                    onClick={() => setAudioPreference(audioOn ? "off" : "on")}
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className={`min-h-[42px] min-w-[74px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer shrink-0 ${
                      audioOn
                        ? "border-leaf-lip bg-leaf text-chalk"
                        : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                    }`}
                  >
                    {audioOn ? "On" : "Off"}
                  </motion.button>
                </div>

                <div className="border-t border-line pt-2 flex items-center justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-display font-extrabold text-xs text-ink">
                      Read Questions
                    </span>
                    <span className="text-[11px] text-ink/65 truncate">
                      {autoReadPref === "auto"
                        ? "Auto on P1–3"
                        : autoReadPref === "on"
                          ? "Auto on all classes"
                          : "Manual Listen button"}
                    </span>
                  </div>
                  <motion.button
                    type="button"
                    aria-label={`Auto-read questions mode: ${autoReadPref}`}
                    data-testid="auto-read-toggle"
                    onClick={() => {
                      const next: AutoReadPreference =
                        autoReadPref === "auto"
                          ? "on"
                          : autoReadPref === "on"
                            ? "off"
                            : "auto";
                      setAutoReadPreference(next);
                    }}
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className={`min-h-[42px] min-w-[78px] rounded-xl border-2 border-b-4 px-2.5 py-1.5 font-display font-extrabold text-xs cursor-pointer shrink-0 ${
                      autoReadPref === "on"
                        ? "border-leaf-lip bg-leaf text-chalk"
                        : autoReadPref === "auto"
                          ? "border-danfo-lip bg-danfo text-ink"
                          : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                    }`}
                  >
                    {autoReadPref === "auto" ? "P1–3" : autoReadPref === "on" ? "All" : "Off"}
                  </motion.button>
                </div>

                {/* Motion Toggle */}
                <div className="border-t border-line pt-2 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-display font-extrabold text-xs text-ink">
                      Motion
                    </span>
                    <span className="text-[11px] text-ink/65">
                      {animationsOn ? "Springs active" : "Reduced motion"}
                    </span>
                  </div>
                  <motion.button
                    type="button"
                    aria-pressed={animationsOn}
                    aria-label={`Motion animations: ${animationsOn ? "On" : "Off"}`}
                    data-testid="motion-toggle"
                    onClick={() =>
                      setMotionPreference(animationsOn ? "reduced" : "on")
                    }
                    whileTap={motionEnabled ? { y: 2 } : undefined}
                    transition={SPRINGS.snap}
                    className={`min-h-[42px] min-w-[74px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                      animationsOn
                        ? "border-leaf-lip bg-leaf text-chalk"
                        : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                    }`}
                  >
                    {animationsOn ? "On" : "Off"}
                  </motion.button>
                </div>

                <DataSaverSettings />

                {/* Switch Learner + Cloud Account + Instant SPA Role Workspace Links */}
                <div className="border-t border-line pt-2.5 flex flex-col gap-2">
                  <button
                    type="button"
                    data-testid="settings-account-btn"
                    onClick={() => {
                      setOpen(false);
                      setAuthOpen(true);
                    }}
                    className={`min-h-[42px] rounded-xl border-2 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer touch-manipulation truncate ${
                      authSession
                        ? "border-leaf-lip bg-leaf/15 text-ink hover:bg-leaf hover:text-chalk"
                        : "border-adire-lip bg-adire text-chalk hover:bg-ink"
                    }`}
                  >
                    {authSession
                      ? `Synced · ${authSession.email || "Cloud Account"}`
                      : "Save Progress to Account"}
                  </button>

                  {rolePrefs.role !== "teacher" && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        data-testid="settings-profiles-btn"
                        onClick={() => {
                          setOpen(false);
                          setProfilesOpen(true);
                        }}
                        className="min-h-[42px] rounded-xl border-2 border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs cursor-pointer touch-manipulation hover:bg-danfo/25"
                      >
                        Learners ({profilesStore.profiles.length})
                      </button>
                      <Link
                        href="/pupil"
                        data-testid="settings-avatar-studio-link"
                        onClick={() => setOpen(false)}
                        className="min-h-[42px] rounded-xl border-2 border-danfo-lip bg-danfo/25 text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center touch-manipulation hover:bg-danfo"
                      >
                        Avatar Studio
                      </Link>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-1" role="group" aria-label="Workspace mode">
                    {(
                      [
                        { id: "learner" as const, label: "Student", href: "/" },
                        { id: "parent" as const, label: "Parent", href: "/parent" },
                        { id: "teacher" as const, label: "Teacher", href: "/classroom" },
                      ] as const
                    ).map((item) => {
                      const active = rolePrefs.role === item.id;
                      const itemClass = `min-h-[40px] rounded-xl border px-2 py-1 font-display font-extrabold text-[11px] inline-flex items-center justify-center cursor-pointer touch-manipulation ${
                        active
                          ? "border-danfo-lip bg-danfo text-ink"
                          : "border-line bg-surface-soft text-ink/80 hover:text-ink"
                      }`;

                      if (pinLockActive && item.id !== "learner") {
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            data-testid={`settings-role-${item.id}`}
                            onClick={() => {
                              setOpen(false);
                              setPendingRole(item.id);
                            }}
                            className={itemClass}
                          >
                            {item.label}
                          </button>
                        );
                      }

                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          data-testid={`settings-role-${item.id}`}
                          onClick={() => {
                            setUserRole(item.id);
                            setOpen(false);
                          }}
                          className={itemClass}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>

                  {installState === "available" ? (
                    <button
                      type="button"
                      data-testid="settings-install-btn"
                      onClick={() => {
                        void promptInstall();
                        setOpen(false);
                      }}
                      className="min-h-[40px] rounded-xl border border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer touch-manipulation hover:bg-ink hover:text-danfo"
                    >
                      {copy.installApp}
                    </button>
                  ) : installState === "installed" ? (
                    <span
                      data-testid="settings-installed-badge"
                      className="rounded-xl border border-leaf-lip bg-leaf/15 text-ink px-3 py-1.5 text-center font-display font-extrabold text-xs"
                    >
                      App installed on this device
                    </span>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        aria-expanded={showInstallHelp}
                        data-testid="settings-install-help-btn"
                        onClick={() => setShowInstallHelp((prev) => !prev)}
                        className="min-h-[40px] rounded-xl border border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer touch-manipulation hover:bg-ink hover:text-danfo"
                      >
                        {copy.installApp}
                      </button>
                      {showInstallHelp && (
                        <p
                          data-testid="settings-install-hint"
                          className="rounded-xl border border-adire-lip/40 bg-adire/10 p-2.5 text-[11px] font-bold text-ink leading-snug"
                        >
                          {getManualInstallHint(
                            typeof navigator !== "undefined" ? navigator.userAgent : "",
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Anonymous feedback */}
                <div className="border-t border-line pt-2.5">
                  <button
                    type="button"
                    data-testid="settings-feedback-btn"
                    onClick={() => {
                      setOpen(false);
                      setFeedbackOpen(true);
                    }}
                    className="w-full min-h-[42px] rounded-xl border-2 border-leaf-lip bg-leaf/15 text-ink px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer touch-manipulation hover:bg-leaf hover:text-chalk"
                  >
                    Send Feedback (anonymous)
                  </button>
                </div>

                {/* Offline Availability Status */}
                <div className="border-t border-line pt-2 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      isOnline
                        ? "border-leaf-lip bg-leaf/15 text-ink"
                        : "border-danfo-lip bg-danfo/30 text-ink"
                    }`}
                    data-testid="network-status-pill"
                  >
                    {isOnline ? copy.offlineReady : copy.offlineNow}
                  </span>
                  <span className="text-[11px] font-bold text-ink/55">
                    {authSession ? "Cloud auto-sync" : "Saved locally"}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}

      {profilesOpen && (
        <ProfileSwitcherModal open={profilesOpen} onClose={() => setProfilesOpen(false)} />
      )}

      {feedbackOpen && (
        <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
      )}

      {authOpen && (
        <AccountAuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      )}

      {pendingRole && (
        <AdultGateModal
          open={Boolean(pendingRole)}
          expectedPinHash={rolePrefs.parentPinHash}
          destinationLabel={pendingRole === "parent" ? "Parent Hub" : "Teacher Studio"}
          destinationHref={pendingRole === "parent" ? "/parent" : "/classroom"}
          onClose={() => setPendingRole(null)}
          onUnlock={() => {
            const target = pendingRole;
            setPendingRole(null);
            setUserRole(target);
          }}
        />
      )}
    </div>
  );
}
