// src/lib/snap-solve.ts
// Snap and solve (built during the Dec 2026 hackathon sprint).
// A learner photographs one maths question, crops it, checks the typed
// question, then gets textbook-style board working and three similar questions
// from the class chapter generators. The photo goes to the `snap-solve` Edge
// Function (supabase/functions/snap-solve), which asks Gemini to read it and
// solves the question twice, showing the working only when both answers
// agree. Photos are never stored, here or on the server.
import { getFreshAccessToken } from "@/lib/supabase-auth";
import { SYLLABUS_CHAPTER_INDEX } from "@/lib/class-practice/chapter-index";
import { buildClassTopicId } from "@/lib/class-practice/resolve-topic";
import { CLASS_LEVEL_META, type ClassLevel, type ClassTrack } from "@/lib/class-practice/types";
import type { BoardRow } from "@/lib/past-questions/types";

export const SNAPS_PER_DAY = 10;
const SNAP_COUNT_KEY = "sabimaths.snap.count.v1";

export type SnapChapter = { level: ClassLevel; track: ClassTrack; num: number; title: string; topicId: string };

export type ReadResult =
  | { ok: true; readable: boolean; question: string; classLevel: ClassLevel | null }
  | { ok: false; code?: string; error: string };

export type SolvedPart =
  | {
      label: string;
      agreed: true;
      steps: string[];
      /** One short "how this line was got" per step ("" when none). */
      why: string[];
      table: { headers: string[]; rows: BoardRow[]; layout?: "plain" } | null;
      answer: string;
    }
  | { label: string; agreed: false };

export type SolveResult =
  | { ok: true; agreed: true; chapter: SnapChapter | null; parts: SolvedPart[] }
  | { ok: true; agreed: false; solvable: boolean; chapter: SnapChapter | null }
  | { ok: false; code?: string; error: string };

function functionUrl(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  if (!url || !key) return null;
  return { url: `${url}/functions/v1/snap-solve`, key };
}

async function callSnapFunction(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const cfg = functionUrl();
  if (!cfg) return { ok: false, code: "setup", error: "Snap and solve needs the online app." };
  const token = await getFreshAccessToken();
  if (!token) return { ok: false, code: "signin", error: "Please sign in to snap a question." };
  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key, Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (res.status === 404) return { ok: false, code: "setup", error: "Snap and solve isn't switched on yet. Please try later." };
    if (!res.ok || json.ok !== true) {
      return { ok: false, code: json.code, error: typeof json.error === "string" ? json.error : res.status === 546 || res.status === 504 ? "That took too long. Try again, or split a long question into smaller parts." : `Something went wrong (HTTP ${res.status}). Try again.` };
    }
    return json;
  } catch {
    return { ok: false, code: "offline", error: "No internet. Connect and try again." };
  }
}

/** Sends the cropped photo (base64 JPEG, no data: prefix) to be read. */
export async function readSnap(imageBase64: string): Promise<ReadResult> {
  const json = await callSnapFunction({ action: "read", image: imageBase64, mimeType: "image/jpeg" });
  if (json.ok !== true) return json as ReadResult;
  noteSnapUsed();
  const level = typeof json.classLevel === "string" && json.classLevel in CLASS_LEVEL_META ? (json.classLevel as ClassLevel) : null;
  return {
    ok: true,
    readable: json.readable === true,
    question: typeof json.question === "string" ? json.question : "",
    classLevel: level,
  };
}

/** The chapters the solver may pick from for a class: Core, then Further Maths in SSS. */
export function chaptersForClass(level: ClassLevel): SnapChapter[] {
  const out: SnapChapter[] = [];
  for (const track of ["core", "further"] as const) {
    const index = SYLLABUS_CHAPTER_INDEX[`${level}:${track}`];
    if (!index) continue;
    for (const [n, title] of Object.entries(index)) {
      const num = Number(n);
      out.push({ level, track, num, title, topicId: buildClassTopicId(level, track, num) });
    }
  }
  return out;
}

