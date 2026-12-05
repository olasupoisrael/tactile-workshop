// src/lib/algebra-scale.ts
// "Balance to Algebra" track (concreteness fading): pupils solve equations by
// doing the same move to both pans of a scale. Early levels show only bags and
// weights; later levels fade in the written equation, then drop the pictures.
export type ScaleEquation = {
  /** Bags (x) on the left pan. */
  a: number;
  /** Loose weights on the left pan. */
  b: number;
  /** Bags (x) on the right pan. */
  c: number;
  /** Loose weights on the right pan. */
  d: number;
};

export type ScaleStage = "pictures" | "pictures+symbols" | "symbols";

export type ScalePuzzle = {
  id: string;
  stage: ScaleStage;
  start: ScaleEquation;
  answer: number;
  /** Fewest moves needed; used to award stars. */
  par: number;
};

export type ScaleMove =
  | { kind: "remove-weights"; amount: number }
  | { kind: "remove-bags"; amount: number }
  | { kind: "share"; groups: number }
  | { kind: "add-weights"; amount: number };

function puzzle(id: string, stage: ScaleStage, a: number, b: number, c: number, x: number): ScalePuzzle {
  const d = (a - c) * x + b;
  const par = (b !== 0 ? 1 : 0) + (c !== 0 ? 1 : 0) + (a - c !== 1 ? 1 : 0);
  return { id, stage, start: { a, b, c, d }, answer: x, par };
}

export const SCALE_PUZZLES: readonly ScalePuzzle[] = [
  puzzle("s1", "pictures", 1, 3, 0, 4),
  puzzle("s2", "pictures", 1, 5, 0, 2),
  puzzle("s3", "pictures", 2, 0, 0, 3),
  puzzle("s4", "pictures", 2, 1, 0, 4),
  puzzle("s5", "pictures+symbols", 3, 2, 0, 3),
  puzzle("s6", "pictures+symbols", 2, 4, 0, 5),
  puzzle("s7", "pictures+symbols", 3, 1, 1, 2),
  puzzle("s8", "pictures+symbols", 4, 3, 2, 4),
  puzzle("s9", "symbols", 5, 2, 3, 4),
  puzzle("s10", "symbols", 6, 7, 2, 5),
  puzzle("s11", "symbols", 4, 9, 1, 6),
  puzzle("s12", "symbols", 7, 3, 3, 8),
];

export function isSolved(eq: ScaleEquation): boolean {
  return eq.a === 1 && eq.b === 0 && eq.c === 0;
}

/** Moves offered for the current state: the helpful ones plus one harmless distractor. */
export function getAvailableMoves(eq: ScaleEquation): ScaleMove[] {
  const moves: ScaleMove[] = [];
  if (eq.b > 0) moves.push({ kind: "remove-weights", amount: eq.b });
  if (eq.c > 0) moves.push({ kind: "remove-bags", amount: eq.c });
  if (eq.b === 0 && eq.c === 0 && eq.a > 1) moves.push({ kind: "share", groups: eq.a });
  moves.push({ kind: "add-weights", amount: 1 });
  return moves;
}

/** Applies a move to BOTH pans. Returns null if it would leave a pan negative. */
export function applyMove(eq: ScaleEquation, move: ScaleMove): ScaleEquation | null {
  switch (move.kind) {
    case "remove-weights":
      if (eq.b < move.amount || eq.d < move.amount) return null;
      return { ...eq, b: eq.b - move.amount, d: eq.d - move.amount };
    case "remove-bags":
      if (eq.a < move.amount || eq.c < move.amount) return null;
      return { ...eq, a: eq.a - move.amount, c: eq.c - move.amount };
    case "share":
      if (move.groups < 2 || eq.b !== 0 || eq.c !== 0) return null;
      if (eq.a % move.groups !== 0 || eq.d % move.groups !== 0) return null;
      return { ...eq, a: eq.a / move.groups, d: eq.d / move.groups };
    case "add-weights":
      return { ...eq, b: eq.b + move.amount, d: eq.d + move.amount };
  }
}

export function describeMove(move: ScaleMove, stage: ScaleStage): string {
  const symbols = stage !== "pictures";
  switch (move.kind) {
    case "remove-weights":
      return symbols ? `− ${move.amount} on both sides` : `Take ${move.amount} weight${move.amount === 1 ? "" : "s"} off both pans`;
    case "remove-bags":
      return symbols ? `− ${move.amount}x on both sides` : `Take ${move.amount} bag${move.amount === 1 ? "" : "s"} off both pans`;
    case "share":
      return symbols ? `÷ ${move.groups} on both sides` : `Share both pans into ${move.groups} equal groups`;
    case "add-weights":
      return symbols ? `+ ${move.amount} on both sides` : `Add ${move.amount} weight to both pans`;
  }
}

function side(x: number, k: number): string {
  const parts: string[] = [];
  if (x > 0) parts.push(x === 1 ? "x" : `${x}x`);
  if (k > 0 || parts.length === 0) parts.push(String(k));
  return parts.join(" + ");
}

export function formatEquation(eq: ScaleEquation): string {
  return `${side(eq.a, eq.b)} = ${side(eq.c, eq.d)}`;
}

export function starsFor(moves: number, par: number): 1 | 2 | 3 {
  if (moves <= par) return 3;
  if (moves <= par + 2) return 2;
  return 1;
}

export const ALGEBRA_SCALE_KEY = "cast.algebrascale.v1";

let cachedRaw: string | null | undefined;
let cachedStars: Record<string, number> = {};

/** Stable snapshot (same object until storage changes), safe for useSyncExternalStore. */
export function loadScaleStars(): Record<string, number> {
  if (typeof window === "undefined") return cachedStars;
  try {
    const rawText = window.localStorage.getItem(ALGEBRA_SCALE_KEY);
    if (rawText === cachedRaw) return cachedStars;
    cachedRaw = rawText;
    const raw = JSON.parse(rawText ?? "{}") as Record<string, unknown>;
    const out: Record<string, number> = {};
    for (const p of SCALE_PUZZLES) {
      const v = raw[p.id];
      if (typeof v === "number" && v >= 1 && v <= 3) out[p.id] = Math.floor(v);
    }
    cachedStars = out;
    return out;
  } catch {
    return cachedStars;
  }
}

export function saveScaleStars(id: string, stars: number): Record<string, number> {
  const current = loadScaleStars();
  const next = { ...current, [id]: Math.max(current[id] ?? 0, stars) };
  try {
    window.localStorage.setItem(ALGEBRA_SCALE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage failures.
  }
  return next;
}
