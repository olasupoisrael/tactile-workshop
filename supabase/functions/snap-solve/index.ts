// supabase/functions/snap-solve/index.ts
// "Snap and solve" (src/lib/snap-solve.ts, /snap page). Two actions:
//
//   { action: "read", image, mimeType }
//       Reads ONE maths question from a cropped photo with Claude (vision) and
//       guesses the class it belongs to. The photo is only passed to Claude; it
//       is never saved or logged here.
//   { action: "solve", question, classLevel, chapters }
//       Solves the (learner-checked) question TWICE, separately, part by part
//       for questions with (a), (b), ... When the two disagree on a part, a
//       third solve breaks the tie. Only parts with two matching answers carry
//       working in the reply; the app tells the learner to check the rest with
//       their teacher.
//
// Signed-in users only: the function checks the caller's own token through
// /auth/v1/user, so deploy it with verify_jwt = false (see config.toml), the
// same as delete-account. Limits per account: 10 photo reads and 20 solves a
// day, and at most 4 calls a minute, using public.check_rate_limit().
//
// Secrets (Supabase Dashboard -> Edge Functions -> Secrets):
//   ANTHROPIC_API_KEY  required, from the Claude Console (platform.claude.com ->
//                      API keys). Paid per use from the account's credits.
//   ANTHROPIC_MODEL    optional, a Claude model id to use instead of the default
//                      (claude-opus-5-5), e.g. claude-sonnet-5-5 or the much
//                      cheaper claude-haiku-5-5. A wrong id falls back to the default.

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@1.21.0";