/** Solves the checked question twice on the server. */
export async function solveSnap(question: string, level: ClassLevel): Promise<SolveResult> {
  const chapters = chaptersForClass(level);
  const json = await callSnapFunction({
    action: "solve",
    question,
    classLevel: level,
    chapters: chapters.map((c) => (c.track === "further" ? `Further Maths: ${c.title}` : c.title)),
  });
  if (json.ok !== true) return json as SolveResult;
  const idx = typeof json.chapter === "number" ? json.chapter : -1;
  const chapter = idx >= 0 && idx < chapters.length ? chapters[idx]! : null;
  if (json.agreed !== true) return { ok: true, agreed: false, solvable: json.solvable !== false, chapter };
  // One part per (a), (b) ...; an older one-part reply has its steps at the top level.
  const rawParts = Array.isArray(json.parts) ? json.parts : [{ ...json, label: "", agreed: true }];
  const parts = rawParts.map(readPart).filter((p): p is SolvedPart => p !== null);
  if (!parts.some((p) => p.agreed)) return { ok: true, agreed: false, solvable: true, chapter };
  return { ok: true, agreed: true, chapter, parts };
}

function readPart(raw: unknown): SolvedPart | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const label = typeof p.label === "string" ? p.label : "";
  if (p.agreed !== true) return { label, agreed: false };
  const rawSteps = Array.isArray(p.steps) ? p.steps : [];
  const rawWhy = Array.isArray(p.why) ? p.why : [];
  const keep = rawSteps.map((s, i) => [s, rawWhy[i]] as const).filter(([s]) => typeof s === "string" && s.trim());
  const steps = keep.map(([s]) => ensureMath(s as string));
  const why = keep.map(([, w]) => (typeof w === "string" ? ensureMath(w.trim()) : ""));
  if (steps.length === 0) return { label, agreed: false };
  const t = p.table as { headers?: unknown; rows?: unknown } | null;
  const table = t && Array.isArray(t.headers) && Array.isArray(t.rows) ? tidyTable(t.headers, t.rows as BoardRow[]) : null;
  return { label, agreed: true, steps, why, table, answer: typeof p.answer === "string" ? ensureMath(p.answer) : "" };
}

/**
 * Plain-text cells, and no last column that has no heading and holds only
 * stray signs ("+", "−") or nothing: it showed as an empty boxed column.
 */
export function tidyTable(
  rawHeaders: unknown[],
  rawRows: BoardRow[],
): { headers: string[]; rows: BoardRow[]; layout?: "plain" } | null {
  const headers = rawHeaders.map((h) => plainCell(String(h)));
  let rows = rawRows.map((r) => ({ ...r, c: (Array.isArray(r?.c) ? r.c : []).map((c) => plainCell(String(c))) }));
  while (
    headers.length > 2 &&
    !headers[headers.length - 1] &&
    rows.every((r) => /^[\s+\-−×÷]*$/.test(r.c[headers.length - 1] ?? ""))
  ) {
    headers.pop();
    rows = rows.map((r) => ({ ...r, c: r.c.slice(0, headers.length) }));
  }
  if (headers.length < 2 || rows.length === 0) return null;
  // Only a "Working"/notes column is drawn small at the side; any other last
  // column (fx in a frequency table, Log once the notes are gone) is working.
  const notesColumn = /^(?:working|notes?|remarks?|)$/i.test(headers[headers.length - 1]!.trim());
  return notesColumn ? { headers, rows } : { headers, rows, layout: "plain" };
}

/** Table cells are plain text: turn any LaTeX the AI put there into plain symbols. */
export function plainCell(text: string): string {
  const sup: Record<string, string> = { "2": "²", "3": "³", "-": "⁻", "1": "¹" };
  return text
    .replace(/\$/g, "")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    // Bar characteristics: \bar{1}, \overline{1}, \bar 1, or "1(bar)" written out → 1̄
    .replace(/\\(?:bar|overline)\s*\{?\s*(\d)\s*\}?/g, "$1\u0304")
    .replace(/(\d)\s*\(\s*bar\s*\)/gi, "$1\u0304")
    .replace(/\bbar\s*(\d)/gi, "$1\u0304")
    .replace(/(\d)\u0305/g, "$1\u0304")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\circ/g, "°")
    .replace(/\^\{?([23\-1])\}?/g, (_m, d: string) => sup[d] ?? `^${d}`)
    .replace(/\\[a-zA-Z]+/g, "")
    .replace(/[{}]/g, "")
    .trim();
}

