// src/lib/curriculum/types.ts
// Core contracts for the adaptive procedural NERDC curriculum across all
// 8 Nigerian cast worlds and 4 class bands (Primary 1-3, 4-6, JSS 1-3, SSS 1-3).

import type { NamedPersonId } from "@/components/avatar/people";
import type { Language } from "@/lib/language-prefs";
import type { BoardWorking } from "@/lib/past-questions/types";
import type { ClassBand, WorldId } from "@/lib/progress-storage";

export type BilingualText = Record<Language, string>;
export type MathTrack = "core" | "further";

export type VisualDiagramSpec =
  | {
      kind: "route-strip";
      stops: readonly string[];
      kmMarks?: readonly string[];
      activeIndex: number;
      speedLabel?: string;
    }
  | {
      kind: "coord-grid";
      p1: readonly [number, number];
      p2: readonly [number, number];
    }
  | {
      kind: "market-crate";
      items: readonly {
        label: BilingualText;
        value: string;
        accent: "danfo" | "leaf" | "ankara" | "laterite" | "adire";
      }[];
    }
  | {
      kind: "bar-chart";
      bars: readonly { label: string; value: number }[];
      unit: string;
    }
  | {
      kind: "shape-measure";
      shape:
        | "rectangle"
        | "right-triangle"
        | "angle-line"
        | "circle-chord"
        | "bearing"
        | "cylinder"
        | "cone"
        | "sphere"
        | "sector";
      labels: readonly string[];
      angleArc?: string;
    }
  | {
      kind: "place-blocks";
      hundreds?: number;
      tens: number;
      ones: number;
    }
  | {
      kind: "venn-2";
      setALabel: string;
      setBLabel: string;
      onlyA: string | number;
      both: string | number;
      onlyB: string | number;
      outside?: string | number;
    }
  | {
      kind: "matrix-2x2";
      a: number;
      b: number;
      c: number;
      d: number;
    }
  | {
      kind: "sequence-tiles";
      terms: readonly (string | number)[];
    }
  | {
      kind: "vector-grid";
      vectors: readonly {
        label: string;
        dx: number;
        dy: number;
        accent: "danfo" | "ankara" | "leaf" | "adire";
      }[];
    }
  | {
      kind: "calculus-curve";
      fnLabel: string;
      mode: "tangent" | "area" | "turning-point";
      xStart: number;
      xEnd: number;
      highlightX?: number;
      note?: string;
    }
  | {
      kind: "force-diagram";
      bodyLabel: string;
      leftForce?: string;
      rightForce?: string;
      upLabel?: string;
      accelLabel?: string;
    };

export type ChoiceOption = {
  id: string;
  text: BilingualText;
};

export type InteractionPayload =
  | {
      kind: "naira-tray";
      targetNaira: number;
      denominations: readonly number[];
    }
  | {
      kind: "fraction-tray";
      totalCells: number;
      targetShaded: number;
      columns: number;
      itemLabel: BilingualText;
    }
  | {
      kind: "balance-scale";
      coeffLeft: number;
      fixedLeft: number;
      variableLabel: string;
      fixedRight: number;
      startGuess: number;
      minGuess: number;
      maxGuess: number;
      step: number;
      answer: number;
      unit?: string;
    }
  | {
      kind: "binary-switches";
      bits: readonly number[];
      targetDecimal: number;
    }
  | {
      kind: "choice";
      options: readonly ChoiceOption[];
      correctId: string;
    }
  | {
      kind: "keypad";
      answer: string;
      unit?: string;
      allowNegative?: boolean;
      allowDecimal?: boolean;
      allowFraction?: boolean;
    };

export type GeneratedProblem = {
  instanceId: string;
  worldId: WorldId;
  hostId: NamedPersonId;
  band: ClassBand;
  track?: MathTrack;
  topicId: string;
  nerdcTag: string;
  topicLabel: BilingualText;
  prompt: BilingualText;
  hint: BilingualText;
  workingSteps: Record<Language, readonly string[]>;
  rightReaction: BilingualText;
  wrongReaction: BilingualText;
  diagram?: VisualDiagramSpec;
  board?: BoardWorking;
  interaction: InteractionPayload;
  displayAnswer: string;
};

export type WorldTopicMeta = {
  id: string;
  label: BilingualText;
  track?: MathTrack;
};

export type WorldMeta = {
  id: WorldId;
  route: `/${WorldId}`;
  hostId: NamedPersonId;
  title: BilingualText;
  tagline: BilingualText;
  accentToken: "danfo" | "laterite" | "leaf" | "ankara" | "adire" | "ink";
  bandTopics: Record<ClassBand, readonly WorldTopicMeta[]>;
};

export type Rng = {
  next: () => number;
  int: (min: number, max: number) => number;
  pick: <T>(arr: readonly T[]) => T;
  shuffle: <T>(arr: readonly T[]) => T[];
};

export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  if (state === 0) state = 0x6d2b79f5;

  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number): number => {
    return Math.floor(next() * (max - min + 1)) + min;
  };

  const pick = <T>(arr: readonly T[]): T => {
    return arr[Math.floor(next() * arr.length)]!;
  };

  const shuffle = <T>(arr: readonly T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
    }
    return copy;
  };

  return { next, int, pick, shuffle };
}

function normalizeNumericText(raw: string): string {
  return raw.trim().replace(/₦/g, "").replace(/,/g, "").replace(/\s+/g, "");
}

function parseFractionOrNumber(raw: string): number | null {
  const clean = normalizeNumericText(raw);
  if (!clean) return null;
  if (clean.includes("/")) {
    const parts = clean.split("/");
    if (parts.length !== 2) return null;
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
    return num / den;
  }
  const val = Number(clean);
  return Number.isFinite(val) ? val : null;
}

export function checkProblemAnswer(
  problem: GeneratedProblem,
  submission: string | number,
): boolean {
  const payload = problem.interaction;
  switch (payload.kind) {
    case "naira-tray":
      return Number(submission) === payload.targetNaira;
    case "fraction-tray":
      return Number(submission) === payload.targetShaded;
    case "balance-scale":
      return Number(submission) === payload.answer;
    case "binary-switches":
      return Number(submission) === payload.targetDecimal;
    case "choice":
      return String(submission) === payload.correctId;
    case "keypad": {
      const cleanSub = normalizeNumericText(String(submission));
      const cleanExpected = normalizeNumericText(payload.answer);
      if (cleanSub === cleanExpected) return true;
      const subVal = parseFractionOrNumber(cleanSub);
      const expVal = parseFractionOrNumber(cleanExpected);
      if (subVal === null || expVal === null) return false;
      return Math.abs(subVal - expVal) < 1e-6;
    }
  }
}

export function buildChoices(
  rng: Rng,
  correct: BilingualText,
  distractors: readonly BilingualText[],
): { options: ChoiceOption[]; correctId: string } {
  const unique: { id: string; text: BilingualText }[] = [
    { id: "opt-correct", text: correct },
  ];
  const seen = new Set<string>([correct.en.trim().toLowerCase()]);

  let idx = 0;
  for (const d of distractors) {
    const key = d.en.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({ id: `opt-d-${idx++}`, text: d });
    if (unique.length >= 4) break;
  }

  return {
    options: rng.shuffle(unique),
    correctId: "opt-correct",
  };
}