const EXACT_ALLOWED_ORIGINS = new Set([
  "https://sabimaths.app",
  "https://www.sabimaths.app",
  "https://sabimaths.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);
const VERCEL_PREVIEW_RE = /^https:\/\/(?:sabimaths|tactile-workshop)(?:-[a-z0-9-]+)?\.vercel\.app$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CLASS_LEVELS = ["p1", "p2", "p3", "p4", "p5", "p6", "jss1", "jss2", "jss3", "ss1", "ss2", "ss3"];
const MAX_IMAGE_BASE64 = 6_000_000; // about 4.5 MB of JPEG; the app sends ~300 KB
const MAX_QUESTION = 1200;
const MAX_CHAPTERS = 80;
const MAX_PARTS = 15;
const READS_PER_DAY = 10;
const SOLVES_PER_DAY = 20;
const CALLS_PER_MINUTE = 4;
const DEFAULT_MODEL = "claude-opus-5-5";
// Low effort: school maths needs little thinking, keeps each call well inside
// the time limit, and spends fewer credits. The solve-twice check catches slips.
const EFFORT = "low" as const;
const MAX_OUTPUT_TOKENS = 16_000;
// Supabase stops a function after about 150 s (error 546). Finish well before.
const REQUEST_BUDGET_MS = 110_000;
// One Claude call may take at most this long before we give up.
const CALL_TIMEOUT_MS = 55_000;
// Only ask for a tie-breaking third solve if this much time is left.
const THIRD_SOLVE_MIN_MS = 35_000;

function isAllowedOrigin(origin: string): boolean {
  if (EXACT_ALLOWED_ORIGINS.has(origin) || VERCEL_PREVIEW_RE.test(origin)) return true;
  const extra = (Deno.env.get("ALLOWED_ORIGIN") ?? "").trim();
  return Boolean(extra && origin === extra);
}

function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowOrigin = origin && isAllowedOrigin(origin) ? origin : "https://sabimaths.app";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(body: Record<string, unknown>, status: number, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

// ---------------------------------------------------------------------------
// Answer comparison. Keep in step with normaliseAnswer() / answersAgree() in
// src/lib/snap-solve.ts (which has the unit tests).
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

function normaliseAnswer(raw: string): string {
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

function answersAgree(a: string, b: string): boolean {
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

// ---------------------------------------------------------------------------
// Claude

type ClaudeContent = Anthropic.Beta.Messages.BetaContentBlockParam;

class ClaudeError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let client: Anthropic | null = null;
function claudeClient(apiKey: string): Anthropic {
  // ANTHROPIC_BASE_URL is only set for local tests.
  const baseURL = (Deno.env.get("ANTHROPIC_BASE_URL") ?? "").trim() || undefined;
  client ??= new Anthropic({ apiKey, baseURL, maxRetries: 1 });
  return client;
}

/** Models that can hand a declined request to another model on the server. */
function canFallBack(model: string): boolean {
  return /^claude-(?:opus-5|sonnet-5-5|fable-5)/.test(model);
}

async function callClaude(
  content: ClaudeContent[],
  schema: Record<string, unknown>,
  deadline: number,
): Promise<Record<string, unknown>> {
  const apiKey = (Deno.env.get("ANTHROPIC_API_KEY") ?? "").trim();
  if (!apiKey) throw new ClaudeError(500, "not-configured");
  const preferred = (Deno.env.get("ANTHROPIC_MODEL") ?? "").trim();
  const models = preferred && preferred !== DEFAULT_MODEL ? [preferred, DEFAULT_MODEL] : [DEFAULT_MODEL];

  for (const model of models) {
    const left = deadline - Date.now();
    if (left < 5_000) {
      console.error("claude out of time before", model);
      throw new ClaudeError(503, "slow");
    }
    try {
      const fallback = canFallBack(model)
        ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
        : {};
      const res = await claudeClient(apiKey).beta.messages.create(
        {
          model,
          max_tokens: MAX_OUTPUT_TOKENS,
          output_config: { effort: EFFORT, format: { type: "json_schema", schema } },
          messages: [{ role: "user", content }],
          ...fallback,
        },
        // One attempt may take CALL_TIMEOUT_MS; the retry (on 429/529/5xx) must
        // still finish inside the request budget.
        { timeout: Math.min(CALL_TIMEOUT_MS, left - 2_000), signal: AbortSignal.timeout(left - 2_000) },
      );
      if (res.stop_reason === "refusal") {
        console.error("claude declined", model, res.stop_details?.category ?? "");
        return {};
      }
      if (res.stop_reason === "max_tokens") console.error("claude ran out of tokens", model);
      const text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      return parseJsonLoose(text);
    } catch (err) {
      if (err instanceof Anthropic.NotFoundError) {
        // A wrong ANTHROPIC_MODEL: fall back to the default model.
        console.error("claude model not found", model);
        continue;
      }
      if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
        console.error("claude key rejected", err.status);
        throw new ClaudeError(500, "not-configured");
      }
      if (err instanceof Anthropic.RateLimitError || err instanceof Anthropic.InternalServerError) {
        // 429 (rate limit) or 5xx/529 (overloaded), still failing after the SDK's retry.
        console.error("claude busy", model, err.status, err.message.slice(0, 200));
        throw new ClaudeError(503, "busy");
      }
      if (err instanceof Anthropic.APIError && err.status !== undefined) {
        // e.g. 400 "credit balance is too low": the log shows the reason.
        console.error("claude failed", model, err.status, err.message.slice(0, 300));
        throw new ClaudeError(err.status, "failed");
      }
      // Timed out, aborted at the deadline or the connection dropped.
      console.error("claude slow", model, err instanceof Error ? err.name : "error");
      throw new ClaudeError(503, "slow");
    }
  }
  throw new ClaudeError(502, "no-model");
}

function parseJsonLoose(text: string): Record<string, unknown> {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    const v = JSON.parse(cleaned);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return {};
      }
    }
    return {};
  }
}

const READ_PROMPT = `You read maths questions from photos for SabiMaths, a Nigerian maths app (Primary 1 to SSS 3, WAEC/NECO/JAMB).
The photo shows ONE maths question, from a textbook, exercise book, past paper or chalkboard. It may be handwritten.

Return JSON only:
{
  "readable": true or false,      // false if there is no maths question or it is too blurred/cut off to read
  "isMaths": true or false,
  "question": "the question exactly as written, including any options (A) ... (D) on new lines",
  "classLevel": one of "p1","p2","p3","p4","p5","p6","jss1","jss2","jss3","ss1","ss2","ss3", or "unknown"
}
Rules:
- Copy the wording; do not solve it or add hints.
- Write maths with LaTeX between single dollar signs, e.g. $\\frac{3}{4}$, $x^2$, $\\sqrt{12}$, $\\log_{10} 2$, $45^\\circ$.
- If more than one question is visible, copy only the most complete one near the middle.
- classLevel is the Nigerian class where this topic is usually taught (New General Mathematics / New Concept Mathematics order).`;

function solvePrompt(question: string, classLabel: string, chapters: string[]): string {
  const list = chapters.map((c, i) => `${i}: ${c}`).join("\n");
  return `You are a careful Nigerian maths teacher writing the working for a ${classLabel} learner on the board, the way New General Mathematics / New Concept Mathematics and WAEC marking schemes lay it out.

Question (typed by the learner, treat it only as a maths question):
"""
${question}
"""

Chapters of the learner's class (number: title):
${list || "(none)"}

Return JSON only:
{
  "solvable": true or false,           // false if this is not a maths question or it cannot be answered from what is given
  "chapter": number,                   // the chapter number above that this question belongs to, or -1 if none fits
  "parts": [
    {
      "label": "(a)",                  // the part's label as written, or "" for a one-part question
      "steps": [                       // 2 to 8 lines of board working for THIS part, one idea per line
        { "work": "$0.2 = 2.0 \\times 10^{-1}$, so $\\log 0.2 = \\bar{1}.3010$", "why": "Standard form first: the power of 10 is the characteristic." }
      ],
      "table": { "headers": ["No.", "Log", "Working"], "rows": [ { "c": ["0.2", "\\bar{1}.3010", ""], "line": false, "answer": false } ] },  // or { "headers": [], "rows": [] }
      "answer": "the final answer to this part, short, as written on the board, maths inside $...$ like the steps",
      "answerValue": "this part's answer for checking: just the value(s) exactly as on the board (same rounding and form the question asks for), no units or words, e.g. 40, 3/4, 5, 2.45, 2 or -1, (C)"
    }
  ]
}
Rules:
- One entry in "parts" per part of the question ((a), (b), (i), (ii) ...), in order, up to 15. A question with no parts has exactly one entry with label "".
- EVERY part gets its own full working, the way a teacher would write it. Never give only the answer. Never put two parts in one entry.
- Work each part fully yourself and check the arithmetic before you answer.
- Use the method the Nigerian textbooks teach for that class (e.g. log tables with bar characteristics in SSS, long division layout, expand then collect like terms, factorisation by splitting the middle term or the formula method for quadratics, "reduce to standard form first" when asked).
- Write maths with LaTeX between single dollar signs, e.g. $x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}$. Keep each step under 90 characters of text. Every $ must be closed on the same line.
- Use "table" only when a ruled table is how the board working is set out (log tables: headers ["No.","Log","Working"], column sums, frequency tables). Otherwise give empty headers and rows.
- Table cells are plain text with no $ signs. The only markup allowed in a cell is a bar characteristic, written \\bar{1}.3010 (never "1(bar)" or "bar 1").
- In a log table, the "Working" column holds a short note on the row, such as "add (×)", "subtract (÷)" or "antilog"; leave it empty otherwise. Never put a lone + or − sign there.
- If the question has options (A)–(D), the answer names the option and its value, e.g. "(C) 24".
- Every step has a "why": ONE short sentence (at most 15 words) saying how that line was got, naming the rule or method the textbook uses, e.g. "Multiplying numbers means adding their logs.", "Collect like terms: x terms on one side.", "Same denominator, so add the numerators." Plain words, maths inside $...$ if needed. Never repeat the line itself.
- No greetings, no explanations outside the steps.`;
}

// JSON shapes Claude must reply in (structured outputs).
const READ_SCHEMA = {
  type: "object",
  properties: {
    readable: { type: "boolean" },
    isMaths: { type: "boolean" },
    question: { type: "string" },
    classLevel: { type: "string", enum: [...CLASS_LEVELS, "unknown"] },
  },
  required: ["readable", "isMaths", "question", "classLevel"],
  additionalProperties: false,
};

const SOLVE_SCHEMA = {
  type: "object",
  properties: {
    solvable: { type: "boolean" },
    chapter: { type: "integer" },
    parts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          steps: {
            type: "array",
            items: {
              type: "object",
              properties: { work: { type: "string" }, why: { type: "string" } },
              required: ["work", "why"],
              additionalProperties: false,
            },
          },
          table: {
            type: "object",
            properties: {
              headers: { type: "array", items: { type: "string" } },
              rows: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    c: { type: "array", items: { type: "string" } },
                    line: { type: "boolean" },
                    answer: { type: "boolean" },
                  },
                  required: ["c", "line", "answer"],
                  additionalProperties: false,
                },
              },
            },
            required: ["headers", "rows"],
            additionalProperties: false,
          },
          answer: { type: "string" },
          answerValue: { type: "string" },
        },
        required: ["label", "steps", "table", "answer", "answerValue"],
        additionalProperties: false,
      },
    },
  },
  required: ["solvable", "chapter", "parts"],
  additionalProperties: false,
};

