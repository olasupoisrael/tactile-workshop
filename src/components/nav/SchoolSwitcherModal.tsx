// src/components/nav/SchoolSwitcherModal.tsx
// Deliberate Primary vs Secondary school portal switcher modal so learners never
// slip across age tracks or syllabus tiers accidentally.
"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { SPRINGS } from "@/config/motion";
import { useLanguage, type Language } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  BAND_TO_EXACT_LEVELS,
  CLASS_BAND_META,
  EXACT_CLASS_LABELS,
  getSchoolPortalForBand,
  isPrimaryBand,
  isSecondaryBand,
  setExactClassLevel,
  useProgress,
  type ClassBand,
  type ExactClassLevel,
  type SchoolPortal,
  type SecondaryFocus,
} from "@/lib/progress-storage";

export type SchoolSwitcherModalProps = {
  open: boolean;
  currentBand: ClassBand;
  currentFocus: SecondaryFocus;
  onClose: () => void;
  onSelect: (portal: SchoolPortal, band: ClassBand, focus?: SecondaryFocus) => void;
};

type SwitcherCopy = {
  badge: string;
  title: string;
  subtitle: string;
  closeLabel: string;
  currentTag: string;
  primaryTitle: string;
  primaryAge: string;
  primaryDesc: string;
  primaryPick: string;
  primaryCta: string;
  secondaryTitle: string;
  secondaryAge: string;
  secondaryDesc: string;
  secondaryPick: string;
  focusLabel: string;
  focusAll: string;
  focusCore: string;
  focusFurther: string;
  secondaryCta: string;
};

const COPY: Record<Language, SwitcherCopy> = {
  en: {
    badge: "SCHOOL PORTALS",
    title: "Switch School Space",
    subtitle:
      "Primary and Secondary run in separate spaces so your lessons stay matched to your class.",
    closeLabel: "Close school switcher",
    currentTag: "ACTIVE",
    primaryTitle: "Primary School",
    primaryAge: "Ages 6-11 · Winding Trail",
    primaryDesc:
      "Step-by-step guided stops with Uncle Seyi, Mama Ngozi, Coach Musa and team.",
    primaryPick: "Choose Primary Class",
    primaryCta: "Enter Primary",
    secondaryTitle: "Secondary Studio",
    secondaryAge: "Ages 12-17 · STEM & Further",
    secondaryDesc:
      "BECE, WAEC Core & Further Maths: vectors, calculus, matrices, trigonometry and logic.",
    secondaryPick: "Choose Secondary Tier",
    focusLabel: "SSS Syllabus Track",
    focusAll: "All Mix",
    focusCore: "Core Maths",
    focusFurther: "Further Maths",
    secondaryCta: "Enter Studio",
  },
  pcm: {
    badge: "SCHOOL PORTALS",
    title: "Change School Space",
    subtitle:
      "Primary and Secondary dey separate so your work go always fit your class level.",
    closeLabel: "Close modal",
    currentTag: "ACTIVE",
    primaryTitle: "Primary School",
    primaryAge: "Ages 6-11 · Winding Road",
    primaryDesc:
      "Step-by-step maths trail with Uncle Seyi, Mama Ngozi, Coach Musa and team.",
    primaryPick: "Pick Primary Class",
    primaryCta: "Enter Primary",
    secondaryTitle: "Secondary Studio",
    secondaryAge: "Ages 12-17 · STEM & Further",
    secondaryDesc:
      "BECE, WAEC Core & Further Maths: vectors, calculus, matrix, trig and logic.",
    secondaryPick: "Pick Secondary Tier",
    focusLabel: "SSS Maths Track",
    focusAll: "All Mix",
    focusCore: "Core Maths",
    focusFurther: "Further Maths",
    secondaryCta: "Enter Studio",
  },
};

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6L18 18M18 6L6 18" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 shrink-0"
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