/**
 * The AI sometimes forgets the $...$ around maths, so "40\text{ cm}^2" would
 * show as raw code. Wraps such text in $...$ so it is drawn as maths, with
 * plain words kept upright in \text{}.
 */
export function ensureMath(text: string): string {
  const t = text.trim();
  if (!t || t.includes("$")) return text;
  if (!/\\[a-zA-Z]+|\^\{|_\{|\^\d/.test(t)) return text;
  const words = t.replace(/\\[a-zA-Z]+(\{[^{}]*\})?/g, " ");
  if (!/[A-Za-z]{4,}/.test(words)) return `$${t}$`;
  const upright = t.replace(
    /(^|[^\\a-zA-Z{])([A-Za-z]{2,}(?:\s+[A-Za-z]{2,})*)(?=[^a-zA-Z}]|$)/g,
    (_m, pre: string, w: string) => `${pre}\\text{${w} }`,
  );
  return `$${upright}$`;
}

/**
 * Turns board working written with $...$ LaTeX into words for read-aloud, so
 * "$\\frac{1}{3}$" is read "1 over 3", not "dollar backslash frac".
 */
export function latexToSpeech(text: string): string {
  let t = String(text ?? "");
  // \frac{a}{b} (also nested once)
  for (let i = 0; i < 3; i++) {
    t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, " $1 over $2 ");
  }
  t = t
    .replace(/\\sqrt\s*\[(\w+)\]\s*\{([^{}]*)\}/g, " the $1 root of $2 ")
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, " the square root of $1 ")
    .replace(/\\sqrt\s*(\w)/g, " the square root of $1 ")
    .replace(/\^\s*\{?\\circ\}?/g, " degrees")
    .replace(/\\text\{([^}]*)\}/g, " $1 ")
    .replace(/\\log_\{?(\w+)\}?/g, " log base $1 of ")
    .replace(/\\(?:implies|Rightarrow|therefore)/g, ", so ")
    .replace(/\\(?:times|cdot)/g, " times ")
    .replace(/\\div/g, " divided by ")
    .replace(/\\pm/g, " plus or minus ")
    .replace(/\\(?:leq|le)\b/g, " is less than or equal to ")
    .replace(/\\(?:geq|ge)\b/g, " is greater than or equal to ")
    .replace(/\\(?:neq|ne)\b/g, " is not equal to ")
    .replace(/\\approx/g, " is about ")
    .replace(/\\pi/g, " pi ")
    .replace(/\\theta/g, " theta ")
    .replace(/\\alpha/g, " alpha ")
    .replace(/\\beta/g, " beta ")
    .replace(/\\(?:left|right|displaystyle|quad|qquad|,|;|!)/g, " ")
    .replace(/\\([a-zA-Z]+)/g, " $1 ")
    .replace(/\^\{([^{}]*)\}/g, (_m, e: string) => (/^-?\w+$/.test(e.trim()) ? `^${e.trim()}` : `^(${e})`))
    .replace(/_\{([^{}]*)\}/g, "_$1")
    .replace(/[{}$]/g, " ")
    .replace(/\s*<\s*/g, " is less than ")
    .replace(/\s*>\s*/g, " is greater than ")
    .replace(/\s*=\s*/g, " equals ")
    .replace(/\s*\+\s*/g, " plus ")
    .replace(/(\S)\s+[-−]\s+(\S)/g, "$1 minus $2")
    .replace(/(^|[\s(])[-−]\s*(?=[\w(])/g, "$1minus ")
    .replace(/(\d)\s*([a-z])\b/g, "$1 $2");
  return t.replace(/\s+/g, " ").trim();
}

// --- Snaps left today (display only; the server enforces the real limit) ---

function todayKey(now = new Date()): string {
  // West Africa Time (UTC+1), the same day boundary as the Daily Challenge.
  return new Date(now.getTime() + 3600_000).toISOString().slice(0, 10);
}

export function snapsUsedToday(now = new Date()): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = JSON.parse(window.localStorage.getItem(SNAP_COUNT_KEY) ?? "null") as { day?: string; n?: number } | null;
    return raw && raw.day === todayKey(now) && typeof raw.n === "number" ? raw.n : 0;
  } catch {
    return 0;
  }
}

