// src/components/stops/StopLessonScene.tsx
// Shared interactive Primary 1-3 scene shell used across all Cast stops
// (Motor Park, Market & Kitchen, Football Field, Exam Hall).
// Keeps bilingual (English default + Nigerian Pidgin) controls, springs motion,
// device-saved pupil avatar, and responsive phone/desktop ergonomics unified.
"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Avatar } from "@/components/avatar/Avatar";
import type { NamedPersonId } from "@/components/avatar/people";
import { LanguageToggle } from "@/components/language/LanguageToggle";
import { MotionToggle } from "@/components/motion/MotionControls";
import { SPRINGS } from "@/config/motion";
import { useLanguage, type Language } from "@/lib/language-prefs";
import { usePupilPerson } from "@/lib/pupil-storage";
import {
  clampLessonStepperValue,
  evaluateLessonStage,
  type CastVoice,
  type ChoiceLessonStage,
  type LessonOutcome,
  type LessonStage,
  type StepperLessonStage,
} from "@/lib/stop-lesson";

export type StopSceneCopy = {
  readonly eyebrow: string;
  readonly title: string;
  readonly hostLabel: string;
  readonly hostTag: string;
  readonly stageTitle: string;
  readonly stageMeta: string;
  readonly doneTitle: string;
  readonly doneStats: string;
  readonly doneNote?: string;
};

export type StopSceneProps<Id extends string = string> = {
  hostWho: NamedPersonId;
  stages: readonly LessonStage<Id>[];
  voice: Record<Language, CastVoice>;
  copy: Record<Language, StopSceneCopy>;
  renderAid: (stage: LessonStage<Id>, lang: Language) => ReactNode;
  isDev?: boolean;
  /** Tailwind background + text token pair for top header bar. */
  headerClassName?: string;
  /** Tailwind background token for decorative center trim band under header. */
  stripeAccentClassName?: string;
  /** Tailwind background + text token pair for the top strip of the stage board. */
  stageBarClassName?: string;
  /** Tailwind background + text token pair for host nameplate pill under avatar. */
  hostBadgeClassName?: string;
  /** Hide comparison bar track on non-magnitude choice questions (e.g. place value). */
  hideChoiceBars?: boolean;
  /** Optional stage override testids so existing route selectors remain stable. */
  castTestId?: string;
  speechTestId?: string;
  stripTestId?: string;
};

const SHARED_BUTTONS: Record<
  Language,
  {
    editPupil: string;
    home: string;
    checkAnswer: string;
    nextStop: string;
    rideAgain: string;
    reset: string;
    stageAria: string;
    controlsAria: string;
  }
> = {
  en: {
    editPupil: "Edit pupil",
    home: "Home",
    checkAnswer: "Check answer",
    nextStop: "Next stop ->",
    rideAgain: "Play again",
    reset: "Reset",
    stageAria: "Lesson stage",
    controlsAria: "Lesson controls",
  },
  pcm: {
    editPupil: "Change pupil",
    home: "Home",
    checkAnswer: "Check answer",
    nextStop: "Next stop ->",
    rideAgain: "Play again",
    reset: "Start fresh",
    stageAria: "Lesson stage",
    controlsAria: "Lesson controls",
  },
};

function buildInitialStepValues<Id extends string>(
  stages: readonly LessonStage<Id>[],
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of stages) {
    if (s.kind === "stepper") {
      out[s.id] = s.initialValue;
    }
  }
  return out;
}

function buildInitialChoiceValues<Id extends string>(
  stages: readonly LessonStage<Id>[],
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of stages) {
    if (s.kind === "choice") {
      // Default selection to second option so learner actively compares before checking.
      out[s.id] = s.options[1].id;
    }
  }
  return out;
}