function SchoolSwitcherContent({
  currentBand,
  currentFocus,
  onClose,
  onSelect,
}: Omit<SchoolSwitcherModalProps, "open">) {
  const lang = useLanguage();
  const motionEnabled = useMotionEnabled();
  const copy = COPY[lang];
  const still = !motionEnabled;
  const activePortal = getSchoolPortalForBand(currentBand);

  const progress = useProgress();
  const [primaryBand, setPrimaryBand] = useState<ClassBand>(() =>
    isPrimaryBand(currentBand) ? currentBand : "p4_6",
  );
  const [secondaryBand, setSecondaryBand] = useState<ClassBand>(() =>
    isSecondaryBand(currentBand) ? currentBand : "sss",
  );
  const [primaryExact, setPrimaryExact] = useState<ExactClassLevel | null>(() =>
    progress.exactLevel && isPrimaryBand(progress.classBand) ? progress.exactLevel : null,
  );
  const [secondaryExact, setSecondaryExact] = useState<ExactClassLevel | null>(() =>
    progress.exactLevel && isSecondaryBand(progress.classBand) ? progress.exactLevel : null,
  );
  const [focus, setFocus] = useState<SecondaryFocus>(currentFocus);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prevFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
  }, [onClose]);

  const primaryOptions: readonly ClassBand[] = ["p1_3", "p4_6"];
  const secondaryOptions: readonly ClassBand[] = ["jss", "sss"];
  const focusOptions: readonly { id: SecondaryFocus; label: string }[] = [
    { id: "core", label: copy.focusCore },
    { id: "further", label: copy.focusFurther },
    { id: "all", label: copy.focusAll },
  ];

  return (
    <motion.div
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={still ? undefined : { opacity: 0 }}
      transition={SPRINGS.panel}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="school-switcher-title"
        data-testid="school-switcher-modal"
        initial={still ? false : { opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={still ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
        transition={SPRINGS.panel}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink p-4 sm:p-6 my-auto focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-line pb-3.5">
          <div className="flex flex-col gap-1">
            <span className="w-fit rounded-full border border-danfo-lip bg-danfo/30 text-ink px-2.5 py-0.5 font-display font-extrabold text-[11px]">
              {copy.badge}
            </span>
            <h2 id="school-switcher-title" className="font-display font-black text-xl sm:text-2xl">
              {copy.title}
            </h2>
            <p className="text-xs sm:text-sm text-ink/70">{copy.subtitle}</p>
          </div>
          <motion.button
            type="button"
            data-testid="switcher-close"
            aria-label={copy.closeLabel}
            onClick={onClose}
            whileTap={motionEnabled ? { y: 2 } : undefined}
            transition={SPRINGS.snap}
            className="min-w-[44px] min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink p-2 inline-flex items-center justify-center cursor-pointer hover:bg-danfo/25 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
          >
            <CloseIcon />
          </motion.button>
        </div>

        {/* Two Portal Choices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Primary School Card */}
          <section
            data-testid="switcher-portal-primary"
            className={`rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft p-4 flex flex-col justify-between gap-4 ${activePortal === "primary" ? "ring-2 ring-danfo ring-offset-2 ring-offset-surface" : ""
              }`}
          >
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border-2 border-danfo-lip bg-danfo text-ink p-3 flex items-center gap-3">
                <AvatarBadge
                  who="conductor-seyi"
                  size={60}
                  ring="ink"
                  bg="chalk"
                  mood="happy"
                  still={still}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-display font-black text-lg leading-tight">{copy.primaryTitle}</h3>
                    {activePortal === "primary" && (
                      <span className="rounded-full bg-leaf text-chalk px-2 py-0.5 text-[10px] font-extrabold">
                        {copy.currentTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold mt-0.5">{copy.primaryAge}</p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-ink/80">{copy.primaryDesc}</p>

              <div className="flex flex-col gap-1.5">
                <span className="font-display font-extrabold text-xs text-ink/70">
                  {copy.primaryPick}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {primaryOptions.map((bandId) => {
                    const selected = primaryBand === bandId;
                    const meta = CLASS_BAND_META[bandId];
                    return (
                      <motion.button
                        key={bandId}
                        type="button"
                        aria-pressed={selected}
                        data-testid={`switcher-band-${bandId}`}
                        onClick={() => {
                          setPrimaryBand(bandId);
                          setPrimaryExact(null);
                        }}
                        whileTap={motionEnabled ? { y: 2 } : undefined}
                        transition={SPRINGS.snap}
                        className={`rounded-xl border-2 border-b-4 px-3 py-2 text-left cursor-pointer ${selected
                          ? "border-adire-lip bg-adire text-chalk"
                          : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/25"
                          }`}
                      >
                        <div className="font-display font-extrabold text-sm">{meta.short}</div>
                        <div className="text-[11px] font-bold opacity-85">
                          {bandId === "p1_3" ? "Foundations" : "Common Ent."}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {BAND_TO_EXACT_LEVELS[primaryBand].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={primaryExact === lvl}
                      onClick={() => setPrimaryExact(lvl)}
                      className={`min-h-[34px] rounded-lg px-2.5 py-1 font-display font-extrabold text-xs cursor-pointer ${
                        primaryExact === lvl
                          ? "bg-leaf text-chalk"
                          : "bg-surface text-ink/80 border border-line hover:bg-danfo/25"
                      }`}
                    >
                      {EXACT_CLASS_LABELS[lvl].short}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <motion.button
              type="button"
              data-testid="switcher-confirm-primary"
              onClick={() => {
                onSelect("primary", primaryBand);
                if (primaryExact) setExactClassLevel(primaryExact);
                onClose();
              }}
              whileTap={motionEnabled ? { y: 2 } : undefined}
              transition={SPRINGS.snap}
              className="w-full min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-4 py-2.5 font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer hover:bg-adire hover:border-adire-lip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              <span>
                {copy.primaryCta} ({CLASS_BAND_META[primaryBand].short})
              </span>
              <ArrowRightIcon />
            </motion.button>
          </section>

          {/* Secondary Study Studio Card */}
          <section
            data-testid="switcher-portal-secondary"
            className={`rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-4 flex flex-col justify-between gap-4 ${activePortal === "secondary"
              ? "ring-2 ring-danfo ring-offset-2 ring-offset-surface"
              : ""
              }`}
          >
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-chalk/25 bg-ink/35 text-chalk p-3 flex items-center gap-3">
                <AvatarBadge
                  who="mr-bello"
                  size={60}
                  ring="chalk"
                  bg="adire"
                  mood="determined"
                  still={still}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-display font-black text-lg leading-tight">{copy.secondaryTitle}</h3>
                    {activePortal === "secondary" && (
                      <span className="rounded-full bg-danfo text-ink px-2 py-0.5 text-[10px] font-extrabold">
                        {copy.currentTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-chalk/85 mt-0.5">
                    {copy.secondaryAge}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-chalk/90">{copy.secondaryDesc}</p>

              <div className="flex flex-col gap-1.5">
                <span className="font-display font-extrabold text-xs text-chalk/85">
                  {copy.secondaryPick}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {secondaryOptions.map((bandId) => {
                    const selected = secondaryBand === bandId;
                    const meta = CLASS_BAND_META[bandId];
                    return (
                      <motion.button
                        key={bandId}
                        type="button"
                        aria-pressed={selected}
                        data-testid={`switcher-band-${bandId}`}
                        onClick={() => {
                          setSecondaryBand(bandId);
                          setSecondaryExact(null);
                        }}
                        whileTap={motionEnabled ? { y: 2 } : undefined}
                        transition={SPRINGS.snap}
                        className={`rounded-xl border-2 border-b-4 px-3 py-2 text-left cursor-pointer ${selected
                          ? "border-danfo-lip bg-danfo text-ink"
                          : "border-chalk/30 bg-ink/30 text-chalk hover:bg-ink/50"
                          }`}
                      >
                        <div className="font-display font-extrabold text-sm">{meta.short}</div>
                        <div className="text-[11px] font-bold opacity-85">
                          {bandId === "jss" ? "BECE Track" : "WAEC + Further"}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {BAND_TO_EXACT_LEVELS[secondaryBand].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={secondaryExact === lvl}
                      onClick={() => setSecondaryExact(lvl)}
                      className={`min-h-[34px] rounded-lg px-2.5 py-1 font-display font-extrabold text-xs cursor-pointer ${
                        secondaryExact === lvl
                          ? "bg-leaf text-chalk"
                          : "border border-chalk/30 bg-ink/30 text-chalk hover:bg-ink/55"
                      }`}
                    >
                      {EXACT_CLASS_LABELS[lvl].short}
                    </button>
                  ))}
                </div>
              </div>

              {secondaryBand === "sss" && (
                <div className="flex flex-col gap-1.5">
                  <span className="font-display font-extrabold text-xs text-chalk/85">
                    {copy.focusLabel}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {focusOptions.map((opt) => {
                      const selected = focus === opt.id;
                      const activeClass =
                        opt.id === "further"
                          ? "border-ankara-lip bg-ankara text-ink"
                          : "border-line-strong bg-surface text-ink";
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          data-testid={`switcher-focus-${opt.id}`}
                          onClick={() => setFocus(opt.id)}
                          whileTap={motionEnabled ? { y: 2 } : undefined}
                          transition={SPRINGS.snap}
                          className={`min-h-[44px] flex-1 rounded-xl border-2 px-2.5 py-1.5 font-display font-extrabold text-xs cursor-pointer ${selected
                            ? activeClass
                            : "border-chalk/30 bg-ink/30 text-chalk hover:bg-ink/55"
                            }`}
                        >
                          {opt.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <motion.button
              type="button"
              data-testid="switcher-confirm-secondary"
              onClick={() => {
                onSelect(
                  "secondary",
                  secondaryBand,
                  secondaryBand === "sss" ? focus : undefined,
                );
                if (secondaryExact) setExactClassLevel(secondaryExact);
                onClose();
              }}
              whileTap={motionEnabled ? { y: 2 } : undefined}
              transition={SPRINGS.snap}
              className="w-full min-h-[48px] rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-4 py-2.5 font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer hover:bg-ankara hover:border-ankara-lip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chalk"
            >
              <span>
                {copy.secondaryCta} ({CLASS_BAND_META[secondaryBand].short})
              </span>
              <ArrowRightIcon />
            </motion.button>
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
}

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function SchoolSwitcherModal({
  open,
  currentBand,
  currentFocus,
  onClose,
  onSelect,
}: SchoolSwitcherModalProps) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <SchoolSwitcherContent
          key={`${currentBand}:${currentFocus}`}
          currentBand={currentBand}
          currentFocus={currentFocus}
          onClose={onClose}
          onSelect={onSelect}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}