function noteSnapUsed(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SNAP_COUNT_KEY, JSON.stringify({ day: todayKey(), n: snapsUsedToday() + 1 }));
  } catch {
    // Private mode: the count just isn't shown.
  }
}

// --- Answer comparison. Keep in step with supabase/functions/snap-solve. ---

// Units and their spellings, so "40 cm²", "40cm^2", "40 square centimetres" and "40" all match,
// while "60 cm" and "60 m" don't.
const UNIT_RE =
  /(\d)((?:square|cubic|sq\.?)?(?:units?|mm|cm|km|m|kg|mg|g|ml|l|litres?|liters?|millimetres?|centimetres?|centimeters?|kilometres?|metres?|meters?|kilograms?|grams?|naira|kobo|°c|°f|degrees?|°|hours?|hrs?|h|minutes?|mins?|seconds?|secs?|s|days?|weeks?|months?|years?|yrs?|%|percent|per(?:cent|annum))(?:\^[23]|[23](?![\d.]))?)(?![a-z])/g;

const UNIT_NAMES: Record<string, string> = {
  millimetre: "mm", millimetres: "mm", centimetre: "cm", centimetres: "cm", centimeter: "cm", centimeters: "cm",
  kilometre: "km", kilometres: "km", metre: "m", metres: "m", meter: "m", meters: "m", kilogram: "kg",
  kilograms: "kg", gram: "g", grams: "g", litre: "l", litres: "l", liter: "l", liters: "l", unit: "", units: "",
  degree: "°", degrees: "°", hour: "h", hours: "h", hr: "h", hrs: "h", minute: "min", minutes: "min",
  mins: "min", second: "s", seconds: "s", sec: "s", secs: "s", day: "day", days: "day", year: "yr",
  years: "yr", yrs: "yr", percent: "%", per: "%", percentage: "%", naira: "", kobo: "kobo",
};

function unitKey(u: string): string {
  const m = /^(square|cubic|sq\.?)?(.*?)(\^[23]|[23])?$/.exec(u)!;
  const power = m[1] === "cubic" || m[3]?.endsWith("3") ? "3" : m[1] || m[3] ? "2" : "";
  const name = UNIT_NAMES[m[2]!] ?? m[2]!;
  return name + power;
}

const SUPERSCRIPTS: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-",
};

