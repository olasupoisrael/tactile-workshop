// src/components/pupil/PupilCreator.tsx
// Device-only pupil customizer ("Cast v0" Gate 2).
// Saves skin, hair, optional headwear/glasses, uniform colour, and nickname
// to localStorage only via src/lib/pupil-storage.ts.
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import {
  HAIRS,
  LAYER_IDS,
  PUPIL_GENDERS,
  type Hair,
  type Mood,
  type Pose,
  type PupilGender,
} from "@/components/avatar/pivots";
import { LanguageToggle } from "@/components/language/LanguageToggle";
import { MotionToggle } from "@/components/motion/MotionControls";
import { SPRINGS } from "@/config/motion";
import { SKINS, TOKENS, skinKey, v, type Skin, type Token } from "@/config/palette";
import { useLanguage, type Language } from "@/lib/language-prefs";
import {
  CLASS_BANDS,
  CLASS_BAND_META,
  setClassBand,
  useProgress,
  type ClassBand,
} from "@/lib/progress-storage";
import {
  DEFAULT_PUPIL_DRAFT,
  MAX_NICKNAME_LENGTH,
  PUPIL_HEADWEARS,
  buildPersonSpec,
  clearPupilDraft,
  savePupilDraft,
  usePupilDraft,
  type PupilDraft,
  type PupilHeadwear,
} from "@/lib/pupil-storage";

// TODO(voice): review all creator labels and helper copy with the voice guide.
const HAIR_LABELS: Record<Hair, string> = {
  "low-cut": "Low-cut",
  "short-natural": "Short natural",
  afro: "Afro",
  cornrows: "Cornrows",
  braids: "Braids",
  bald: "Bald",
};

const TOKEN_LABELS: Record<Token, string> = {
  adire: "Adire",
  danfo: "Danfo",
  ankara: "Ankara",
  laterite: "Laterite",
  leaf: "Leaf",
  chalk: "Chalk",
  ink: "Ink",
};

const HEADWEAR_LABELS: Record<PupilHeadwear, string> = {
  cap: "Cap",
  hijab: "Hijab",
  "hard-hat": "Hard hat",
};

const GENDER_LABELS: Record<PupilGender, Record<Language, { label: string; uniformNote: string }>> = {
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
    eyebrow: string;
    title: string;
    subtitle: string;
    home: string;
    motorPark: string;
    stepClassBand: string;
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
    nicknameHint: string;
    save: string;
    reset: string;
    saved: string;
  }
> = {
  en: {
    eyebrow: "MY PROFILE",
    title: "Your character & class",
    subtitle: "Pick your class level and look. Saved on this device only.",
    home: "Home",
    motorPark: "Motor Park",
    stepClassBand: "1. Class track",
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
    hardHatLock: "Unlock in Construction Site",
    nicknameHint: "Pick a nickname, not your real name. Saved on this device only.",
    save: "Save profile",
    reset: "Reset",
    saved: "Saved on this device.",
  },
  pcm: {
    eyebrow: "MY PERSON",
    title: "Your class & look",
    subtitle: "Choose your class and how you look. E save for dis device only.",
    home: "Home",
    motorPark: "Motor Park",
    stepClassBand: "1. Which class",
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
    hardHatLock: "Unlock for Site Workshop",
    nicknameHint: "Use nickname, no be real name. E save for dis device only.",
    save: "Save am",
    reset: "Start fresh",
    saved: "Don save for device.",
  },
};

const toggleBase =
  "border-2 border-ink px-3 py-1.5 text-sm font-bold cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire";