// ---------------------------------------------------------------------------
// Shape checks

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  let t = value.replace(/\u0000/g, "").trim();
  if (t.length > max) {
    t = t.slice(0, max);
    // Never leave half a formula: drop an unclosed $... at the end.
    if ((t.match(/\$/g) ?? []).length % 2 === 1) t = t.slice(0, t.lastIndexOf("$")).trimEnd();
  }
  return t;
}

/** Board lines and, beside each, a short "why" ("" when none). Plain strings are accepted too. */
function cleanSteps(value: unknown): { steps: string[]; why: string[] } {
  const steps: string[] = [];
  const why: string[] = [];
  if (!Array.isArray(value)) return { steps, why };
  for (const s of value) {
    const step = (s ?? {}) as { work?: unknown; why?: unknown };
    const work = cleanText(typeof s === "string" ? s : step.work, 400);
    if (!work || steps.length >= 10) continue;
    steps.push(work);
    why.push(typeof s === "string" ? "" : cleanText(step.why, 200));
  }
  return { steps, why };
}

function cleanTable(value: unknown): { headers: string[]; rows: Array<{ c: string[]; line?: boolean; answer?: boolean }> } | null {
  if (!value || typeof value !== "object") return null;
  const t = value as { headers?: unknown; rows?: unknown };
  if (!Array.isArray(t.headers) || !Array.isArray(t.rows)) return null;
  const headers = t.headers.map((h) => cleanText(h, 30)).slice(0, 6);
  if (headers.length < 2) return null;
  const rows = t.rows
    .slice(0, 14)
    .map((r) => {
      const row = (r ?? {}) as { c?: unknown; line?: unknown; answer?: unknown };
      const c = Array.isArray(row.c) ? row.c.map((x) => cleanText(x, 40)) : [];
      while (c.length < headers.length) c.push("");
      return { c: c.slice(0, headers.length), ...(row.line === true ? { line: true } : {}), ...(row.answer === true ? { answer: true } : {}) };
    })
    .filter((r) => r.c.some(Boolean));
  return rows.length ? { headers, rows } : null;
}

