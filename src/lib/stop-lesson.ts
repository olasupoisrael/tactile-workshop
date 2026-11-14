// src/lib/stop-lesson.ts
// Shared types, stepper clamping, answer evaluation, and copy word-count guard
// reused across all Cast stops (Motor Park, Market, Football Field, Exam Hall).

import type { Mood, Pose } from "@/components/avatar/pivots";
import type { Language } from "@/lib/language-prefs";

export type LocalizedText = Record<Language, string>;

export type CastVoice = {
  readonly right: string;
  readonly wrong: string;
};

export type StepperLessonStage<Id extends string = string> = {
  readonly id: Id;
  readonly topic: LocalizedText;
  readonly stepLabel: LocalizedText;
  readonly introLine: LocalizedText;
  readonly question: LocalizedText;
  readonly idleGuide: LocalizedText;
  readonly kind: "stepper";
  readonly unit: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initialValue: number;
  readonly answer: number;
  readonly hintLow: LocalizedText;
  readonly hintHigh: LocalizedText;
  readonly summaryLine: LocalizedText;
  readonly hostPoseRight: Pose;
  readonly pupilPoseRight: Pose;
};

export type ChoiceOption = {
  readonly id: string;
  readonly label: LocalizedText;
  readonly detail: LocalizedText;
  readonly barPercent: number;
};

export type ChoiceLessonStage<Id extends string = string> = {
  readonly id: Id;
  readonly topic: LocalizedText;
  readonly stepLabel: LocalizedText;
  readonly introLine: LocalizedText;
  readonly question: LocalizedText;
  readonly idleGuide: LocalizedText;
  readonly kind: "choice";
  readonly options: readonly [ChoiceOption, ChoiceOption];
  readonly answer: string;
  readonly hintWrong: LocalizedText;
  readonly summaryLine: LocalizedText;
  readonly hostPoseRight: Pose;
  readonly pupilPoseRight: Pose;
};

export type LessonStage<Id extends string = string> =
  | StepperLessonStage<Id>
  | ChoiceLessonStage<Id>;

export type LessonOutcome = {
  status: "right" | "wrong";
  hostLine: string;
  hintLine?: string;
  summaryLine?: string;
  hostPose: Pose;
  hostMood: Mood;
  pupilPose: Pose;
  pupilMood: Mood;
};

export function clampLessonStepperValue<Id extends string>(
  stage: Pick<StepperLessonStage<Id>, "min" | "max" | "step" | "initialValue">,
  value: number,
): number {
  if (!Number.isFinite(value)) return stage.initialValue;
  const snapped = Math.round(value / stage.step) * stage.step;
  return Math.min(stage.max, Math.max(stage.min, snapped));
}

export function evaluateLessonStage<Id extends string>(
  stage: LessonStage<Id>,
  rawSubmission: number | string,
  voice: Record<Language, CastVoice>,
  lang: Language = "en",
): LessonOutcome {
  const lines = voice[lang];
  if (stage.kind === "stepper") {
    const guess = clampLessonStepperValue(stage, Number(rawSubmission));
    const delta = guess - stage.answer;
    if (delta === 0) {
      return {
        status: "right",
        hostLine: lines.right,
        summaryLine: stage.summaryLine[lang],
        hostPose: stage.hostPoseRight,
        hostMood: "happy",
        pupilPose: stage.pupilPoseRight,
        pupilMood: "happy",
      };
    }
    return {
      status: "wrong",
      hostLine: lines.wrong,
      hintLine: delta < 0 ? stage.hintLow[lang] : stage.hintHigh[lang],
      hostPose: "think",
      hostMood: "worried",
      pupilPose: "oops",
      pupilMood: "worried",
    };
  }

  if (String(rawSubmission) === stage.answer) {
    return {
      status: "right",
      hostLine: lines.right,
      summaryLine: stage.summaryLine[lang],
      hostPose: stage.hostPoseRight,
      hostMood: "happy",
      pupilPose: stage.pupilPoseRight,
      pupilMood: "happy",
    };
  }

  return {
    status: "wrong",
    hostLine: lines.wrong,
    hintLine: stage.hintWrong[lang],
    hostPose: "think",
    hostMood: "worried",
    pupilPose: "oops",
    pupilMood: "worried",
  };
}

export function countWords(line: string): number {
  const trimmed = line.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