export function StopLessonScene<Id extends string>({
  hostWho,
  stages,
  voice,
  copy,
  renderAid,
  isDev = false,
  headerClassName = "bg-danfo text-ink",
  stripeAccentClassName = "bg-danfo",
  stageBarClassName = "bg-adire text-chalk",
  hostBadgeClassName = "bg-danfo text-ink",
  hideChoiceBars = false,
  castTestId = "stop-cast",
  speechTestId = "host-speech",
  stripTestId = "stage-aid-strip",
}: StopSceneProps<Id>) {
  const lang = useLanguage();
  const ui = copy[lang];
  const btns = SHARED_BUTTONS[lang];
  const pupil = usePupilPerson();

  const [stageIdx, setStageIdx] = useState(0);
  const [stepValues, setStepValues] = useState<Record<string, number>>(() =>
    buildInitialStepValues(stages),
  );
  const [choiceValues, setChoiceValues] = useState<Record<string, string>>(() =>
    buildInitialChoiceValues(stages),
  );
  const [lastSubmission, setLastSubmission] = useState<{
    stageId: Id;
    status: "right" | "wrong";
  } | null>(null);
  const [tripDone, setTripDone] = useState(false);

  const stage = stages[stageIdx];
  const currentStepperVal =
    stage.kind === "stepper" ? (stepValues[stage.id] ?? stage.initialValue) : 0;
  const currentChoiceVal =
    stage.kind === "choice" ? (choiceValues[stage.id] ?? stage.options[1].id) : "";

  // Derive outcome live for the active language so switching English <-> Pidgin
  // translates dialogue and hints immediately without losing progress.
  const outcome: LessonOutcome | null =
    lastSubmission && lastSubmission.stageId === stage.id
      ? evaluateLessonStage(
          stage,
          stage.kind === "stepper" ? currentStepperVal : currentChoiceVal,
          voice,
          lang,
        )
      : null;

  const hostPose = tripDone ? "cheer" : (outcome?.hostPose ?? "idle");
  const hostMood = tripDone ? "happy" : (outcome?.hostMood ?? "neutral");
  const pupilPose = tripDone ? "jump" : (outcome?.pupilPose ?? "idle");
  const pupilMood = tripDone ? "happy" : (outcome?.pupilMood ?? "neutral");

  const speechLine = outcome ? outcome.hostLine : stage.introLine[lang];
  const speechTone =
    outcome?.status === "right"
      ? "bg-chalk text-ink border-t-8 border-t-leaf"
      : outcome?.status === "wrong"
        ? "bg-chalk text-ink border-l-8 border-l-laterite"
        : "bg-danfo text-ink";

  function adjustStepper(st: StepperLessonStage<Id>, delta: number) {
    setLastSubmission(null);
    setStepValues((prev) => ({
      ...prev,
      [st.id]: clampLessonStepperValue(st, (prev[st.id] ?? st.initialValue) + delta),
    }));
  }

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    const submission = stage.kind === "stepper" ? currentStepperVal : currentChoiceVal;
    const res = evaluateLessonStage(stage, submission, voice, lang);
    setLastSubmission({ stageId: stage.id, status: res.status });
    if (res.status === "right" && stageIdx === stages.length - 1) {
      setTripDone(true);
    }
  }

  function handleNextStage() {
    if (stageIdx < stages.length - 1) {
      setStageIdx((i) => i + 1);
      setLastSubmission(null);
    }
  }

  function handleRestart() {
    setStageIdx(0);
    setStepValues(buildInitialStepValues(stages));
    setChoiceValues(buildInitialChoiceValues(stages));
    setLastSubmission(null);
    setTripDone(false);
  }

  return (
    <main className="min-h-screen bg-chalk text-ink flex flex-col">
      {/* Cast Scene Header Banner */}
      <header className={`border-b-2 border-ink ${headerClassName}`}>
        <div className="mx-auto max-w-5xl px-3 py-2.5 sm:px-6 sm:py-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div>
            <p className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider">
              {ui.eyebrow}
            </p>
            {/* TODO(voice): confirm route/scene title with curriculum author */}
            <h1 className="font-display text-xl sm:text-3xl tracking-tight">
              {ui.title}
            </h1>
          </div>

          <nav aria-label="Scene navigation" className="flex flex-wrap items-center gap-2">
            <LanguageToggle compact />
            <MotionToggle compact />
            <Link
              href="/pupil"
              className="border-2 border-ink bg-chalk text-ink px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
            >
              {btns.editPupil}
            </Link>
            <Link
              href="/"
              className="border-2 border-ink bg-chalk text-ink px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
            >
              {btns.home}
            </Link>
          </nav>
        </div>
        <div className="h-2 bg-ink" />
        <div className={`h-1 ${stripeAccentClassName}`} />
        <div className="h-1 bg-ink" />
      </header>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-5xl p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.12fr_0.88fr] gap-3 sm:gap-6 items-start">
        {/* Stage Column */}
        <section
          aria-label={btns.stageAria}
          className="border-2 border-ink bg-chalk flex flex-col"
        >
          {/* Scene Strip + Dev-only Unverified Flags */}
          <div
            className={`${stageBarClassName} border-b-2 border-ink px-3 py-2 flex flex-wrap items-center justify-between gap-2`}
          >
            <div className="flex items-center gap-2">
              <span className="font-display text-sm sm:text-base tracking-wide">
                {ui.stageTitle}
              </span>
              {isDev && (
                <span className="border border-danfo text-danfo px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                  UNVERIFIED
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold">
              <span>{ui.stageMeta}</span>
              {isDev && (
                <span className="bg-danfo text-ink px-1.5 py-0.5 text-[10px] uppercase">
                  TODO(verify)
                </span>
              )}
            </div>
          </div>

          {/* Step-specific Interactive Visual Aid */}
          <div
            data-testid={stripTestId}
            className="border-b-2 border-ink bg-chalk px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
          >
            {renderAid(stage, lang)}
          </div>

          {/* Host Speech Bubble */}
          <div className="p-2.5 sm:p-5 pb-0">
            <motion.div
              key={`${stage.id}-${outcome?.status ?? "intro"}-${speechLine}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={SPRINGS.panel}
              data-testid={speechTestId}
              className={`border-2 border-ink p-2.5 sm:p-4 max-w-md ${speechTone}`}
            >
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider mb-0.5 sm:mb-1">
                {ui.hostLabel}
              </p>
              <p className="font-display text-sm sm:text-lg leading-snug">
                {speechLine}
              </p>
              {outcome?.hintLine && (
                <p className="text-sm font-bold mt-1">{outcome.hintLine}</p>
              )}
            </motion.div>
          </div>

          {/* Two Characters Standing Together (remain mounted for smooth springs) */}
          <div
            data-testid={castTestId}
            className="flex items-end justify-around gap-2 sm:gap-6 px-3 sm:px-6 pt-1.5 pb-1 sm:pt-4 sm:pb-2"
          >
            <div className="flex flex-col items-center gap-1">
              <Avatar
                who={hostWho}
                pose={hostPose}
                mood={hostMood}
                height={240}
                className="h-[132px] w-auto sm:h-[236px]"
              />
              <span
                className={`border-2 border-ink ${hostBadgeClassName} px-2 py-0.5 font-mono text-[11px] font-bold uppercase`}
              >
                {ui.hostTag}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <Avatar
                person={pupil}
                pose={pupilPose}
                mood={pupilMood}
                height={240}
                className="h-[132px] w-auto sm:h-[236px]"
              />
              <span className="border-2 border-ink bg-chalk text-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase max-w-[140px] truncate">
                {pupil.name}
              </span>
            </div>
          </div>

          {/* Ground Strip */}
          <div className="h-3 bg-ink" />
          <div className={`h-1.5 ${stripeAccentClassName} border-t border-ink`} />
        </section>

        {/* Controls / Lesson Column */}
        <section
          aria-label={btns.controlsAria}
          className="border-2 border-ink bg-chalk p-3 sm:p-5 flex flex-col gap-3 sm:gap-4"
        >
          {/* Progress Dots */}
          <div className="flex items-center justify-between gap-2">
            <span
              data-testid="step-label"
              className="font-mono text-xs font-bold uppercase tracking-wider text-adire"
            >
              {stage.stepLabel[lang]}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {stages.map((s, idx) => (
                <span
                  key={s.id}
                  className={`h-2.5 w-5 border border-ink ${
                    idx < stageIdx
                      ? "bg-leaf"
                      : idx === stageIdx
                        ? "bg-danfo"
                        : "bg-chalk"
                  }`}
                />
              ))}
            </div>
          </div>

          <h2
            data-testid="stage-question"
            className="font-display text-lg sm:text-2xl leading-snug"
          >
            {stage.question[lang]}
          </h2>

          {/* Interactive Stage Controls */}
          <form onSubmit={handleCheck} className="flex flex-col gap-3 sm:gap-4">
            {stage.kind === "stepper" ? (
              <div className="flex items-stretch border-2 border-ink bg-chalk">
                <button
                  type="button"
                  aria-label={`Decrease ${stage.topic[lang]}`}
                  disabled={tripDone || currentStepperVal <= stage.min}
                  onClick={() => adjustStepper(stage, -stage.step)}
                  className="w-14 sm:w-16 border-r-2 border-ink bg-chalk text-ink font-display text-2xl cursor-pointer hover:bg-danfo disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
                >
                  -
                </button>
                <div className="flex-1 py-2.5 sm:py-3 px-3 flex items-baseline justify-center gap-2 bg-danfo">
                  <span
                    data-testid="answer-value"
                    className="font-display text-3xl sm:text-4xl leading-none tabular-nums"
                  >
                    {currentStepperVal}
                  </span>
                  <span className="font-mono text-sm font-bold">{stage.unit}</span>
                </div>
                <button
                  type="button"
                  aria-label={`Increase ${stage.topic[lang]}`}
                  disabled={tripDone || currentStepperVal >= stage.max}
                  onClick={() => adjustStepper(stage, stage.step)}
                  className="w-14 sm:w-16 border-l-2 border-ink bg-chalk text-ink font-display text-2xl cursor-pointer hover:bg-danfo disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
                >
                  +
                </button>
              </div>
            ) : (
              <ChoiceComparison
                stage={stage}
                lang={lang}
                selected={currentChoiceVal}
                disabled={tripDone}
                hideBars={hideChoiceBars}
                onSelect={(val) => {
                  setLastSubmission(null);
                  setChoiceValues((prev) => ({ ...prev, [stage.id]: val }));
                }}
              />
            )}

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {outcome?.status === "right" && stageIdx < stages.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="flex-1 min-w-[160px] border-2 border-ink bg-leaf text-chalk px-5 py-2.5 sm:py-3 font-display text-base cursor-pointer hover:bg-ink hover:text-danfo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
                >
                  {btns.nextStop}
                </button>
              ) : !tripDone ? (
                <button
                  type="submit"
                  className="flex-1 min-w-[160px] border-2 border-ink bg-ink text-danfo px-5 py-2.5 sm:py-3 font-display text-base cursor-pointer hover:bg-adire hover:text-chalk focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
                >
                  {btns.checkAnswer}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 min-w-[160px] border-2 border-ink bg-danfo text-ink px-5 py-2.5 sm:py-3 font-display text-base cursor-pointer hover:bg-ink hover:text-danfo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
                >
                  {btns.rideAgain}
                </button>
              )}

              <button
                type="button"
                onClick={handleRestart}
                className="border-2 border-ink bg-chalk text-ink px-4 py-2.5 sm:py-3 font-mono text-xs font-bold uppercase cursor-pointer hover:bg-danfo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
              >
                {btns.reset}
              </button>
            </div>
          </form>

          {/* Step Guidance / Result Panel */}
          <motion.div
            key={`${stage.id}-${outcome?.status ?? "idle"}-${tripDone ? "done" : "open"}-${lang}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRINGS.panel}
            data-testid="result-panel"
            aria-live="polite"
            className={`border-2 border-ink p-3 sm:p-4 ${
              outcome?.status === "right"
                ? "bg-chalk text-ink border-t-8 border-t-leaf"
                : outcome?.status === "wrong"
                  ? "bg-chalk text-ink border-l-8 border-l-laterite"
                  : "bg-chalk text-ink"
            }`}
          >
            {tripDone ? (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-base">{ui.doneTitle}</span>
                  {isDev && (
                    <span className="border-2 border-leaf bg-chalk text-ink px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                      UNVERIFIED
                    </span>
                  )}
                </div>
                <p className="font-mono text-xs font-bold">{ui.doneStats}</p>
                {ui.doneNote && <p className="text-sm font-bold">{ui.doneNote}</p>}
              </div>
            ) : outcome?.status === "right" ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-base">{outcome.summaryLine}</span>
                {isDev && (
                  <span className="border-2 border-leaf bg-chalk text-ink px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                    UNVERIFIED
                  </span>
                )}
              </div>
            ) : outcome?.status === "wrong" ? (
              <div className="flex flex-col gap-1">
                <p className="font-display text-base">{outcome.hostLine}</p>
                {outcome.hintLine && <p className="text-sm font-bold">{outcome.hintLine}</p>}
              </div>
            ) : (
              <p className="text-sm font-bold">{stage.idleGuide[lang]}</p>
            )}
          </motion.div>
        </section>
      </div>
    </main>
  );
}

function ChoiceComparison<Id extends string>({
  stage,
  lang,
  selected,
  disabled,
  hideBars,
  onSelect,
}: {
  stage: ChoiceLessonStage<Id>;
  lang: Language;
  selected: string;
  disabled: boolean;
  hideBars: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="flex flex-col gap-2.5"
      role="radiogroup"
      aria-label={stage.question[lang]}
    >
      {stage.options.map((opt, idx) => {
        const active = selected === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onSelect(opt.id)}
            className={`border-2 border-ink p-3 text-left flex flex-col gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
              active ? "bg-danfo text-ink" : "bg-chalk text-ink hover:bg-danfo"
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-base">{opt.label[lang]}</span>
              <span className="font-mono text-xs font-bold">{opt.detail[lang]}</span>
            </div>
            {!hideBars && (
              <div className="w-full h-3 border border-ink bg-chalk">
                <div
                  className={`h-full ${idx === 0 ? "bg-leaf" : "bg-laterite"}`}
                  style={{ width: `${opt.barPercent}%` }}
                />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
