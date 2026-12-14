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
      table: { headers: string[]; rows: BoardRow[] } | null;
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
      return { ok: false, code: json.code, error: typeof json.error === "string" ? json.error : `Something went wrong (HTTP ${res.status}). Try again.` };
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
  const steps = Array.isArray(p.steps) ? p.steps.filter((s): s is string => typeof s === "string") : [];
  if (steps.length === 0) return { label, agreed: false };
  const t = p.table as { headers?: unknown; rows?: unknown } | null;
  const table =
    t && Array.isArray(t.headers) && Array.isArray(t.rows)
      ? { headers: t.headers.map(String), rows: t.rows as BoardRow[] }
      : null;
  return { label, agreed: true, steps, table, answer: typeof p.answer === "string" ? p.answer : "" };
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

export function normaliseAnswer(raw: string): string {
  return String(raw ?? "")
    .toLowerCase()
    .replace(/\\(?:left|right|displaystyle|,|;|!|quad)/g, "")
    .replace(/\\(?:dfrac|tfrac)/g, "\\frac")
    .replace(/\\times|×/g, "*")
    .replace(/\\cdot|·/g, "*")
    .replace(/−|–/g, "-")
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/[$\s{}]/g, "")
    .replace(/^(?:answer|ans)[:=]/, "")
    .replace(/^[a-z]=(?=[^=]*$)/, "")
    .replace(/\.$/, "")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/^₦|^n(?=\d)/, "")
    .replace(/(?:units?|cm|m|km|kg|g|naira|degrees?|°|\^\\circ|\\circ)$/g, "");
}

function numericValue(s: string): number | null {
  const frac = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s) ?? /^\\frac(-?\d+)(\d+)$/.exec(s);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
  return null;
}

export function answersAgree(a: string, b: string): boolean {
  const na = normaliseAnswer(a);
  const nb = normaliseAnswer(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const sa = na.split(/[,;]|or|and/).filter(Boolean).sort().join(",");
  const sb = nb.split(/[,;]|or|and/).filter(Boolean).sort().join(",");
  if (sa === sb) return true;
  const va = numericValue(na);
  const vb = numericValue(nb);
  if (va === null || vb === null) return false;
  const scale = Math.max(1, Math.abs(va), Math.abs(vb));
  return Math.abs(va - vb) <= scale * 0.005;
}
