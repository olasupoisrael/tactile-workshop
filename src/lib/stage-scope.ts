// src/lib/stage-scope.ts
// Which classes and exams a person sees. A learner who has picked a class sees
// only their own school stage (Primary, JSS or SSS) everywhere: Home, the
// Question Bank, Mock Exams and Study Pods. A parent sees the active child's
// stage, with an "All classes" switch. Teachers, and learners who haven't
// picked a class yet, see everything. Changing stage is a deliberate step
// (the class switcher), never a side effect of opening another class.
"use client";

import { useSyncExternalStore } from "react";
import type { ExamBoard } from "@/lib/past-questions/types";
import {
  BAND_TO_EXACT_LEVELS,
  CLASS_BANDS,
  EXACT_CLASS_LEVELS,
  useProgress,
  type ClassBand,
  type ExactClassLevel,
  type ProgressState,
} from "@/lib/progress-storage";
import { useRolePrefs, type UserRole } from "@/lib/role-prefs";

export type Stage = "primary" | "jss" | "sss";

export const STAGE_LABELS: Record<Stage, string> = { primary: "Primary", jss: "JSS", sss: "SSS" };

export const STAGE_BANDS: Record<Stage, readonly ClassBand[]> = {
  primary: ["p1_3", "p4_6"],
  jss: ["jss"],
  sss: ["sss"],
};

/** The exams each stage sits: Common Entrance after Primary, BECE after JSS 3, WAEC/NECO/JAMB after SSS 3. */
export const STAGE_EXAMS: Record<Stage, readonly ExamBoard[]> = {
  primary: ["common-entrance"],
  jss: ["bece"],
  sss: ["waec", "neco", "jamb"],
};

export function stageOfBand(band: ClassBand): Stage {
  return band === "jss" ? "jss" : band === "sss" ? "sss" : "primary";
}

export function stageOfLevel(level: ExactClassLevel): Stage {
  return level.startsWith("jss") ? "jss" : level.startsWith("ss") ? "sss" : "primary";
}

/** The person's own stage, or null when they should see every class. */
export function ownStage(role: UserRole, progress: Pick<ProgressState, "schoolPicked" | "classBand" | "exactLevel">): Stage | null {
  if (role === "teacher" || !progress.schoolPicked) return null;
  return progress.exactLevel ? stageOfLevel(progress.exactLevel) : stageOfBand(progress.classBand);
}

// A parent's "All classes" switch lasts for this visit only.
const ALL_KEY = "cast.allclasses.session";
const ALL_EVENT = "cast:allclasses-change";

function readShowAll(): boolean {
  try {
    return window.sessionStorage.getItem(ALL_KEY) === "1";
  } catch {
    return false;
  }
}

export function setShowAllClasses(on: boolean): void {
  try {
    if (on) window.sessionStorage.setItem(ALL_KEY, "1");
    else window.sessionStorage.removeItem(ALL_KEY);
  } catch {
    /* private mode: the switch just won't stick */
  }
  window.dispatchEvent(new Event(ALL_EVENT));
}

const noopSubscribe = () => () => {};

function subscribeShowAll(cb: () => void): () => void {
  window.addEventListener(ALL_EVENT, cb);
  return () => window.removeEventListener(ALL_EVENT, cb);
}

export type StageScope = {
  /** False on the server and before hydration, when the person's class isn't known yet. Hide class lists until true to avoid a flash. */
  ready: boolean;
  /** The stage being shown, or null when every class is shown. */
  stage: Stage | null;
  /** The person's own stage, even while a parent has "All classes" on. */
  own: Stage | null;
  /** Parents can switch between their child's stage and all classes. */
  canShowAll: boolean;
  showAll: boolean;
  bands: readonly ClassBand[];
  levels: readonly ExactClassLevel[];
  exams: readonly ExamBoard[] | null;
  inScope: (level: ExactClassLevel) => boolean;
  bandInScope: (band: ClassBand) => boolean;
};

export function scopeFor(own: Stage | null, role: UserRole, showAll: boolean, ready = true): StageScope {
  const canShowAll = role === "parent" && own !== null;
  const stage = canShowAll && showAll ? null : own;
  const bands = stage ? STAGE_BANDS[stage] : CLASS_BANDS;
  const levels = stage ? bands.flatMap((b) => BAND_TO_EXACT_LEVELS[b]) : EXACT_CLASS_LEVELS;
  return {
    ready,
    stage,
    own,
    canShowAll,
    showAll: canShowAll && showAll,
    bands,
    levels,
    exams: stage ? STAGE_EXAMS[stage] : null,
    inScope: (level) => levels.includes(level),
    bandInScope: (band) => bands.includes(band),
  };
}

export function useStageScope(): StageScope {
  const { role } = useRolePrefs();
  const progress = useProgress();
  const showAll = useSyncExternalStore(subscribeShowAll, readShowAll, () => false);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return scopeFor(ownStage(role, progress), role, showAll, ready);
}

/** Settings → "My class" fires this when Home is already open, to show the class switcher. */
export const OPEN_CLASS_SWITCHER_EVENT = "cast:open-class-switcher";