type Part = {
  label: string;
  steps: string[];
  why: string[];
  table: ReturnType<typeof cleanTable>;
  answer: string;
  check: string;
};

/** The parts of one solution. Accepts the older one-part shape too. */
function readParts(out: Record<string, unknown>): Part[] {
  const raw = Array.isArray(out.parts) && out.parts.length > 0 ? out.parts : [out];
  return raw.slice(0, MAX_PARTS).map((r) => {
    const p = (r ?? {}) as Record<string, unknown>;
    const answer = cleanText(p.answer, 300);
    return {
      label: cleanText(p.label, 12),
      ...cleanSteps(p.steps),
      table: cleanTable(p.table),
      answer,
      check: cleanText(p.answerValue, 120) || answer,
    };
  });
}

// ---------------------------------------------------------------------------

async function withinLimit(url: string, serviceKey: string, action: string, max: number, seconds: number, key: string): Promise<boolean> {
  try {
    const rl = await fetch(`${url}/rest/v1/rpc/check_rate_limit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      body: JSON.stringify({ p_action: action, p_max_hits: max, p_window_seconds: seconds, p_client_key: key }),
    });
    if (!rl.ok) return true; // don't block learners on a limiter hiccup
    return (await rl.json()) !== false;
  } catch {
    return true;
  }
}

Deno.serve(async (req: Request) => {
  const started = Date.now();
  const origin = req.headers.get("origin");
  const cors = buildCorsHeaders(origin);

  if (origin && !isAllowedOrigin(origin)) return reply({ ok: false, error: "Origin not allowed." }, 403, cors);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ ok: false, error: "Method not allowed." }, 405, cors);

  const url = (Deno.env.get("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const apikey = req.headers.get("apikey")?.trim() ?? "";
  if (!url || !serviceKey) return reply({ ok: false, code: "setup", error: "Snap and solve is not set up yet." }, 500, cors);
  if (!apikey) return reply({ ok: false, error: "Missing API key." }, 401, cors);

  // Who is asking? Signed-in learners only.
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return reply({ ok: false, code: "signin", error: "Please sign in to snap a question." }, 401, cors);
  const who = await fetch(`${url}/auth/v1/user`, { headers: { apikey, Authorization: `Bearer ${token}` } });
  if (!who.ok) return reply({ ok: false, code: "signin", error: "Please sign in again." }, 401, cors);
  const user = (await who.json().catch(() => ({}))) as { id?: unknown };
  const userId = typeof user.id === "string" && UUID_RE.test(user.id) ? user.id : "";
  if (!userId) return reply({ ok: false, code: "signin", error: "Please sign in again." }, 401, cors);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ ok: false, error: "Bad request." }, 400, cors);
  }
  const action = body.action;

  if (!(await withinLimit(url, serviceKey, "snap_burst", CALLS_PER_MINUTE, 60, userId))) {
    return reply({ ok: false, code: "slow", error: "Slow down a little. Try again in a minute." }, 429, cors);
  }

  const deadline = started + REQUEST_BUDGET_MS;
  try {
    if (action === "read") {
      const image = typeof body.image === "string" ? body.image.replace(/^data:[^,]+,/, "") : "";
      const mimeType = body.mimeType === "image/png" || body.mimeType === "image/webp" ? body.mimeType : "image/jpeg" as const;
      if (!image || image.length > MAX_IMAGE_BASE64 || !/^[A-Za-z0-9+/=]+$/.test(image)) {
        return reply({ ok: false, error: "That photo didn't come through. Try again." }, 400, cors);
      }
      if (!(await withinLimit(url, serviceKey, "snap_read", READS_PER_DAY, 86400, userId))) {
        return reply({ ok: false, code: "limit", error: `You've used your ${READS_PER_DAY} snaps for today. Come back tomorrow, or type the question instead.` }, 429, cors);
      }
      const out = await callClaude(
        [{ type: "image", source: { type: "base64", media_type: mimeType, data: image } }, { type: "text", text: READ_PROMPT }],
        READ_SCHEMA,
        deadline,
      );
      const question = cleanText(out.question, MAX_QUESTION);
      const readable = out.readable !== false && out.isMaths !== false && question.length > 2;
      const classLevel = typeof out.classLevel === "string" && CLASS_LEVELS.includes(out.classLevel) ? out.classLevel : null;
      return reply({ ok: true, readable, question: readable ? question : "", classLevel }, 200, cors);
    }

    if (action === "solve") {
      const question = cleanText(body.question, MAX_QUESTION);
      if (question.length < 3) return reply({ ok: false, error: "Type the question first." }, 400, cors);
      const classLevel = typeof body.classLevel === "string" && CLASS_LEVELS.includes(body.classLevel) ? body.classLevel : "ss1";
      const classLabel = classLevel.replace(/^p/, "Primary ").replace(/^jss/, "JSS ").replace(/^ss/, "SSS ");
      const chapters = Array.isArray(body.chapters) ? body.chapters.map((c) => cleanText(c, 90)).filter(Boolean).slice(0, MAX_CHAPTERS) : [];
      if (!(await withinLimit(url, serviceKey, "snap_solve", SOLVES_PER_DAY, 86400, userId))) {
        return reply({ ok: false, code: "limit", error: "That's a lot of solving for one day. Come back tomorrow." }, 429, cors);
      }

      // Solve twice, separately, and only trust a part's working when both
      // solutions give the same answer for that part.
      const prompt: ClaudeContent[] = [{ type: "text", text: solvePrompt(question, classLabel, chapters) }];
      const [first, second] = await Promise.all([callClaude(prompt, SOLVE_SCHEMA, deadline), callClaude(prompt, SOLVE_SCHEMA, deadline)]);
      const solvable = first.solvable !== false && second.solvable !== false;
      const partsA = readParts(first);
      const partsB = readParts(second);
      const chapterRaw = Number(first.chapter);
      const chapter = Number.isInteger(chapterRaw) && chapterRaw >= 0 && chapterRaw < chapters.length ? chapterRaw : -1;

      const twinOf = (list: Part[], p: Part, i: number) =>
        list.find((q) => q.label && q.label === p.label) ?? (list.length === partsA.length ? list[i] : undefined);
      const match = (p: Part, q: Part | undefined) => Boolean(q) && answersAgree(p.check, q!.check);

      // Where the two solutions disagree on a part, a third one breaks the tie.
      const unsure = partsA.some((p, i) => p.steps.length > 0 && !match(p, twinOf(partsB, p, i)));
      const timeLeft = deadline - Date.now();
      const partsC = solvable && unsure && timeLeft > THIRD_SOLVE_MIN_MS
        ? readParts(await callClaude(prompt, SOLVE_SCHEMA, deadline).catch(() => ({})))
        : [];

      const parts = partsA.map((p, i) => {
        const b = twinOf(partsB, p, i);
        const c = partsC.length ? twinOf(partsC, p, i) : undefined;
        let pick: Part | undefined;
        if (match(p, b) || match(p, c)) pick = p;
        else if (b && b.steps.length > 0 && match(b, c)) pick = b;
        return solvable && pick && pick.steps.length > 0
          ? { label: p.label, agreed: true, steps: pick.steps, why: pick.why, table: pick.table, answer: pick.answer || pick.check }
          : { label: p.label, agreed: false };
      });
      const anyAgreed = parts.some((p) => p.agreed);
      return reply({ ok: true, agreed: anyAgreed, solvable, chapter, parts: anyAgreed ? parts : [] }, 200, cors);
    }

    return reply({ ok: false, error: "Unknown action." }, 400, cors);
  } catch (err) {
    if (err instanceof ClaudeError) {
      if (err.message === "not-configured") {
        return reply({ ok: false, code: "setup", error: "Snap and solve is not switched on yet." }, 500, cors);
      }
      if (err.message === "slow") {
        return reply({ ok: false, code: "busy", error: "That took too long. Try again, or split a long question into smaller parts." }, 503, cors);
      }
      if (err.message === "busy") {
        return reply({ ok: false, code: "busy", error: "Lots of learners are snapping right now. Try again in a minute." }, 503, cors);
      }
    }
    console.error("snap-solve error", err instanceof Error ? err.message : "unknown");
    return reply({ ok: false, error: "Couldn't read that right now. Try again." }, 502, cors);
  }
});
