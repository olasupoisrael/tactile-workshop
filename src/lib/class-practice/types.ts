// src/lib/class-practice/types.ts
// Class-by-class practice: original SabiMaths questions for every class from
// Primary 1 to SSS 3, grouped by term and topic in the order of the NERDC
// Mathematics curriculum that Nigerian school books (including Learn Africa's
// New Method Mathematics for primary and New Concept Mathematics for
// secondary) are written to. No textbook question is copied.
import type { BankItem } from "@/lib/past-questions/types";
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

export type ClassQuestion = BankItem & { level: ClassLevel; term: Term };

/** Compact authoring form: t = topic, w = world, q = prompt, o = options (answer first unless a is set), a = answer index, s = steps. */
export type Draft = {
  t: string;
  w: WorldId;
  q: string;
  o: readonly [string, string, string, string];
  a?: 0 | 1 | 2 | 3;
  s: readonly string[];
};

export function build(level: ClassLevel, term: Term, drafts: readonly Draft[]): ClassQuestion[] {
  return drafts.map((d, i) => ({
    id: `${level}-t${term}-${String(i + 1).padStart(2, "0")}`,
    level,
    term,
    topic: d.t,
    worldId: d.w,
    prompt: d.q,
    options: d.o,
    answerIndex: d.a ?? 0,
    steps: d.s,
  }));
}
