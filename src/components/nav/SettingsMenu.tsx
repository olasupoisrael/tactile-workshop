// src/components/nav/SettingsMenu.tsx
// Compact round gear button + spring popover for UI language and motion preferences.
"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import Link from "next/link";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { AnimatePresence, motion } from "motion/react";
import { ProfileSwitcherModal } from "@/components/profiles/ProfileSwitcherModal";
import { SPRINGS } from "@/config/motion";
import { promptInstall, useInstallState } from "@/lib/install-prompt";
import {
  UI_LANGUAGES,
  UI_LANGUAGE_LABELS,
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
import {
  REGION_PACKS,
  REGION_PACK_IDS,
  setRegionPackId,
  useRegionPackId,
} from "@/lib/region-packs";
import {
  setAudioPreference,
  setAutoReadPreference,
  useAudioEnabled,
  useAutoReadPreference,
  type AutoReadPreference,
} from "@/lib/speech-prefs";
import { UI_COPY } from "@/lib/ui-copy";

export type SettingsMenuProps = {
  tone: "light" | "dark";
  className?: string;
};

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
  const [profilesOpen, setProfilesOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionPref = useMotionPreference();
  const motionEnabled = useMotionEnabled();
  const animationsOn = motionPref === "on";
  const audioOn = useAudioEnabled();
  const autoReadPref = useAutoReadPreference();
  const isOnline = useOnlineStatus();
  const installState = useInstallState();
  const regionId = useRegionPackId();
  const profilesStore = useProfilesStore();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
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

  const triggerToneClass =
    tone === "dark"
      ? open
        ? "border-ink bg-danfo text-ink focus-visible:outline-chalk"
        : "border-chalk/45 bg-ink/45 text-chalk hover:bg-danfo hover:text-ink hover:border-ink focus-visible:outline-chalk"
      : open
        ? "border-ink bg-danfo text-ink focus-visible:outline-adire"
        : "border-ink bg-chalk text-ink hover:bg-danfo focus-visible:outline-adire";

  return (
    <div ref={rootRef} className={`relative inline-flex ${className}`}>
      <motion.button
        type="button"
        aria-label="Settings"
        aria-expanded={open}
        aria-haspopup="dialog"
        data-testid="settings-menu-trigger"
        onClick={() => setOpen((prev) => !prev)}
        whileTap={motionEnabled ? { y: 2 } : undefined}
        transition={SPRINGS.snap}
        className={`w-11 h-11 rounded-full border-2 border-b-4 inline-flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${triggerToneClass}`}
      >
        <GearIcon className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Settings"
            data-testid="settings-menu-popover"
            initial={motionEnabled ? { opacity: 0, y: -6, scale: 0.97 } : false}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={motionEnabled ? { opacity: 0, y: -4, scale: 0.98 } : undefined}
            transition={SPRINGS.panel}
            className="absolute right-0 top-full mt-2 z-50 w-72 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border-2 border-ink border-b-4 bg-chalk text-ink p-3 flex flex-col gap-2.5"
          >
            {/* Language Picker */}
            <div className="flex flex-col gap-2">
              <span
                id="settings-lang-label"
                className="font-mono text-xs font-bold uppercase text-ink/75"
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
                      className={`min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-3 py-2 font-mono text-xs font-bold text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                        active
                          ? "bg-adire text-chalk"
                          : "bg-chalk text-ink hover:bg-danfo/35"
                      }`}
                    >
                      {UI_LANGUAGE_LABELS[code]}
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>

            {/* Sound & Speech Toggle */}
            <div className="border-t-2 border-ink/15 pt-3 flex items-center justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  {copy.soundLabel}
                </span>
                <span className="text-xs text-ink/70 truncate">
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
                className={`min-h-[44px] min-w-[76px] rounded-xl border-2 border-ink border-b-4 px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                  audioOn
                    ? "bg-leaf text-chalk hover:bg-ink hover:text-danfo"
                    : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                {audioOn ? "On" : "Off"}
              </motion.button>
            </div>

            {/* Auto-Read Questions Toggle (Early Readers & Accessibility) */}
            <div className="border-t-2 border-ink/15 pt-2.5 flex items-center justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  Read Questions
                </span>
                <span className="text-xs text-ink/70 truncate">
                  {autoReadPref === "auto"
                    ? "Auto on P1–3 (when sound on)"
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
                className={`min-h-[44px] min-w-[82px] rounded-xl border-2 border-ink border-b-4 px-2.5 py-2 font-mono text-[11px] font-bold uppercase cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                  autoReadPref === "on"
                    ? "bg-leaf text-chalk"
                    : autoReadPref === "auto"
                      ? "bg-danfo text-ink"
                      : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                {autoReadPref === "auto" ? "P1–3" : autoReadPref === "on" ? "All" : "Off"}
              </motion.button>
            </div>

            {/* Motion On/Off Toggle */}
            <div className="border-t-2 border-ink/15 pt-3 flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold uppercase text-ink">
                  Motion
                </span>
                <span className="text-xs text-ink/70">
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
                className={`min-h-[44px] min-w-[76px] rounded-xl border-2 border-ink border-b-4 px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                  animationsOn
                    ? "bg-leaf text-chalk hover:bg-ink hover:text-danfo"
                    : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                {animationsOn ? "On" : "Off"}
              </motion.button>
            </div>

            {/* Curriculum Region Pack */}
            <div className="border-t-2 border-ink/15 pt-2.5 flex flex-col gap-1.5">
              <span className="font-mono text-[11px] font-bold uppercase text-ink/75">
                Region &amp; Syllabus
              </span>
              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Curriculum region">
                {REGION_PACK_IDS.map((rid) => {
                  const pack = REGION_PACKS[rid];
                  const active = regionId === rid;
                  return (
                    <button
                      key={rid}
                      type="button"
                      aria-pressed={active}
                      data-testid={`region-toggle-${rid}`}
                      onClick={() => setRegionPackId(rid)}
                      className={`min-h-[38px] rounded-xl border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                        active ? "bg-adire text-chalk" : "bg-chalk text-ink hover:bg-danfo/35"
                      }`}
                    >
                      {pack.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Learners, Progress, Teacher Drill & Level Check */}
            <div className="border-t-2 border-ink/15 pt-2.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="settings-profiles-btn"
                onClick={() => {
                  setOpen(false);
                  setProfilesOpen(true);
                }}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase cursor-pointer hover:bg-danfo"
              >
                Learners ({profilesStore.profiles.length})
              </button>
              <Link
                href="/report"
                data-testid="settings-report-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-danfo text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-ink hover:text-danfo"
              >
                {copy.progressReport}
              </Link>
              <Link
                href="/drill"
                data-testid="settings-drill-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-danfo"
              >
                Teacher Drill
              </Link>
              <Link
                href="/classroom"
                data-testid="settings-classroom-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-danfo"
              >
                Classrooms
              </Link>
              <Link
                href="/diagnostic"
                data-testid="settings-diagnostic-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-danfo"
              >
                3-Min Check
              </Link>
              <Link
                href="/daily"
                data-testid="settings-daily-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-ankara text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-ink hover:text-danfo"
              >
                Daily Sabi
              </Link>
              <Link
                href="/worksheet"
                data-testid="settings-worksheet-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-danfo"
              >
                Worksheets
              </Link>
              <Link
                href="/guide"
                data-testid="settings-guide-link"
                onClick={() => setOpen(false)}
                className="min-h-[40px] rounded-xl border-2 border-ink bg-chalk text-ink px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase inline-flex items-center justify-center hover:bg-danfo"
              >
                How to Use
              </Link>
              {installState === "available" && (
                <button
                  type="button"
                  data-testid="settings-install-btn"
                  onClick={() => {
                    void promptInstall();
                    setOpen(false);
                  }}
                  className="col-span-2 min-h-[40px] rounded-xl border-2 border-ink bg-adire text-chalk px-3 py-1.5 font-mono text-[11px] font-bold uppercase cursor-pointer hover:bg-ink hover:text-danfo"
                >
                  {copy.installApp}
                </button>
              )}
            </div>

            {/* Device & Offline Availability Pill */}
            <div className="border-t-2 border-ink/15 pt-2 flex items-center justify-between gap-2">
              <span
                className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  isOnline ? "bg-danfo/35 text-ink" : "bg-ink text-danfo"
                }`}
                data-testid="network-status-pill"
              >
                {isOnline ? copy.offlineReady : copy.offlineNow}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase text-ink/65">
                Device saved
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProfileSwitcherModal open={profilesOpen} onClose={() => setProfilesOpen(false)} />
    </div>
  );
}
