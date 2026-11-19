// src/lib/curriculum/misconceptions.ts
// Diagnostic misconception engine: inspects the learner's exact wrong answer
// against the active problem and returns targeted remediation instead of generic feedback.

import type { Language } from "@/lib/language-prefs";
import type { GeneratedProblem } from "./types";

export type MisconceptionDiagnosis = {
  readonly code: string;
  readonly label: Record<Language, string>;
  readonly explanation: Record<Language, string>;
  readonly tip: Record<Language, string>;
};

function parseNumeric(raw: string | number): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const cleaned = raw
    .trim()
    .replace(/₦/g, "")
    .replace(/,/g, "")
    .replace(/°/g, "")
    .replace(/%/g, "")
    .replace(/\s+/g, "");
  if (!cleaned) return null;
  if (cleaned.includes("/")) {
    const parts = cleaned.split("/");
    if (parts.length !== 2) return null;
    const n = Number(parts[0]);
    const d = Number(parts[1]);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
    return n / d;
  }
  const match = cleaned.match(/^-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) ? n : null;
}

function getExpectedNumeric(problem: GeneratedProblem): number | null {
  const payload = problem.interaction;
  switch (payload.kind) {
    case "naira-tray":
      return payload.targetNaira;
    case "fraction-tray":
      return payload.targetShaded;
    case "balance-scale":
      return payload.answer;
    case "binary-switches":
      return payload.targetDecimal;
    case "keypad":
      return parseNumeric(payload.answer);
    case "choice": {
      const opt = payload.options.find((o) => o.id === payload.correctId);
      return opt ? parseNumeric(opt.text.en) : parseNumeric(problem.displayAnswer);
    }
  }
}

function getSubmittedNumeric(
  problem: GeneratedProblem,
  submission: string | number,
): number | null {
  if (problem.interaction.kind === "choice") {
    const opt = problem.interaction.options.find((o) => o.id === String(submission));
    return opt ? parseNumeric(opt.text.en) : null;
  }
  return parseNumeric(submission);
}

function isPowerOfTwo(n: number): boolean {
  return Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
}

