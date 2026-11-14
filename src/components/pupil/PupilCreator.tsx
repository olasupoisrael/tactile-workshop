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
import { HAIRS, LAYER_IDS, type Hair, type Mood, type Pose } from "@/components/avatar/pivots";
import { MotionToggle } from "@/components/motion/MotionControls";
import { SPRINGS } from "@/config/motion";
import { SKINS, TOKENS, skinKey, v, type Skin, type Token } from "@/config/palette";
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
};

const toggleBase =
  "border-2 border-ink px-3 py-1.5 text-sm font-bold cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire";

export function PupilCreator({ showDevLink = false }: { showDevLink?: boolean }) {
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
  const previewPerson = buildPersonSpec(draft);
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
              PUPIL // DEVICE ONLY
            </p>
            <h1 className="font-display text-2xl sm:text-3xl tracking-tight">
              Make your character
            </h1>
            {/* TODO(voice): creator subtitle */}
            <p className="text-sm sm:text-base mt-0.5">
              Pick your look for the road. Stays on this phone only.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <MotionToggle compact />
            {showDevLink && (
              <Link
                href="/dev/parts"
                className="border-2 border-ink bg-chalk text-ink px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wide hover:bg-ink hover:text-danfo"
              >
                /dev/parts
              </Link>
            )}
          </div>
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
          {/* 1. Skin Tone (1-6) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span id="label-skin" className="font-display text-base">
                1. Skin tone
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

          {/* 2. Hairstyle (all 6) */}
          <div className="flex flex-col gap-2">
            <span id="label-hair" className="font-display text-base">
              2. Hairstyle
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

          {/* 3. Optional Headwear + Color */}
          <div className="flex flex-col gap-2.5">
            <span id="label-headwear" className="font-display text-base">
              3. Headwear (optional)
            </span>
            <ToggleGroup.Root
              type="single"
              aria-labelledby="label-headwear"
              value={draft.headwear ?? "none"}
              onValueChange={(val) => {
                if (val === "none") {
                  updateDraft({ headwear: undefined, headwearColor: undefined });
                } else if (val === "cap" || val === "hijab") {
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
                None
              </ToggleGroup.Item>
              {PUPIL_HEADWEARS.map((hw) => {
                const selected = draft.headwear === hw;
                return (
                  <ToggleGroup.Item
                    key={hw}
                    value={hw}
                    className={`${toggleBase} ${
                      selected ? "bg-ink text-danfo" : "bg-chalk text-ink hover:bg-danfo"
                    }`}
                  >
                    {HEADWEAR_LABELS[hw]}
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

          {/* 4. Optional Glasses */}
          <div className="flex flex-col gap-2">
            <span id="label-glasses" className="font-display text-base">
              4. Glasses (optional)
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
                No glasses
              </ToggleGroup.Item>
              <ToggleGroup.Item
                value="glasses"
                className={`${toggleBase} ${
                  draft.face === "glasses"
                    ? "bg-ink text-danfo"
                    : "bg-chalk text-ink hover:bg-danfo"
                }`}
              >
                Glasses
              </ToggleGroup.Item>
            </ToggleGroup.Root>
          </div>

          {/* 5. Uniform Colour (all 7 palette tokens) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2">
              <span id="label-uniform" className="font-display text-base">
                5. Uniform colour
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

          {/* 6. Nickname */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="pupil-nickname" className="font-display text-base">
                6. Nickname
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
              placeholder="e.g. Tunde"
              onChange={(e) =>
                updateDraft({
                  nickname: e.target.value.replace(/[\r\n\t]+/g, " ").slice(0, MAX_NICKNAME_LENGTH),
                })
              }
              className="w-full border-2 border-ink bg-chalk px-3 py-2 text-base font-bold text-ink placeholder:text-ink placeholder:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            />
            {/* TODO(voice): privacy reminder */}
            <p className="text-xs text-ink">
              Pick a nickname, not your real name. Saved on this phone only.
            </p>
          </div>

          {/* Actions + Saved Confirmation */}
          <div className="pt-2 border-t-2 border-ink flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="border-2 border-ink bg-danfo text-ink px-5 py-2.5 font-display text-base cursor-pointer hover:bg-ankara hover:text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              Save pupil
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="border-2 border-ink bg-chalk text-ink px-3.5 py-2.5 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-ink hover:text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
            >
              Reset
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
                Saved on this device.
              </motion.span>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}