export function PupilCreator() {
  const lang = useLanguage();
  const copy = CREATOR_COPY[lang];
  const progress = useProgress();
  const savedDraft = usePupilDraft();
  const [localDraft, setLocalDraft] = useState<PupilDraft | null>(null);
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

  const stageBgClass =
    previewBg === "adire"
      ? "bg-adire text-chalk"
      : previewBg === "danfo"
        ? "bg-danfo text-ink"
        : "bg-chalk text-ink";

  return (
    <main className="min-h-screen bg-chalk text-ink">
      {/* Top Danfo Stripe Banner */}
      <header className="border-b-2 border-ink bg-danfo">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider">
              {copy.eyebrow}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl tracking-tight">
              {copy.title}
            </h1>
            {/* TODO(voice): creator subtitle */}
            <p className="text-sm sm:text-base mt-0.5">{copy.subtitle}</p>
          </div>
          <nav aria-label="Character page navigation" className="flex flex-wrap items-center gap-2">
            <LanguageToggle compact />
            <MotionToggle compact />
            <Link
              href="/motor-park"
              className="border-2 border-ink bg-ink text-danfo px-3 py-1.5 font-mono text-xs font-bold uppercase hover:bg-adire hover:text-chalk"
            >
              {copy.motorPark}
            </Link>
            <Link
              href="/"
              className="border-2 border-ink bg-chalk text-ink px-3 py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
            >
              {copy.home}
            </Link>
          </nav>
        </div>
        <div className="h-2 bg-ink" />
        <div className="h-1 bg-danfo" />
        <div className="h-1 bg-ink" />
      </header>

      <div className="mx-auto max-w-5xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-6 items-start">
        {/* Left Column: Live Animated Avatar Stage */}
        <section
          aria-label="Character preview"
          className="border-2 border-ink bg-chalk flex flex-col lg:sticky lg:top-6"
        >
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b-2 border-ink bg-chalk">
            <span className="font-display text-sm sm:text-base truncate">
              {previewPerson.name}
            </span>
            <ToggleGroup.Root
              type="single"
              aria-label="Preview background"
              value={previewBg}
              onValueChange={(val) => {
                if (val === "chalk" || val === "adire" || val === "danfo") {
                  setPreviewBg(val);
                }
              }}
              className="flex items-center gap-1"
            >
              {(["chalk", "adire", "danfo"] as const).map((bg) => (
                <ToggleGroup.Item
                  key={bg}
                  value={bg}
                  className={`border-2 border-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase cursor-pointer ${
                    previewBg === bg ? "bg-ink text-danfo" : "bg-chalk text-ink"
                  }`}
                >
                  {bg}
                </ToggleGroup.Item>
              ))}
            </ToggleGroup.Root>
          </div>

          <div
            className={`relative flex flex-col items-center justify-center py-6 px-4 min-h-[280px] sm:min-h-[340px] ${stageBgClass}`}
            data-testid="pupil-stage"
            data-layers={LAYER_IDS.length}
          >
            <Avatar person={previewPerson} pose={pose} mood={mood} height={240} />
          </div>

          <div className="border-t-2 border-ink px-3 py-2 bg-chalk flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span>
              POSE: <strong>{pose}</strong> · MOOD: <strong>{mood}</strong>
            </span>
            <span>
              {draft.skin === DEFAULT_PUPIL_DRAFT.skin && !savedDraft.nickname && !hasUnsavedChanges
                ? "DEFAULT"
                : hasUnsavedChanges
                  ? "UNSAVED"
                  : "SAVED LOCAL"}
            </span>
          </div>
        </section>

        {/* Right Column: Controls Form */}
        <form
          onSubmit={handleSave}
          className="border-2 border-ink bg-chalk p-4 sm:p-5 flex flex-col gap-5"
        >
          {/* 1. Class Track (Primary vs Secondary proportions & curriculum tier) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span id="label-class-band" className="font-display text-base">
                {copy.stepClassBand}
              </span>
              <span className="font-mono text-xs">{bandMeta.track[lang]}</span>
            </div>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="label-class-band"
              value={progress.classBand}
              onValueChange={(val) => {
                if ((CLASS_BANDS as readonly string[]).includes(val)) {
                  setClassBand(val as ClassBand);
                  setPose("cheer");
                  setMood("happy");
                }
              }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              {CLASS_BANDS.map((bandId) => {
                const selected = progress.classBand === bandId;
                const meta = CLASS_BAND_META[bandId];
                return (
                  <ToggleGroup.Item
                    key={bandId}
                    value={bandId}
                    data-testid={`band-${bandId}`}
                    className={`${toggleBase} flex flex-col items-start gap-0.5 text-left ${
                      selected ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                    }`}
                  >
                    <span className="font-display text-sm">{meta.short}</span>
                    <span className="font-mono text-[10px] uppercase">
                      {meta.avatarSize === "adult" ? "Secondary" : "Primary"}
                    </span>
                  </ToggleGroup.Item>
                );
              })}
            </ToggleGroup.Root>
          </div>

          {/* 2. Boy or Girl + uniform silhouette */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span id="label-gender" className="font-display text-base">
                {copy.stepGender}
              </span>
              <span className="font-mono text-xs">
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
                    className={`${toggleBase} flex items-center justify-between ${
                      selected ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                    }`}
                  >
                    <span>{GENDER_LABELS[g][lang].label}</span>
                    <span className="font-mono text-[11px] font-bold uppercase">
                      {g === "girl" ? "Skirt" : "Shorts"}
                    </span>
                  </ToggleGroup.Item>
                );
              })}
            </ToggleGroup.Root>
          </div>

          {/* 2. Skin Tone (1-6) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span id="label-skin" className="font-display text-base">
                {copy.stepSkin}
              </span>
              <span className="font-mono text-xs">Skin {draft.skin} of 6</span>
            </div>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="label-skin"
              value={String(draft.skin)}
              onValueChange={(val) => {
                const parsed = Number(val) as Skin;
                if (SKINS.includes(parsed)) updateDraft({ skin: parsed });
              }}
              className="grid grid-cols-6 gap-2"
            >
              {SKINS.map((s) => {
                const selected = draft.skin === s;
                return (
                  <ToggleGroup.Item
                    key={s}
                    value={String(s)}
                    aria-label={`Skin ${s}`}
                    className={`h-11 border-2 border-ink flex items-center justify-center font-mono text-xs font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
                      selected ? "ring-2 ring-ink ring-offset-2 ring-offset-chalk" : ""
                    }`}
                    style={{ backgroundColor: v(skinKey(s)) }}
                  >
                    <span
                      className={`px-1.5 py-0.5 ${
                        selected ? "bg-ink text-danfo" : "bg-chalk text-ink"
                      }`}
                    >
                      {s}
                    </span>
                  </ToggleGroup.Item>
                );
              })}
            </ToggleGroup.Root>
          </div>

          {/* 3. Hairstyle (all 6) */}
          <div className="flex flex-col gap-2">
            <span id="label-hair" className="font-display text-base">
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
              className="grid grid-cols-2 sm:grid-cols-3 gap-2"
            >
              {HAIRS.map((hair) => {
                const selected = draft.hair === hair;
                return (
                  <ToggleGroup.Item
                    key={hair}
                    value={hair}
                    className={`${toggleBase} text-left ${
                      selected ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                    }`}
                  >
                    {HAIR_LABELS[hair]}
                  </ToggleGroup.Item>
                );
              })}
            </ToggleGroup.Root>
          </div>

          {/* 4. Optional Headwear + Color */}
          <div className="flex flex-col gap-2.5">
            <span id="label-headwear" className="font-display text-base">
              {copy.stepHeadwear}
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="label-headwear"
              value={draft.headwear ?? "none"}
              onValueChange={(val) => {
                if (val === "none") {
                  updateDraft({ headwear: undefined, headwearColor: undefined });
                } else if (
                  val === "cap" ||
                  val === "hijab" ||
                  (val === "hard-hat" && hardHatUnlocked)
                ) {
                  updateDraft({
                    headwear: val,
                    headwearColor: draft.headwearColor ?? "danfo",
                  });
                }
              }}
              className="flex flex-wrap gap-2"
            >
              <ToggleGroup.Item
                value="none"
                className={`${toggleBase} ${
                  !draft.headwear ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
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
                    className={`${toggleBase} ${
                      locked
                        ? "bg-chalk text-ink opacity-50 cursor-not-allowed"
                        : selected
                          ? "bg-ink text-danfo"
                          : "bg-chalk text-ink hover:bg-danfo"
                    }`}
                  >
                    {HEADWEAR_LABELS[hw]}
                    {locked ? " (Locked)" : ""}
                  </ToggleGroup.Item>
                );
              })}
            </ToggleGroup.Root>

            {draft.headwear && (
              <div className="pl-3 border-l-4 border-ink flex flex-col gap-1.5">
                <span id="label-hw-color" className="font-mono text-xs font-bold uppercase">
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
                        className={`px-2 py-1 border-2 border-ink font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          selected ? "bg-ink text-danfo" : "bg-chalk text-ink"
                        }`}
                      >
                        <span
                          className="inline-block w-3.5 h-3.5 border border-ink"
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

          {/* 5. Optional Glasses */}
          <div className="flex flex-col gap-2">
            <span id="label-glasses" className="font-display text-base">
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
                className={`${toggleBase} ${
                  draft.face !== "glasses"
                    ? "bg-ink text-danfo"
                    : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                {copy.noGlasses}
              </ToggleGroup.Item>
              <ToggleGroup.Item
                value="glasses"
                className={`${toggleBase} ${
                  draft.face === "glasses"
                    ? "bg-ink text-danfo"
                    : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                {copy.glasses}
              </ToggleGroup.Item>
            </ToggleGroup.Root>
          </div>

          {/* 6. Uniform Colour (all 7 palette tokens) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span id="label-uniform" className="font-display text-base">
                {copy.stepUniform}
              </span>
              <span className="font-mono text-xs">{TOKEN_LABELS[draft.outfitColor]}</span>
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
                    className={`border-2 border-ink px-2.5 py-1.5 font-mono text-xs font-bold flex items-center gap-2 cursor-pointer ${
                      selected
                        ? "bg-ink text-danfo ring-2 ring-ink ring-offset-2 ring-offset-chalk"
                        : "bg-chalk text-ink hover:bg-danfo"
                    }`}
                  >
                    <span
                      className="inline-block w-4 h-4 border-2 border-ink"
                      style={{ backgroundColor: v(tok) }}
                      aria-hidden="true"
                    />
                    {TOKEN_LABELS[tok]}
                  </ToggleGroup.Item>
                );
              })}
            </ToggleGroup.Root>
          </div>

          {/* 7. Nickname */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="pupil-nickname" className="font-display text-base">
                {copy.stepNickname}
              </label>
              <span className="font-mono text-xs">
                {draft.nickname.length}/{MAX_NICKNAME_LENGTH}
              </span>
            </div>
            <input
              id="pupil-nickname"
              type="text"
              value={draft.nickname}
              maxLength={MAX_NICKNAME_LENGTH}
              autoComplete="off"
              spellCheck={false}
              placeholder={draft.gender === "girl" ? "e.g. Zainab" : "e.g. Tunde"}
              onChange={(e) =>
                updateDraft({
                  nickname: e.target.value.replace(/[\r\n\t]+/g, " ").slice(0, MAX_NICKNAME_LENGTH),
                })
              }
              className="w-full border-2 border-ink bg-chalk px-3 py-2 text-base font-bold text-ink placeholder:text-ink placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            />
            {/* TODO(voice): privacy reminder */}
            <p className="text-xs text-ink">{copy.nicknameHint}</p>
          </div>

          {/* Actions + Saved Confirmation */}
          <div className="pt-2 border-t-2 border-ink flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="border-2 border-ink bg-danfo text-ink px-5 py-2.5 font-display text-base cursor-pointer hover:bg-ankara hover:text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              {copy.save}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="border-2 border-ink bg-chalk text-ink px-3.5 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              {copy.reset}
            </button>
            {savedFlag && (
              <motion.span
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRINGS.panel}
                role="status"
                className="bg-leaf text-chalk border-2 border-ink px-3 py-1 font-mono text-xs font-bold uppercase"
              >
                {/* TODO(voice): device save feedback */}
                {copy.saved}
              </motion.span>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