export function diagnoseMisconception(
  problem: GeneratedProblem,
  submission: string | number,
): MisconceptionDiagnosis {
  const expected = getExpectedNumeric(problem);
  const actual = getSubmittedNumeric(problem, submission);
  const topic = problem.topicId;

  // 1. Binary switches: exact flipped bit diagnosis
  if (
    problem.interaction.kind === "binary-switches" &&
    expected !== null &&
    actual !== null
  ) {
    const diff = expected - actual;
    const absDiff = Math.abs(diff);
    if (isPowerOfTwo(absDiff)) {
      const actionEn = diff > 0 ? `Turn ON the ${absDiff}-bit switch` : `Turn OFF the ${absDiff}-bit switch`;
      const actionPcm = diff > 0 ? `Put ON the ${absDiff} switch` : `Off the ${absDiff} switch`;
      return {
        code: "binary-single-bit",
        label: { en: "Single bit off", pcm: "One switch remain" },
        explanation: {
          en: `Your switches total ${actual}, which is ${absDiff} away from ${expected}.`,
          pcm: `Your switch give ${actual}, e remain ${absDiff} to reach ${expected}.`,
        },
        tip: {
          en: `${actionEn} to balance the base-2 value.`,
          pcm: `${actionPcm} make the base-2 balance.`,
        },
      };
    }
  }

  // 2. Naira tray: overpaid vs underpaid diagnosis
  if (problem.interaction.kind === "naira-tray" && expected !== null && actual !== null) {
    const diff = expected - actual;
    return {
      code: diff > 0 ? "naira-short" : "naira-over",
      label: {
        en: diff > 0 ? "Short by Naira notes" : "Too much on the tray",
        pcm: diff > 0 ? "Money never complete" : "Money pass the target",
      },
      explanation: {
        en:
          diff > 0
            ? `Your tray holds ₦${actual}. You still need ₦${diff} more.`
            : `Your tray holds ₦${actual}. That is ₦${Math.abs(diff)} above ₦${expected}.`,
        pcm:
          diff > 0
            ? `Your tray get ₦${actual}. Add ₦${diff} join am.`
            : `Your tray get ₦${actual}. Comot ₦${Math.abs(diff)} from inside.`,
      },
      tip: {
        en: "Start with the biggest Naira notes first, then top up with ₦50 or ₦100.",
        pcm: "Start with big note first, then balance am with ₦50 or ₦100.",
      },
    };
  }

  // 3. Fraction tray: numerator count diagnosis
  if (problem.interaction.kind === "fraction-tray" && expected !== null && actual !== null) {
    const total = problem.interaction.totalCells;
    return {
      code: "fraction-part-count",
      label: { en: "Part count mismatch", pcm: "Pieces count no match" },
      explanation: {
        en: `You tapped ${actual} of ${total} equal pieces, but the target fraction needs ${expected > actual ? "more" : "fewer"} pieces.`,
        pcm: `You tap ${actual} inside ${total} pieces. Check how many equal parts the fraction ask for.`,
      },
      tip: {
        en: "Divide the full tray by the bottom number (denominator), then multiply by the top number.",
        pcm: "Share full tray by bottom number first, then times top number.",
      },
    };
  }

  // 4. Sign flip error (negative / positive confusion)
  if (expected !== null && actual !== null && expected !== 0 && Math.abs(actual + expected) < 1e-6) {
    return {
      code: "sign-flip",
      label: { en: "Sign error (+ / −)", pcm: "Plus / minus sign mix-up" },
      explanation: {
        en: `You found the exact magnitude (${Math.abs(expected)}), but the sign is flipped.`,
        pcm: `Your number (${Math.abs(expected)}) correct, but check the plus or minus sign.`,
      },
      tip: {
        en: "Moving a term across '=' flips its sign. Check negative signs on every step.",
        pcm: "When number cross '=', plus turn minus and minus turn plus.",
      },
    };
  }

  // 5. Rectangle perimeter semi-perimeter mistake (L + W instead of 2(L + W))
  if (
    topic.includes("perim") &&
    expected !== null &&
    actual !== null &&
    Math.abs(actual * 2 - expected) < 1e-6
  ) {
    return {
      code: "half-perimeter",
      label: { en: "Counted only 2 sides", pcm: "You add only 2 sides" },
      explanation: {
        en: `${actual} is only length + width (halfway round). A rectangle has 4 sides.`,
        pcm: `${actual} na only two sides. Measure all 4 sides round the shape.`,
      },
      tip: {
        en: "Perimeter of a rectangle = 2 × (length + width). Double your sum.",
        pcm: "Perimeter na 2 × (length + width). Double your first sum.",
      },
    };
  }

  // 6. Unit conversion / decimal place shift (factor of 10, 100, or 1000)
  if (expected !== null && actual !== null && expected !== 0 && actual !== 0) {
    const ratio = actual / expected;
    const isPlaceShift = [0.1, 10, 0.01, 100, 0.001, 1000].some(
      (f) => Math.abs(ratio - f) < 1e-4,
    );
    if (isPlaceShift) {
      return {
        code: "place-value-shift",
        label: { en: "Place value / unit shift", pcm: "Zero or unit shift" },
        explanation: {
          en: `Your digits match, but your answer is off by a power of 10 (${ratio > 1 ? "too large" : "too small"}).`,
          pcm: `Your digits correct, but check the zeros or decimal point (${ratio > 1 ? "too big" : "too small"}).`,
        },
        tip: {
          en: "Check units carefully: 1 km = 1000 m, 1 m = 100 cm, and % means divide by 100.",
          pcm: "Check unit well: 1 km = 1000 m, 1 m = 100 cm, and % na divide by 100.",
        },
      };
    }
  }

  // 7. Complementary vs supplementary angle confusion (90° vs 180°)
  if (
    (topic.includes("angle") || topic.includes("bearing") || topic.includes("circle") || topic.includes("vector")) &&
    expected !== null &&
    actual !== null &&
    (Math.abs(actual + expected - 180) < 1e-4 || Math.abs(actual + expected - 90) < 1e-4)
  ) {
    return {
      code: "angle-complement-supplement",
      label: { en: "Angle pair mix-up", pcm: "Angle 90° / 180° mix-up" },
      explanation: {
        en: `You found the matching ${Math.abs(actual + expected - 180) < 1e-4 ? "supplementary (180°)" : "complementary (90°)"} angle instead of the target angle.`,
        pcm: `You pick the partner angle instead of the main angle wey question ask.`,
      },
      tip: {
        en: "Re-read which angle is marked '?': straight line = 180°, right angle = 90°, full turn = 360°.",
        pcm: "Look where '?' dey: straight line na 180°, corner na 90°, full circle na 360°.",
      },
    };
  }

  // 8. Reciprocal / inverted fraction (a/b vs b/a)
  if (
    expected !== null &&
    actual !== null &&
    expected > 0 &&
    actual > 0 &&
    Math.abs(actual * expected - 1) < 1e-4 &&
    Math.abs(expected - 1) > 1e-4
  ) {
    return {
      code: "fraction-inverted",
      label: { en: "Inverted fraction / ratio", pcm: "Fraction turn upside down" },
      explanation: {
        en: "Your fraction is flipped upside down (numerator and denominator swapped).",
        pcm: "Top number and bottom number swap place.",
      },
      tip: {
        en: "Put the target/favourable amount on top (numerator) and the total on the bottom (denominator).",
        pcm: "Put wetin dem ask for on top, put full total for bottom.",
      },
    };
  }

  // 9. Off-by-one arithmetic slip
  if (
    expected !== null &&
    actual !== null &&
    Number.isInteger(expected) &&
    Number.isInteger(actual) &&
    Math.abs(actual - expected) === 1
  ) {
    return {
      code: "arithmetic-slip",
      label: { en: "Off by 1", pcm: "Just 1 number off" },
      explanation: {
        en: `Very close — ${actual} is just 1 ${actual < expected ? "below" : "above"} the exact answer.`,
        pcm: `You nearly get am — ${actual} just miss by 1.`,
      },
      tip: {
        en: "Recount your final addition or subtraction step slowly.",
        pcm: "Check your last plus or minus slowly.",
      },
    };
  }

  // 10. Domain-aware fallback diagnosis
  const domainFallback: Record<string, MisconceptionDiagnosis> = {
    "motor-park": {
      code: "rate-distance-setup",
      label: { en: "Check rate or corridor step", pcm: "Check speed, fare or time" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    market: {
      code: "money-percent-setup",
      label: { en: "Check price or percentage base", pcm: "Check price or % base" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    football: {
      code: "algebra-stats-setup",
      label: { en: "Check balance or formula step", pcm: "Check both sides of rule" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    workshop: {
      code: "geometry-formula-setup",
      label: { en: "Check shape formula & units", pcm: "Check shape formula well" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    "solar-lab": {
      code: "number-logic-setup",
      label: { en: "Check base, factor or rule", pcm: "Check number rule again" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    tailor: {
      code: "transform-mensuration-setup",
      label: { en: "Check scale, sign or 3D formula", pcm: "Check scale, mirror or 3D rule" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    clinic: {
      code: "stats-variation-setup",
      label: { en: "Check table total, rate or variation", pcm: "Check dosage, stats or variation" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
    "exam-hall": {
      code: "exam-method-check",
      label: { en: "Re-read conditions & formula", pcm: "Read question & formula again" },
      explanation: problem.wrongReaction,
      tip: problem.hint,
    },
  };

  return domainFallback[problem.worldId] ?? {
    code: "method-check",
    label: { en: "Check your method", pcm: "Check your steps" },
    explanation: problem.wrongReaction,
    tip: problem.hint,
  };
}
