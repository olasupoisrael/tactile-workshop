// src/components/nav/SettingsMenu.tsx
// Compact round gear button + spring popover for UI language and motion preferences.
"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type JSX } from "react";
import { createPortal } from "react-dom";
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

type PopoverPlacement = {
  side: "below" | "above";
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
};

const POPOVER_WIDTH = 292;
const VIEWPORT_GAP = 12;
const PREFERRED_MIN_HEIGHT = 360;

const DEFAULT_PLACEMENT: PopoverPlacement = {
  side: "below",
  left: VIEWPORT_GAP,
  width: POPOVER_WIDTH,
  top: 64,
  maxHeight: 480,
};

const subscribeNoop = () => () => { };
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function computePlacement(rect: DOMRect): PopoverPlacement {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(POPOVER_WIDTH, vw - VIEWPORT_GAP * 2);
  // Right-align to the trigger when space permits; clamp inside viewport so bottom-left
  // sidebar triggers align cleanly to the left margin instead of clipping off-screen.
  const left = Math.max(
    VIEWPORT_GAP,
    Math.min(rect.right - width, vw - width - VIEWPORT_GAP),
  );

  const spaceBelow = vh - rect.bottom - VIEWPORT_GAP - 8;
  const spaceAbove = rect.top - VIEWPORT_GAP - 8;
  if (spaceBelow >= PREFERRED_MIN_HEIGHT || spaceBelow >= spaceAbove) {
    return { side: "below", left, width, top: rect.bottom + 8, maxHeight: Math.max(180, spaceBelow) };
  }
  return { side: "above", left, width, bottom: vh - rect.top + 8, maxHeight: Math.max(180, spaceAbove) };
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
  const [profilesOpen, setProfilesOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [placement, setPlacement] = useState<PopoverPlacement | null>(null);
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);

  // The gear lives in very different spots (bottom of the desktop rail, top bars,
  // lesson header). Render the popover in a body portal with fixed coordinates so
  // it always opens fully on-screen: flips upward when there is no room below and
  // clamps horizontally inside the viewport.
  useEffect(() => {
    if (!open) return;
    const place = () => {
      const el = triggerRef.current ?? rootRef.current;
      if (!el) return;
      setPlacement(computePlacement(el.getBoundingClientRect()));
    };
    const raf = window.requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.cancelAnimationFrame(raf);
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
  const isOnline = useOnlineStatus();
  const installState = useInstallState();
  const profilesStore = useProfilesStore();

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
            setPlacement(computePlacement(e.currentTarget.getBoundingClientRect()));
          }
          setOpen((prev) => !prev);
        }}
        whileTap={motionEnabled ? { y: 2 } : undefined}
        transition={SPRINGS.snap}
        className={`w-11 h-11 rounded-full border-2 border-b-4 inline-flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${triggerToneClass}`}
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
                <div className="flex flex-col gap-2">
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
                          className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-2 font-display font-extrabold text-xs text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${active
                            ? "border-adire-lip bg-adire text-chalk"
                            : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                            }`}
                        >
                          {UI_LANGUAGE_LABELS[code]}
                        </ToggleGroup.Item>
                      );
                    })}
                  </ToggleGroup.Root>
                </div>

                {/* Sound & Speech Toggle */}
                <div className="border-t border-line pt-3 flex items-center justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-display font-extrabold text-xs text-ink">
                      {copy.soundLabel}
                    </span>
                    <span className="text-xs text-ink/65 truncate">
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
                    className={`min-h-[44px] min-w-[76px] rounded-xl border-2 border-b-4 px-3.5 py-2 font-display font-extrabold text-xs cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${audioOn
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                  >
                    {audioOn ? "On" : "Off"}
                  </motion.button>
                </div>

                {/* Auto-Read Questions Toggle (Early Readers & Accessibility) */}
                <div className="border-t border-line pt-2.5 flex items-center justify-between gap-3">
                  <div className="flex flex-col min-w-0">
                    <span className="font-display font-extrabold text-xs text-ink">
                      Read Questions
                    </span>
                    <span className="text-xs text-ink/65 truncate">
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
                    className={`min-h-[44px] min-w-[82px] rounded-xl border-2 border-b-4 px-2.5 py-2 font-display font-extrabold text-xs cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${autoReadPref === "on"
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : autoReadPref === "auto"
                        ? "border-danfo-lip bg-danfo text-ink"
                        : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                  >
                    {autoReadPref === "auto" ? "P1–3" : autoReadPref === "on" ? "All" : "Off"}
                  </motion.button>
                </div>

                {/* Motion On/Off Toggle */}
                <div className="border-t border-line pt-3 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-display font-extrabold text-xs text-ink">
                      Motion
                    </span>
                    <span className="text-xs text-ink/65">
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
                    className={`min-h-[44px] min-w-[76px] rounded-xl border-2 border-b-4 px-3.5 py-2 font-display font-extrabold text-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${animationsOn
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                  >
                    {animationsOn ? "On" : "Off"}
                  </motion.button>
                </div>

                {/* Learners, Progress, Teacher Drill & Level Check */}
                <div className="border-t border-line pt-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    data-testid="settings-profiles-btn"
                    onClick={() => {
                      setOpen(false);
                      setProfilesOpen(true);
                    }}
                    className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-danfo/25"
                  >
                    Learners ({profilesStore.profiles.length})
                  </button>
                  <Link
                    href="/report"
                    prefetch={false}
                    data-testid="settings-report-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-danfo-lip bg-danfo text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-ankara"
                  >
                    {copy.progressReport}
                  </Link>
                  <Link
                    href="/drill"
                    prefetch={false}
                    data-testid="settings-drill-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-danfo/25"
                  >
                    Teacher Drill
                  </Link>
                  <Link
                    href="/classroom"
                    prefetch={false}
                    data-testid="settings-classroom-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-danfo/25"
                  >
                    Classrooms
                  </Link>
                  <Link
                    href="/diagnostic"
                    prefetch={false}
                    data-testid="settings-diagnostic-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-danfo/25"
                  >
                    3-Min Check
                  </Link>
                  <Link
                    href="/daily"
                    prefetch={false}
                    data-testid="settings-daily-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-ankara-lip bg-ankara text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-danfo"
                  >
                    Daily Sabi
                  </Link>
                  <Link
                    href="/worksheet"
                    prefetch={false}
                    data-testid="settings-worksheet-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-danfo/25"
                  >
                    Worksheets
                  </Link>
                  <Link
                    href="/guide"
                    prefetch={false}
                    data-testid="settings-guide-link"
                    onClick={() => setOpen(false)}
                    className="min-h-[40px] rounded-xl border border-line-strong bg-surface-soft text-ink px-2.5 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center hover:bg-danfo/25"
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
                      className="col-span-2 min-h-[40px] rounded-xl border border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ink hover:text-danfo"
                    >
                      {copy.installApp}
                    </button>
                  )}
                </div>

                {/* Device & Offline Availability Pill */}
                <div className="border-t border-line pt-2 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${isOnline ? "border-leaf-lip bg-leaf/15 text-ink" : "border-danfo-lip bg-danfo/30 text-ink"
                      }`}
                    data-testid="network-status-pill"
                  >
                    {isOnline ? copy.offlineReady : copy.offlineNow}
                  </span>
                  <span className="text-[11px] font-bold text-ink/55">
                    Saved locally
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
    </div>
  );
}