/** The answer in one plain spelling, units kept. */
function canonicalAnswer(raw: string): string {
  let t = String(raw ?? "")
    .toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^" + [...m].map((c) => SUPERSCRIPTS[c]).join(""))
    .replace(/\\(?:left|right|displaystyle|,|;|!|quad)/g, "")
    .replace(/\\text\{([^}]*)\}|\\mathrm\{([^}]*)\}/g, "$1$2")
    .replace(/\^\s*\{?\s*\\circ\s*\}?|\\circ|º/g, "°")
    .replace(/\\(?:dfrac|tfrac|frac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)")
    .replace(/\\pi/g, "π")
    .replace(/\\theta/g, "θ")
    .replace(/\\times|×/g, "*")
    .replace(/\\cdot|·/g, "*")
    .replace(/\\div/g, "÷")
    .replace(/−|–/g, "-")
    // Mixed numbers: 1 3/5 → 8/5
    .replace(/(^|[^\d./])(\d+)\s+\(?(\d+)\)?\/\(?(\d+)\)?/g, (_m, pre: string, w: string, n: string, d: string) =>
      `${pre}${Number(w) * Number(d) + Number(n)}/${d}`,
    )
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1")
    .replace(/[$\s{}]/g, "")
    .replace(/\((\w+)\)/g, "$1")
    .replace(/^(?:answer|ans)[:=]/, "")
    .replace(
      /^(?:area|perimeter|volume|length|width|breadth|height|distance|speed|time|cost|price|total|mean|median|mode|range|sum|profit|loss|interest|amount|angle|gradient|value|si|ci)[:=](?=[^=]*$)/,
      "",
    )
    .replace(/₦|#(?=\d)/g, "")
    .replace(/^n(?=\d)/, "")
    .replace(/\.+$/, "");
  t = t.replace(/(\d)\.(\d*?)0+(?![\d])/g, (_m, a: string, b: string) => (b ? `${a}.${b}` : a));
  return t;
}

// "x =" at the start of each value: "x = 2 or x = -1".
const UNKNOWN_RE = /(^|or|and|,|;)([a-zθ])=/g;

export function normaliseAnswer(raw: string): string {
  const t = canonicalAnswer(raw);
  // One unknown ("x = 2 or x = -1"): drop the "x =". Two ("x = 3, y = 4"): keep them.
  const single = new Set([...t.matchAll(UNKNOWN_RE)].map((m) => m[2])).size <= 1;
  return (single ? t.replace(UNKNOWN_RE, "$1") : t).replace(UNIT_RE, "$1");
}

/** The one-letter unknowns an answer names, e.g. "x" in "x = 5", or "". */
function unknownOf(raw: string): string {
  return [...new Set([...canonicalAnswer(raw).matchAll(UNKNOWN_RE)].map((m) => m[2]))].sort().join();
}

/** Splits "2 or -1", "(1, 2) and (3, 4)" into values; commas inside brackets stay. */
function splitValues(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth--;
    if (depth === 0 && (c === "," || c === ";")) {
      out.push(cur);
      cur = "";
    } else if (depth === 0 && (s.startsWith("or", i) || s.startsWith("and", i))) {
      out.push(cur);
      cur = "";
      i += s.startsWith("or", i) ? 1 : 2;
    } else {
      cur += c;
    }
  }
  out.push(cur);
  return out.filter(Boolean);
}

function unitsOf(raw: string): string[] {
  return [...canonicalAnswer(raw).matchAll(UNIT_RE)].map((m) => unitKey(m[2]!)).filter(Boolean);
}

function numericValue(s: string): number | null {
  const frac = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
  return null;
}

function sameValue(a: string, b: string): boolean {
  if (a === b) return true;
  // Two fractions must be written the same (5/6 is not 10/12 when simplifying),
  // and no rounding slack: 486.2 and 486 are different answers.
  if (a.includes("/") && b.includes("/")) return false;
  const va = numericValue(a);
  const vb = numericValue(b);
  if (va === null || vb === null) return false;
  return Math.abs(va - vb) <= 1e-9 * Math.max(1, Math.abs(va));
}

export function answersAgree(a: string, b: string): boolean {
  const na = normaliseAnswer(a);
  const nb = normaliseAnswer(b);
  if (!na || !nb) return false;
  const ua = unitsOf(a);
  const ub = unitsOf(b);
  if (ua.length && ub.length && ua.join() !== ub.join()) return false;
  const xa = unknownOf(a);
  const xb = unknownOf(b);
  if (xa && xb && xa !== xb) return false;
  if (sameValue(na, nb)) return true;
  // Several values: in order, or in any order for roots written "x = 2 or -1".
  // Only for values (each with a digit), never for sentences.
  const pa = splitValues(na);
  const pb = splitValues(nb);
  if (pa.length < 2 || pa.length !== pb.length) return false;
  if (![...pa, ...pb].every((v) => /\d/.test(v) && v.length <= 24)) return false;
  if (pa.every((v, i) => sameValue(v, pb[i]!))) return true;
  const anyOrder = /\bor\b|\band\b|=/.test(`${a} ${b}`);
  if (!anyOrder) return false;
  const rest = [...pb];
  return pa.every((v) => {
    const k = rest.findIndex((w) => sameValue(v, w));
    if (k < 0) return false;
    rest.splice(k, 1);
    return true;
  });
}
