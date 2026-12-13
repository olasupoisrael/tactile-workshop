// src/components/pupil/PupilCreator.tsx
// Device-only pupil customizer ("Cast v0").
// Adapts studio chrome between Primary (warm Danfo/Chalk) and Secondary (Adire STEM),
// lets learners switch school portals via switchSchoolPortal, and saves avatar choices locally.
"use client";

import { useEffect, useRef, useState } from "react";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { AnimatePresence, motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import {
  HAIRS,
  LAYER_IDS,
  PUPIL_GENDERS,
  type Hair,
  type Mood,
  type Pose,
  type PupilGender,
} from "@/components/avatar/pivots";
import { AppShell } from "@/components/nav/AppShell";
import { MeHubTabs } from "@/components/nav/HubTabs";
import { SPRINGS } from "@/config/motion";
import { SKINS, TOKENS, skinKey, v, type Skin, type Token } from "@/config/palette";
import { useLanguage, type Language } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import {
  CLASS_BAND_META,
  isPrimaryBand,
  setClassBand,
  setSecondaryFocus,
  switchSchoolPortal,
  useProgress,
  type ClassBand,
  type SecondaryFocus,
} from "@/lib/progress-storage";
import {
  MAX_NICKNAME_LENGTH,
  PUPIL_HEADWEARS,
  PUPIL_OUTFITS,
  PUPIL_PROPS,
  buildPersonSpec,
  clearPupilDraft,
  savePupilDraft,
  usePupilDraft,
  type PupilDraft,
  type PupilHeadwear,
  type PupilOutfit,
  type PupilProp,
} from "@/lib/pupil-storage";
import { loadProfilesStore, renameLearnerProfile } from "@/lib/profiles-storage";
import { useAuthSession } from "@/lib/supabase-auth";

// Reviewed against CAST.md voice guide.
const HAIR_LABELS: Record<Hair, string> = {
  "low-cut": "Low-cut",
  "short-natural": "Short natural",
  afro: "Afro",
  puffs: "Afro puffs",
  cornrows: "Cornrows",
  braids: "Braids",
  locs: "Locs",
  bald: "Bald",
};

const TOKEN_LABELS: Record<Token, string> = {
  adire: "Navy",
  danfo: "Yellow",
  ankara: "Orange",
  laterite: "Brick red",
  leaf: "Green",
  chalk: "Cream",
  ink: "Black",
};

const HEADWEAR_LABELS: Record<PupilHeadwear, string> = {
  cap: "Cap",
  hijab: "Hijab",
  headtie: "Gele / Headtie",
  fila: "Fila Cap",
  "hard-hat": "Hard hat",
  "nurse-cap": "Nurse Cap",
};

const OUTFIT_LABELS: Record<PupilOutfit, string> = {
  "school-uniform": "School Uniform",
  "ankara-wrap": "Ankara Wrap",
  kaftan: "Kaftan",
  agbada: "Agbada",
  "football-jersey": "Jersey",
  "lab-coat": "Lab Coat",
  "tee-and-jeans": "Tee & Jeans",
};

const PROP_LABELS: Record<PupilProp, string> = {
  "school-bag": "School Bag",
  pen: "Exam Pen",
  whistle: "Whistle",
  "set-square": "Set Square",
  tablet: "Tablet",
  "tape-measure": "Tape Measure",
  stethoscope: "Stethoscope",
};

const STUDIO_POSES: readonly { id: Pose; mood: Mood; label: string }[] = [
  { id: "idle", mood: "happy", label: "Ready" },
  { id: "cheer", mood: "happy", label: "Cheer" },
  { id: "think", mood: "determined", label: "Think" },
  { id: "run", mood: "determined", label: "Run" },
  { id: "jump", mood: "surprised", label: "Jump" },
];

const GENDER_LABELS: Record<
  PupilGender,
  Record<Language, { label: string; uniformNote: string }>
> = {
  boy: {
    en: { label: "Boy", uniformNote: "Uniform shorts" },
    pcm: { label: "Boy", uniformNote: "Uniform knicker" },
  },
  girl: {
    en: { label: "Girl", uniformNote: "Uniform skirt" },
    pcm: { label: "Girl", uniformNote: "Uniform skirt" },
  },
};

const CREATOR_COPY: Record<
  Language,
  {
    eyebrowPrimary: string;
    eyebrowSecondary: string;
    title: string;
    subtitle: string;
    home: string;
    stepPortal: string;
    primarySchool: string;
    primarySub: string;
    secondarySchool: string;
    secondarySub: string;
    classLevelLabel: string;
    sssTrackLabel: string;
    stepGender: string;
    stepSkin: string;
    stepHair: string;
    stepHeadwear: string;
    stepGlasses: string;
    stepUniform: string;
    stepNickname: string;
    none: string;
    noGlasses: string;
    glasses: string;
    hardHatLock: string;
    hardHatUnlocked: string;
    nicknameHint: string;
    save: string;
    reset: string;
    saved: string;
    tabLook: string;
    tabWear: string;
    tabSchool: string;
  }
> = {
  en: {
    eyebrowPrimary: "PRIMARY PROFILE STUDIO",
    eyebrowSecondary: "SECONDARY PROFILE STUDIO",
    title: "Your Avatar & School Track",
    subtitle: "Pick your school space, class tier, and style.",
    home: "Home",
    stepPortal: "1. School space & class tier",
    primarySchool: "Primary School",
    primarySub: "P1-3 & P4-6 · Junior",
    secondarySchool: "Secondary School",
    secondarySub: "JSS & SSS · Teen",
    classLevelLabel: "Active class tier",
    sssTrackLabel: "SSS maths focus",
    stepGender: "2. Boy or girl",
    stepSkin: "3. Skin tone",
    stepHair: "4. Hairstyle",
    stepHeadwear: "5. Headwear (optional)",
    stepGlasses: "6. Glasses (optional)",
    stepUniform: "7. Uniform colour",
    stepNickname: "8. Nickname",
    none: "None",
    noGlasses: "No glasses",
    glasses: "Glasses",
    hardHatLock: "Locked — complete Design & Build Studio",
    hardHatUnlocked: "Unlocked",
    nicknameHint: "Use your first name or a nickname.",
    save: "Save profile",
    reset: "Reset",
    saved: "Profile saved.",
    tabLook: "Look & Hair",
    tabWear: "Gear & Colour",
    tabSchool: "School & Name",
  },
  pcm: {
    eyebrowPrimary: "PRIMARY PERSON STUDIO",
    eyebrowSecondary: "SECONDARY PERSON STUDIO",
    title: "Your Person & School Track",
    subtitle: "Pick your school, class level, and style.",
    home: "Home",
    stepPortal: "1. School space & class",
    primarySchool: "Primary School",
    primarySub: "P1-3 & P4-6 · Junior",
    secondarySchool: "Secondary School",
    secondarySub: "JSS & SSS · Teen",
    classLevelLabel: "Your class level",
    sssTrackLabel: "SSS maths track",
    stepGender: "2. Boy or girl",
    stepSkin: "3. Skin colour",
    stepHair: "4. Hair style",
    stepHeadwear: "5. Cap, hijab or hard hat",
    stepGlasses: "6. Glasses (if you want)",
    stepUniform: "7. Uniform colour",
    stepNickname: "8. Nickname",
    none: "Nothing",
    noGlasses: "No glasses",
    glasses: "Glasses",
    hardHatLock: "Locked — finish Design & Build Studio",
    hardHatUnlocked: "Unlocked",
    nicknameHint: "Use your first name or nickname.",
    save: "Save am",
    reset: "Start fresh",
    saved: "Profile don save.",
    tabLook: "Face & Hair",
    tabWear: "Wear & Colour",
    tabSchool: "School & Name",
  },
};

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-3.5 h-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

const toggleButtonBase =
  "min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong px-3 py-2 text-sm font-bold cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire";

type CreatorMobileTab = "look" | "wear" | "school";

const MOBILE_TABS: readonly CreatorMobileTab[] = ["look", "wear", "school"];

export function PupilCreator() {
  const lang = useLanguage();
  const motionEnabled = useMotionEnabled();
  const copy = CREATOR_COPY[lang];
  const progress = useProgress();
  const savedDraft = usePupilDraft();
  const authSession = useAuthSession();
  const [localDraft, setLocalDraft] = useState<PupilDraft | null>(null);
  const [mobileTab, setMobileTab] = useState<CreatorMobileTab>("look");
  const [pose, setPose] = useState<Pose>("idle");
  const [mood, setMood] = useState<Mood>("neutral");
  const [savedFlag, setSavedFlag] = useState(false);
  const [previewBg, setPreviewBg] = useState<"chalk" | "adire" | "danfo">("chalk");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const draft = localDraft ?? savedDraft;
  const isPrimary = isPrimaryBand(progress.classBand);
  const bandMeta = CLASS_BAND_META[progress.classBand];
  const hardHatUnlocked = progress.unlockedStamps.includes("gear:hard-hat");
  const previewPerson = buildPersonSpec(draft, bandMeta.avatarSize);
  const hasUnsavedChanges =
    localDraft !== null && JSON.stringify(localDraft) !== JSON.stringify(savedDraft);

  function updateDraft(patch: Partial<PupilDraft>) {
    setSavedFlag(false);
    setPose("idle");
    setMood("happy");
    setLocalDraft((prev) => {
      const base = prev ?? savedDraft;
      return { ...base, ...patch };
    });
  }

  function handleGenderChange(nextGender: PupilGender) {
    if (nextGender === draft.gender) return;
    if (nextGender === "girl") {
      updateDraft({
        gender: "girl",
        hair:
          draft.hair === "short-natural" || draft.hair === "low-cut"
            ? "braids"
            : draft.hair,
      });
      return;
    }
    updateDraft({
      gender: "boy",
      hair: draft.hair === "braids" ? "short-natural" : draft.hair,
      ...(draft.headwear === "hijab"
        ? { headwear: undefined, headwearColor: undefined }
        : {}),
    });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    // Record a name change on the profile first so cloud sync sees a rename.
    renameLearnerProfile(loadProfilesStore().activeProfileId, draft.nickname);
    const persisted = savePupilDraft(draft);
    setLocalDraft(null);
    setPose("cheer");
    setMood("happy");
    setSavedFlag(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setPose("idle");
      setMood(persisted.nickname ? "happy" : "neutral");
    }, 1800);
  }

  function handleReset() {
    clearPupilDraft();
    setLocalDraft(null);
    setPose("idle");
    setMood("neutral");
    setSavedFlag(false);
  }

  function handleRandomize() {
    const pick = <T,>(arr: readonly T[]): T =>
      arr[Math.floor(Math.random() * arr.length)]!;
    const gender: PupilGender = Math.random() < 0.5 ? "girl" : "boy";
    const hairPool: readonly Hair[] =
      gender === "girl"
        ? ["braids", "puffs", "cornrows", "afro", "locs", "short-natural"]
        : ["low-cut", "short-natural", "afro", "locs", "cornrows"];
    const hwPool: readonly (PupilHeadwear | undefined)[] =
      gender === "girl"
        ? [undefined, "headtie", "hijab", "cap", "nurse-cap"]
        : [undefined, "cap", "fila", ...(hardHatUnlocked ? (["hard-hat"] as const) : [])];
    const pickedHw = pick(hwPool);
    const nextDraft: PupilDraft = {
      gender,
      skin: pick(SKINS),
      hair: pick(hairPool),
      headwear: pickedHw,
      headwearColor: pickedHw ? pick(["danfo", "ankara", "adire", "leaf", "laterite"] as const) : undefined,
      face: Math.random() < 0.25 ? "glasses" : undefined,
      outfit: pick(PUPIL_OUTFITS),
      outfitColor: pick(["adire", "danfo", "ankara", "laterite", "leaf"] as const),
      prop: pick(PUPIL_PROPS),
      nickname: draft.nickname,
    };
    setSavedFlag(false);
    setLocalDraft(nextDraft);
    setPose("cheer");
    setMood("happy");
  }

  const stageBgClass =
    previewBg === "adire"
      ? "bg-adire text-chalk"
      : previewBg === "danfo"
        ? "bg-danfo text-ink"
        : "bg-chalk text-ink";

  const portalBands: readonly ClassBand[] = isPrimary ? ["p1_3", "p4_6"] : ["jss", "sss"];
  const sssFocusOptions: readonly { id: SecondaryFocus; label: string }[] = [
    { id: "core", label: "Core Maths" },
    { id: "further", label: "Further Maths" },
    { id: "all", label: "All Mix" },
  ];

  const statusBadgeText = hasUnsavedChanges
    ? "UNSAVED"
    : authSession
      ? "SYNCED"
      : "SAVED";
  const statusBadgeClass = hasUnsavedChanges
    ? "bg-ankara text-ink"
    : "bg-leaf text-chalk";

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextTab = MOBILE_TABS[(idx + delta + MOBILE_TABS.length) % MOBILE_TABS.length]!;
    setMobileTab(nextTab);
    document.getElementById(`pupil-tab-${nextTab}`)?.focus();
  }

  return (
    <AppShell active="me">
      <div className="mx-auto max-w-5xl w-full px-3 sm:px-6 pt-4 sm:pt-6 flex flex-col gap-4">
        <MeHubTabs active="pupil" />
        <div>
          <h1 className="font-display font-black text-2xl sm:text-3xl tracking-tight">
            {copy.title}
          </h1>
          <p className="text-xs sm:text-sm text-ink/70 mt-0.5">{copy.subtitle}</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-3 sm:px-6 py-3 sm:py-5 grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-3 sm:gap-6 items-start">
        {/* Live Animated Avatar Stage: pinned sticky at top on mobile & desktop so edits are always visible */}
        <section
          aria-label="Character preview"
          className="sticky top-14 z-20 lg:top-6 rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface overflow-hidden flex flex-col"
        >
          <div className="flex items-center justify-between gap-1.5 px-3 py-2 lg:px-4 lg:py-3 border-b-2 border-line bg-surface">
            <div className="min-w-0 flex items-center gap-1.5 sm:gap-2">
              {/* The big preview sits right below, so the small face is only shown on wider screens. */}
              <span className="hidden sm:block shrink-0">
                <AvatarBadge
                  person={previewPerson}
                  size={32}
                  ring="ink"
                  bg={previewBg}
                  mood={mood}
                  still={!motionEnabled}
                />
              </span>
              <span className="font-display font-extrabold text-xs sm:text-base truncate">
                {previewPerson.name}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold shrink-0 ${
                  isPrimary ? "bg-danfo text-ink" : "bg-adire text-chalk"
                }`}
              >
                {bandMeta.short}
              </span>
            </div>

            <ToggleGroup.Root
              type="single"
              aria-label="Preview background"
              value={previewBg}
              onValueChange={(val) => {
                if (val === "chalk" || val === "adire" || val === "danfo") {
                  setPreviewBg(val);
                }
              }}
              className="shrink-0 inline-flex rounded-xl border border-line bg-surface-soft p-0.5 gap-0.5"
            >
              {(["chalk", "adire", "danfo"] as const).map((bg) => (
                <ToggleGroup.Item
                  key={bg}
                  value={bg}
                  className={`rounded-lg px-2 py-0.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase cursor-pointer ${
                    previewBg === bg ? "bg-ink text-danfo" : "text-ink/75 hover:text-ink"
                  }`}
                >
                  {TOKEN_LABELS[bg]}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>

          <div
            className={`relative flex flex-col items-center justify-center py-2 px-3 min-h-[144px] lg:py-6 lg:px-4 lg:min-h-80 ${stageBgClass}`}
            data-testid="pupil-stage"
            data-layers={LAYER_IDS.length}
          >
            <Avatar
              person={previewPerson}
              pose={pose}
              mood={mood}
              height={240}
              className="h-[132px] w-auto lg:h-[240px]"
            />
            <span
              aria-hidden="true"
              className={`lg:hidden absolute bottom-2 right-2 rounded-full border border-line-strong px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${statusBadgeClass}`}
            >
              {statusBadgeText}
            </span>
          </div>

          <div className="border-t-2 border-line px-3 py-2 lg:px-4 lg:py-2.5 bg-surface flex flex-wrap items-center justify-between gap-1.5 text-xs font-mono">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Try avatar poses">
              {STUDIO_POSES.map((p) => {
                const active = pose === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`pupil-pose-${p.id}`}
                    aria-pressed={active}
                    onClick={() => {
                      setPose(p.id);
                      setMood(p.mood);
                    }}
                    className={`min-h-[32px] lg:min-h-[36px] rounded-lg border px-2 py-0.5 text-[10px] sm:text-[11px] font-bold cursor-pointer ${
                      active
                        ? "border-ink-lip bg-ink text-danfo"
                        : "border-line bg-surface-soft text-ink hover:bg-danfo/25"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="pupil-randomize-btn"
                onClick={handleRandomize}
                className="min-h-[32px] lg:min-h-[36px] rounded-lg border border-danfo-lip bg-danfo text-ink px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold cursor-pointer hover:bg-ankara"
              >
                Surprise Me
              </button>
              <span
                className={`hidden lg:inline-flex rounded-full border border-line-strong px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClass}`}
              >
                {statusBadgeText}
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Mobile Tabbed Controls + Full Open Desktop Studio */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3.5 sm:p-6 flex flex-col gap-3 lg:gap-5"
        >
          {/* Mobile Section Switcher */}
          <div
            role="group"
            aria-label="Profile customization sections"
            className="lg:hidden grid grid-cols-3 gap-1.5"
          >
            {(
              [
                { id: "look", label: copy.tabLook },
                { id: "wear", label: copy.tabWear },
                { id: "school", label: copy.tabSchool },
              ] as const
            ).map((tab, idx) => {
              const active = mobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`pupil-tab-${tab.id}`}
                  type="button"
                  aria-pressed={active}
                  aria-controls={`pupil-panel-${tab.id}`}
                  data-testid={`pupil-mobile-tab-${tab.id}`}
                  onClick={() => setMobileTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-[44px] rounded-xl border-2 border-b-4 px-2 py-1.5 font-display font-extrabold text-xs text-center leading-tight cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                    active
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            id="pupil-panel-school"
            className={
              mobileTab === "school"
                ? "flex flex-col gap-4 lg:contents"
                : "hidden lg:contents"
            }
          >
            {/* 1. School Portal + Class Tier (No leaky 4-band flat grid) */}
            <div className="lg:order-1 flex flex-col gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span id="label-class-band" className="font-display font-extrabold text-base">
                  {copy.stepPortal}
                </span>
                <span className="font-mono text-xs font-bold text-ink/70">
                  {bandMeta.track[lang]}
                </span>
              </div>

              {/* Portal Switcher via switchSchoolPortal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <motion.button
                  type="button"
                  aria-pressed={isPrimary}
                  data-testid="portal-primary"
                  onClick={() => {
                    switchSchoolPortal("primary");
                    setPose("cheer");
                    setMood("happy");
                  }}
                  whileTap={motionEnabled ? { y: 2 } : undefined}
                  transition={SPRINGS.snap}
                  className={`rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left cursor-pointer ${
                    isPrimary
                      ? "border-danfo-lip bg-danfo text-ink"
                      : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/25"
                  }`}
                >
                  <div className="font-display font-extrabold text-sm">{copy.primarySchool}</div>
                  <div className="text-[11px] font-bold opacity-85">
                    {copy.primarySub}
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  aria-pressed={!isPrimary}
                  data-testid="portal-secondary"
                  onClick={() => {
                    switchSchoolPortal("secondary");
                    setPose("cheer");
                    setMood("determined");
                  }}
                  whileTap={motionEnabled ? { y: 2 } : undefined}
                  transition={SPRINGS.snap}
                  className={`rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left cursor-pointer ${
                    !isPrimary
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-line border-b-line-strong bg-surface text-ink hover:bg-adire/10"
                  }`}
                >
                  <div className="font-display font-extrabold text-sm">{copy.secondarySchool}</div>
                  <div className="text-[11px] font-bold opacity-85">
                    {copy.secondarySub}
                  </div>
                </motion.button>
              </div>

              {/* Active Portal's 2 Class Tiers */}
              <div className="flex flex-col gap-1.5">
                <span className="font-display font-extrabold text-xs text-ink/70">
                  {copy.classLevelLabel}
                </span>
                <ToggleGroup.Root
                  type="single"
                  aria-labelledby="label-class-band"
                  value={progress.classBand}
                  onValueChange={(val) => {
                    if (val === "p1_3" || val === "p4_6" || val === "jss" || val === "sss") {
                      setClassBand(val);
                      setPose("cheer");
                      setMood("happy");
                    }
                  }}
                  className="grid grid-cols-2 gap-2"
                >
                  {portalBands.map((bandId) => {
                    const selected = progress.classBand === bandId;
                    const meta = CLASS_BAND_META[bandId];
                    return (
                      <ToggleGroup.Item
                        key={bandId}
                        value={bandId}
                        data-testid={`band-${bandId}`}
                        className={`${toggleButtonBase} flex flex-col items-start gap-0.5 text-left ${
                          selected
                            ? "border-adire-lip bg-adire text-chalk"
                            : "bg-surface text-ink hover:bg-danfo/25"
                        }`}
                      >
                        <span className="font-display font-extrabold text-sm">{meta.short}</span>
                        <span className="text-[10px] font-bold opacity-85">
                          {meta.track[lang]}
                        </span>
                      </ToggleGroup.Item>
                    );
                  })}
                </ToggleGroup.Root>
              </div>

              {/* SSS Syllabus Track Focus */}
              {progress.classBand === "sss" && (
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="font-display font-extrabold text-xs text-ink/70">
                    {copy.sssTrackLabel}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {sssFocusOptions.map((opt) => {
                      const active = progress.secondaryFocus === opt.id;
                      const activeClass =
                        opt.id === "further"
                          ? "border-ankara-lip bg-ankara text-ink"
                          : "border-adire-lip bg-adire text-chalk";
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSecondaryFocus(opt.id)}
                          className={`min-h-[44px] flex-1 rounded-xl border-2 border-b-4 px-2.5 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                            active
                              ? activeClass
                              : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/25"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 8. Nickname (inside School & Name tab on mobile; order-4 near Save on desktop) */}
            <div className="lg:order-4 flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="pupil-nickname" className="font-display font-extrabold text-base">
                  {copy.stepNickname}
                </label>
                <span className="font-mono text-xs font-bold text-ink/70">
                  {draft.nickname.length}/{MAX_NICKNAME_LENGTH}
                </span>
              </div>
              <input
                id="pupil-nickname"
                name="pupil-nickname"
                type="text"
                value={draft.nickname}
                maxLength={MAX_NICKNAME_LENGTH}
                autoComplete="off"
                spellCheck={false}
                placeholder={draft.gender === "girl" ? "e.g. Zainab" : "e.g. Tunde"}
                onChange={(e) =>
                  updateDraft({
                    nickname: e.target.value
                      .replace(/[\r\n\t]+/g, " ")
                      .slice(0, MAX_NICKNAME_LENGTH),
                  })
                }
                className="scroll-mt-60 w-full rounded-xl border-2 border-line-strong bg-surface-soft px-3.5 py-2.5 text-base font-bold text-ink placeholder:text-ink/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
              />
              <p className="text-xs text-ink/70">{copy.nicknameHint}</p>
            </div>
          </div>

          <div
            id="pupil-panel-look"
            className={
              mobileTab === "look"
                ? "flex flex-col gap-4 lg:order-2 lg:gap-5"
                : "hidden lg:flex lg:flex-col lg:gap-5 lg:order-2"
            }
          >
            {/* 2. Boy or Girl + uniform silhouette */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span id="label-gender" className="font-display text-base">
                  {copy.stepGender}
                </span>
                <span className="font-mono text-xs font-bold text-ink/75">
                  {GENDER_LABELS[draft.gender][lang].uniformNote}
                </span>
              </div>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-gender"
                value={draft.gender}
                onValueChange={(val) => {
                  if (val === "boy" || val === "girl") handleGenderChange(val);
                }}
                className="grid grid-cols-2 gap-2"
              >
                {PUPIL_GENDERS.map((g) => {
                  const selected = draft.gender === g;
                  return (
                    <ToggleGroup.Item
                      key={g}
                      value={g}
                      data-testid={`gender-${g}`}
                      className={`${toggleButtonBase} flex items-center justify-between ${
                        selected
                          ? "border-adire-lip bg-adire text-chalk"
                          : "bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                    >
                      <span>{GENDER_LABELS[g][lang].label}</span>
                      <span className="text-[11px] font-bold opacity-85">
                        {g === "girl" ? "Skirt" : "Shorts"}
                      </span>
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>

            {/* 3. Skin Tone (1-6) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span id="label-skin" className="font-display font-extrabold text-base">
                  {copy.stepSkin}
                </span>
                <span className="font-mono text-xs font-bold text-ink/70">
                  Skin {draft.skin} of 6
                </span>
              </div>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-skin"
                value={String(draft.skin)}
                onValueChange={(val) => {
                  const parsed = Number(val) as Skin;
                  if (SKINS.includes(parsed)) updateDraft({ skin: parsed });
                }}
                className="grid grid-cols-6 gap-1.5 sm:gap-2"
              >
                {SKINS.map((s) => {
                  const selected = draft.skin === s;
                  return (
                    <ToggleGroup.Item
                      key={s}
                      value={String(s)}
                      aria-label={`Skin ${s}`}
                      className={`h-11 rounded-xl border-2 border-line-strong border-b-4 flex items-center justify-center font-mono text-xs font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                        selected ? "ring-2 ring-adire ring-offset-2 ring-offset-surface" : ""
                      }`}
                      style={{ backgroundColor: v(skinKey(s)) }}
                    >
                      <span
                        className={`rounded-lg px-1.5 py-0.5 ${
                          selected ? "bg-adire text-chalk" : "bg-surface text-ink"
                        }`}
                      >
                        {s}
                      </span>
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>

            {/* 4. Hairstyle (all 6) */}
            <div className="flex flex-col gap-2">
              <span id="label-hair" className="font-display font-extrabold text-base">
                {copy.stepHair}
              </span>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-hair"
                value={draft.hair}
                onValueChange={(val) => {
                  if ((HAIRS as readonly string[]).includes(val)) {
                    updateDraft({ hair: val as Hair });
                  }
                }}
                className="grid grid-cols-3 gap-1.5 sm:gap-2"
              >
                {HAIRS.map((hair) => {
                  const selected = draft.hair === hair;
                  return (
                    <ToggleGroup.Item
                      key={hair}
                      value={hair}
                      className={`${toggleButtonBase} px-2 sm:px-3 text-center sm:text-left text-xs sm:text-sm ${
                        selected
                          ? "border-adire-lip bg-adire text-chalk"
                          : "bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                    >
                      {HAIR_LABELS[hair]}
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>
          </div>

          <div
            id="pupil-panel-wear"
            className={
              mobileTab === "wear"
                ? "flex flex-col gap-4 lg:order-3 lg:gap-5"
                : "hidden lg:flex lg:flex-col lg:gap-5 lg:order-3"
            }
          >
            {/* 5. Optional Headwear + Hard-Hat Lock/Unlock Badge + Colour */}
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span id="label-headwear" className="font-display font-extrabold text-base">
                  {copy.stepHeadwear}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold inline-flex items-center gap-1 ${
                    hardHatUnlocked ? "bg-leaf text-chalk" : "bg-danfo/30 text-ink"
                  }`}
                >
                  {hardHatUnlocked ? <CheckIcon /> : <LockIcon />}
                  <span>
                    {HEADWEAR_LABELS["hard-hat"]}:{" "}
                    {hardHatUnlocked ? copy.hardHatUnlocked : copy.hardHatLock}
                  </span>
                </span>
              </div>

              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-headwear"
                value={draft.headwear ?? "none"}
                onValueChange={(val) => {
                  if (val === "none") {
                    updateDraft({ headwear: undefined, headwearColor: undefined });
                  } else if (
                    (PUPIL_HEADWEARS as readonly string[]).includes(val) &&
                    (val !== "hard-hat" || hardHatUnlocked)
                  ) {
                    updateDraft({
                      headwear: val as PupilHeadwear,
                      headwearColor: draft.headwearColor ?? "danfo",
                    });
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                <ToggleGroup.Item
                  value="none"
                  className={`${toggleButtonBase} ${
                    !draft.headwear
                      ? "border-adire-lip bg-adire text-chalk"
                      : "bg-surface-soft text-ink hover:bg-danfo/25"
                  }`}
                >
                  {copy.none}
                </ToggleGroup.Item>
                {PUPIL_HEADWEARS.map((hw) => {
                  const selected = draft.headwear === hw;
                  const locked = hw === "hard-hat" && !hardHatUnlocked;
                  return (
                    <ToggleGroup.Item
                      key={hw}
                      value={hw}
                      disabled={locked}
                      title={locked ? copy.hardHatLock : undefined}
                      className={`${toggleButtonBase} inline-flex items-center gap-1.5 ${
                        locked
                          ? "bg-surface-soft text-ink/45 cursor-not-allowed"
                          : selected
                            ? "border-adire-lip bg-adire text-chalk"
                            : "bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                    >
                      {locked && <LockIcon />}
                      <span>{HEADWEAR_LABELS[hw]}</span>
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>

              {draft.headwear && (
                <div className="pl-3 border-l-4 border-adire flex flex-col gap-1.5">
                  <span id="label-hw-color" className="font-display font-extrabold text-xs text-ink/75">
                    {HEADWEAR_LABELS[draft.headwear]} colour
                  </span>
                  <ToggleGroup.Root
                    type="single"
                    aria-labelledby="label-hw-color"
                    value={draft.headwearColor ?? "danfo"}
                    onValueChange={(val) => {
                      if ((TOKENS as readonly string[]).includes(val)) {
                        updateDraft({ headwearColor: val as Token });
                      }
                    }}
                    className="flex flex-wrap gap-1.5"
                  >
                    {TOKENS.map((tok) => {
                      const selected = (draft.headwearColor ?? "danfo") === tok;
                      return (
                        <ToggleGroup.Item
                          key={tok}
                          value={tok}
                          aria-label={`${HEADWEAR_LABELS[draft.headwear!]} ${TOKEN_LABELS[tok]}`}
                          className={`rounded-xl px-2.5 py-1 border-2 border-b-4 text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                            selected
                              ? "border-adire-lip bg-adire text-chalk"
                              : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                          }`}
                        >
                          <span
                            className="inline-block w-3.5 h-3.5 rounded-full border border-ink/40"
                            style={{ backgroundColor: v(tok) }}
                            aria-hidden="true"
                          />
                          {TOKEN_LABELS[tok]}
                        </ToggleGroup.Item>
                      );
                    })}
                  </ToggleGroup.Root>
                </div>
              )}
            </div>

            {/* 6. Optional Glasses */}
            <div className="flex flex-col gap-2">
              <span id="label-glasses" className="font-display font-extrabold text-base">
                {copy.stepGlasses}
              </span>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-glasses"
                value={draft.face === "glasses" ? "glasses" : "none"}
                onValueChange={(val) => {
                  if (val === "glasses") updateDraft({ face: "glasses" });
                  if (val === "none") updateDraft({ face: undefined });
                }}
                className="flex flex-wrap gap-2"
              >
                <ToggleGroup.Item
                  value="none"
                  className={`${toggleButtonBase} ${
                    draft.face !== "glasses"
                      ? "border-adire-lip bg-adire text-chalk"
                      : "bg-surface-soft text-ink hover:bg-danfo/25"
                  }`}
                >
                  {copy.noGlasses}
                </ToggleGroup.Item>
                <ToggleGroup.Item
                  value="glasses"
                  className={`${toggleButtonBase} ${
                    draft.face === "glasses"
                      ? "border-adire-lip bg-adire text-chalk"
                      : "bg-surface-soft text-ink hover:bg-danfo/25"
                  }`}
                >
                  {copy.glasses}
                </ToggleGroup.Item>
              </ToggleGroup.Root>
            </div>

            {/* 6b. Outfit Style (Nigerian & STEM Studio Wardrobe) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span id="label-outfit-style" className="font-display font-extrabold text-base">
                  {lang === "pcm" ? "6b. Cloth Style" : "6b. Outfit Style"}
                </span>
                <span className="text-xs font-bold text-ink/70">
                  {OUTFIT_LABELS[draft.outfit ?? "school-uniform"]}
                </span>
              </div>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-outfit-style"
                value={draft.outfit ?? "school-uniform"}
                onValueChange={(val) => {
                  if ((PUPIL_OUTFITS as readonly string[]).includes(val)) {
                    updateDraft({
                      outfit: val === "school-uniform" ? undefined : (val as PupilOutfit),
                    });
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                {PUPIL_OUTFITS.map((outfitId) => {
                  const selected = (draft.outfit ?? "school-uniform") === outfitId;
                  return (
                    <ToggleGroup.Item
                      key={outfitId}
                      value={outfitId}
                      data-testid={`outfit-${outfitId}`}
                      className={`${toggleButtonBase} ${
                        selected
                          ? "border-adire-lip bg-adire text-chalk"
                          : "bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                    >
                      {OUTFIT_LABELS[outfitId]}
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>

            {/* 6c. Carry Gear / Prop */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span id="label-prop" className="font-display font-extrabold text-base">
                  {lang === "pcm" ? "6c. Hand Gear" : "6c. Study Gear"}
                </span>
                <span className="text-xs font-bold text-ink/70">
                  {PROP_LABELS[draft.prop ?? "school-bag"]}
                </span>
              </div>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-prop"
                value={draft.prop ?? "school-bag"}
                onValueChange={(val) => {
                  if ((PUPIL_PROPS as readonly string[]).includes(val)) {
                    updateDraft({
                      prop: val === "school-bag" ? undefined : (val as PupilProp),
                    });
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                {PUPIL_PROPS.map((propId) => {
                  const selected = (draft.prop ?? "school-bag") === propId;
                  return (
                    <ToggleGroup.Item
                      key={propId}
                      value={propId}
                      data-testid={`prop-${propId}`}
                      className={`${toggleButtonBase} ${
                        selected
                          ? "border-adire-lip bg-adire text-chalk"
                          : "bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                    >
                      {PROP_LABELS[propId]}
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>

            {/* 7. Uniform Colour (all 7 palette tokens) */}
            <div className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span id="label-uniform" className="font-display font-extrabold text-base">
                  {copy.stepUniform}
                </span>
                <span className="text-xs font-bold text-ink/70">
                  {TOKEN_LABELS[draft.outfitColor]}
                </span>
              </div>
              <ToggleGroup.Root
                type="single"
                aria-labelledby="label-uniform"
                value={draft.outfitColor}
                onValueChange={(val) => {
                  if ((TOKENS as readonly string[]).includes(val)) {
                    updateDraft({ outfitColor: val as Token });
                  }
                }}
                className="flex flex-wrap gap-2"
              >
                {TOKENS.map((tok) => {
                  const selected = draft.outfitColor === tok;
                  return (
                    <ToggleGroup.Item
                      key={tok}
                      value={tok}
                      className={`rounded-xl border-2 border-b-4 px-2.5 py-1.5 text-xs font-bold flex items-center gap-2 cursor-pointer ${
                        selected
                          ? "border-adire-lip bg-adire text-chalk ring-2 ring-adire ring-offset-2 ring-offset-surface"
                          : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/25"
                      }`}
                    >
                      <span
                        className="inline-block w-4 h-4 rounded-lg border border-ink/40"
                        style={{ backgroundColor: v(tok) }}
                        aria-hidden="true"
                      />
                      {TOKEN_LABELS[tok]}
                    </ToggleGroup.Item>
                  );
                })}
              </ToggleGroup.Root>
            </div>
          </div>

          {/* Actions + Saved Confirmation */}
          <div className="lg:order-5 pt-3 border-t-2 border-line flex flex-wrap items-center gap-3">
            <motion.button
              type="submit"
              whileTap={motionEnabled ? { y: 2 } : undefined}
              transition={SPRINGS.snap}
              className="rounded-2xl border-2 border-danfo-lip border-b-4 bg-danfo text-ink px-5 py-2.5 font-display font-extrabold text-base cursor-pointer hover:bg-ankara hover:border-ankara-lip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              {copy.save}
            </motion.button>
            <motion.button
              type="button"
              onClick={handleReset}
              whileTap={motionEnabled ? { y: 2 } : undefined}
              transition={SPRINGS.snap}
              className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink px-4 py-2.5 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              {copy.reset}
            </motion.button>
            <AnimatePresence>
              {savedFlag && (
                <motion.span
                  initial={motionEnabled ? { opacity: 0, y: 6 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={motionEnabled ? { opacity: 0, y: 4 } : undefined}
                  transition={SPRINGS.panel}
                  role="status"
                  className="rounded-full bg-leaf text-chalk px-3 py-1 text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <CheckIcon />
                  <span>{authSession ? "Saved to your account." : copy.saved}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
