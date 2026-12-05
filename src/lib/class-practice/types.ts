// src/lib/class-practice/types.ts
// Class-by-class practice: original SabiMaths questions for every class from
// Primary 1 to SSS 3. Topic names and order follow Learn Africa's published
// teacher's guides where they exist (New Method Mathematics Primary 1; New
// Concept Mathematics JSS 1–3 and SS 1–3), with each book's chapters split
// into three terms in book order. Primary 2–6 follow the NERDC scheme of work.
// SSS Further Maths follows the chapter order of New Further Mathematics
// Project 1–3 (see further.ts). No textbook question is copied.
import type { BankItem, BoardWorking } from "@/lib/past-questions/types";
import type { ClassBand, WorldId } from "@/lib/progress-storage";

export type ClassLevel = "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "jss1" | "jss2" | "jss3" | "ss1" | "ss2" | "ss3";
export type Term = 1 | 2 | 3;

export const CLASS_LEVELS: readonly ClassLevel[] = ["p1", "p2", "p3", "p4", "p5", "p6", "jss1", "jss2", "jss3", "ss1", "ss2", "ss3"];

export const CLASS_LEVEL_META: Record<ClassLevel, { label: string; short: string; band: ClassBand }> = {
  p1: { label: "Primary 1", short: "P1", band: "p1_3" },
  p2: { label: "Primary 2", short: "P2", band: "p1_3" },
  p3: { label: "Primary 3", short: "P3", band: "p1_3" },
  p4: { label: "Primary 4", short: "P4", band: "p4_6" },
  p5: { label: "Primary 5", short: "P5", band: "p4_6" },
  p6: { label: "Primary 6", short: "P6", band: "p4_6" },
  jss1: { label: "JSS 1", short: "JSS1", band: "jss" },
  jss2: { label: "JSS 2", short: "JSS2", band: "jss" },
  jss3: { label: "JSS 3", short: "JSS3", band: "jss" },
  ss1: { label: "SSS 1", short: "SS1", band: "sss" },
  ss2: { label: "SSS 2", short: "SS2", band: "sss" },
  ss3: { label: "SSS 3", short: "SS3", band: "sss" },
};

export type ClassTrack = "core" | "further";

export type ClassQuestion = BankItem & {
  level: ClassLevel;
  term: Term;
  track: ClassTrack;
  /** The textbook section within the topic (chapter), when known. */
  section?: string;
};

/** Compact authoring form: t = topic, w = world, q = prompt, o = options (answer first unless a is set), a = answer index, s = steps, h = quick trick. */
export type Draft = {
  t: string;
  w: WorldId;
  q: string;
  o: readonly [string, string, string, string];
  a?: 0 | 1 | 2 | 3;
  s: readonly string[];
  h?: string;
  b?: BoardWorking;
};

export function build(
  level: ClassLevel,
  term: Term,
  drafts: readonly Draft[],
  track: ClassTrack = "core",
  /** Extra id tag for a second set in the same class and term, so ids stay unique. */
  tag = "",
): ClassQuestion[] {
  const prefix = track === "further" ? `${level}-fm` : level;
  return drafts.map((d, i) => ({
    id: `${prefix}-t${term}-${tag}${String(i + 1).padStart(2, "0")}`,
    level,
    term,
    track,
    topic: d.t,
    worldId: d.w,
    prompt: d.q,
    options: d.o,
    answerIndex: d.a ?? 0,
    steps: d.s,
    ...(d.h ? { tip: d.h } : {}),
    ...(d.b ? { board: d.b } : {}),
  }));
}
