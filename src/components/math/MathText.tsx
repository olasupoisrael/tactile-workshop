// src/components/math/MathText.tsx
// Offline KaTeX math renderer (trust: false to block LaTeX links/JS XSS).
// Supports explicit $...$ LaTeX segments and dedicated display/inline formula blocks.
"use client";

import katex from "katex";
import "katex/dist/katex.min.css";
import { useMemo } from "react";
import { formatSpeechText } from "@/lib/speech-prefs";

function renderKatexSafe(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      maxSize: 20,
      maxExpand: 100,
    });
  } catch {
    return "";
  }
}

export function MathFormula({
  latex,
  displayMode = false,
  className = "",
}: {
  latex: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = useMemo(() => renderKatexSafe(latex, displayMode), [latex, displayMode]);
  if (!html) {
    return <span className={`font-mono ${className}`}>{latex}</span>;
  }
  return (
    <span
      className={
        displayMode
          ? `block max-w-full overflow-x-auto overflow-y-hidden py-1 ${className}`
          : `inline-block max-w-full align-middle ${className}`
      }
      aria-label={formatSpeechText(latex)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Converts common math shorthand inside plain problem text (e.g. S_∞, x², dy/dx, √13,
 * =>, ⁿPᵣ, ⁿCᵣ, ^5C₂, ^5P_2, ∫₀^4, A⁻¹, a^2, 2^(2x − 1), $...$) into crisp KaTeX fragments
 * while keeping surrounding prose untouched.
 */
const PERM_COMB_TOKEN = String.raw`\^\d+[PC](?:_\d+|[₀-₉]+)`;
const INTEGRAL_TOKEN = String.raw`∫(?:_[A-Za-z0-9]+|[₀-₉]+)\^(?:\{[^{}\n]{1,20}\}|\([^()\n]{1,20}\)|[-−]?[A-Za-z0-9]+)`;
const NTH_ROOT_POWER_TOKEN = String.raw`\(ⁿ√[A-Za-z0-9]+\)\^(?:\([^()\n]{1,20}\)|[A-Za-z0-9]+)`;
const CARET_TOKEN =
  String.raw`(?:\([^()\n]{1,40}\)|[A-Za-z0-9.₀-₉⁰-⁹]+)?\^(?:\{[^{}\n]{1,40}\}|\([^()\n]{1,40}\)|[-−]?\d+(?:\.\d+)?|[A-Za-z](?![A-Za-z]))`;
const SUBSCRIPT_TOKEN =
  String.raw`(?:log_[A-Za-z0-9]+|\b[A-Za-z]_(?:\{[^{}\n]{1,20}\}|\d+|[a-z](?![A-Za-z])))`;
const UNICODE_SCRIPT_TOKEN =
  String.raw`(?:[A-Za-z0-9]+[²³⁴⁵⁶⁷⁸⁹⁰]+|\b[A-Za-z][₀₁₂₃₄₅₆₇₈₉ₙᵣ]+)`;

const MATH_SEGMENT_RE = new RegExp(
  String.raw`(\$\$[^$]+\$\$|\$[^$]+\$|dy\/dx|d²y\/dx²|S_∞|ⁿPᵣ|ⁿCᵣ|A⁻¹|${PERM_COMB_TOKEN}|${INTEGRAL_TOKEN}|${NTH_ROOT_POWER_TOKEN}|√\d+|√\([^)]+\)|${CARET_TOKEN}|${SUBSCRIPT_TOKEN}|${UNICODE_SCRIPT_TOKEN}|=>|->)`,
  "g",
);

const CARET_SPLIT_RE = /^(\([^()\n]{1,40}\)|[A-Za-z0-9.₀-₉⁰-⁹]+)?\^(.+)$/;
const SUBSCRIPT_SPLIT_RE = /^([A-Za-z]+)_(.+)$/;
const LATEX_SAFE_RE = /^[A-Za-z0-9.+\-−×÷·/*=, ()⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉ₙᵣ]*$/;

const UNICODE_SUP_MAP: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

const UNICODE_SUB_MAP: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "ₙ": "n",
  "ᵣ": "r",
};

function normalizeUnicodeScripts(input: string): string {
  return input
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (seq) => {
      const digits = Array.from(seq)
        .map((ch) => UNICODE_SUP_MAP[ch] ?? ch)
        .join("");
      return `^{${digits}}`;
    })
    .replace(/[₀₁₂₃₄₅₆₇₈₉ₙᵣ]+/g, (seq) => {
      const chars = Array.from(seq)
        .map((ch) => UNICODE_SUB_MAP[ch] ?? ch)
        .join("");
      return `_{${chars}}`;
    });
}

function stripWrapper(raw: string): string {
  if (
    (raw.startsWith("{") && raw.endsWith("}")) ||
    (raw.startsWith("(") && raw.endsWith(")"))
  ) {
    return raw.slice(1, -1);
  }
  return raw;
}

/** Returns a KaTeX-safe version of a plain fragment, or null if it holds glyphs KaTeX may not know. */
function plainToLatex(raw: string): string | null {
  if (!LATEX_SAFE_RE.test(raw)) return null;
  return normalizeUnicodeScripts(raw)
    .replace(/−/g, "-")
    .replace(/×/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/·/g, "\\cdot ")
    .replace(/\*/g, "\\times ");
}

type ScriptParts = { base: string; script: string; kind: "sup" | "sub" };

function splitScriptToken(token: string): ScriptParts | null {
  if (token.includes("^")) {
    const m = CARET_SPLIT_RE.exec(token);
    if (!m) return null;
    return { base: m[1] ?? "", script: stripWrapper(m[2]), kind: "sup" };
  }
  if (token.includes("_") && token !== "S_∞") {
    const m = SUBSCRIPT_SPLIT_RE.exec(token);
    if (!m) return null;
    return { base: m[1], script: stripWrapper(m[2]), kind: "sub" };
  }
  return null;
}

function scriptToLatex({ base, script, kind }: ScriptParts): string | null {
  const scriptLatex = plainToLatex(script);
  if (scriptLatex === null) return null;
  const op = kind === "sup" ? "^" : "_";
  if (kind === "sub" && base === "log") return `\\log${op}{${scriptLatex}}`;
  const baseLatex = base ? plainToLatex(base) : "{}";
  if (baseLatex === null) return null;
  return `${baseLatex}${op}{${scriptLatex}}`;
}

function segmentToLatex(token: string): string {
  if (token.startsWith("$$") && token.endsWith("$$")) return token.slice(2, -2);
  if (token.startsWith("$") && token.endsWith("$")) return token.slice(1, -1);
  if (token === "dy/dx") return "\\frac{dy}{dx}";
  if (token === "d²y/dx²") return "\\frac{d^2y}{dx^2}";
  if (token === "S_∞") return "S_{\\infty}";
  if (token === "ⁿPᵣ") return "{}^{n}P_{r}";
  if (token === "ⁿCᵣ") return "{}^{n}C_{r}";
  if (token === "A⁻¹") return "A^{-1}";
  if (token === "=>" || token === "->") return "\\Rightarrow";
  const permComb = /^\^(\d+)([PC])(?:_(\d+)|([₀-₉]+))$/.exec(token);
  if (permComb) {
    const sub = permComb[3] ?? Array.from(permComb[4]!).map((c) => UNICODE_SUB_MAP[c] ?? c).join("");
    return `{}^{${permComb[1]}}${permComb[2]}_{${sub}}`;
  }
  const integral = /^∫(?:_([A-Za-z0-9]+)|([₀-₉]+))\^(.+)$/.exec(token);
  if (integral) {
    const low = integral[1] ?? Array.from(integral[2]!).map((c) => UNICODE_SUB_MAP[c] ?? c).join("");
    const high = plainToLatex(stripWrapper(integral[3]!)) ?? stripWrapper(integral[3]!);
    return `\\int_{${low}}^{${high}}`;
  }
  const nthRootPow = /^\(ⁿ√([A-Za-z0-9]+)\)\^(.+)$/.exec(token);
  if (nthRootPow) {
    const exp = plainToLatex(stripWrapper(nthRootPow[2]!)) ?? stripWrapper(nthRootPow[2]!);
    return `(\\sqrt[n]{${nthRootPow[1]}})^{${exp}}`;
  }
  if (token.startsWith("√(") && token.endsWith(")")) {
    const inner = plainToLatex(token.slice(2, -1)) ?? token.slice(2, -1);
    return `\\sqrt{${inner}}`;
  }
  if (token.startsWith("√")) return `\\sqrt{${token.slice(1)}}`;
  if (/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉ₙᵣ]/.test(token)) {
    return normalizeUnicodeScripts(token);
  }
  return token;
}

type MathPart =
  | { kind: "text"; value: string }
  | { kind: "math"; value: string; html: string }
  | { kind: "script"; value: string; parts: ScriptParts };

/** Splits plain problem text into prose, KaTeX fragments and HTML super/subscript fallbacks. */
export function parseMathText(text: string): MathPart[] {
  const out: MathPart[] = [];
  let lastIndex = 0;
  const re = new RegExp(MATH_SEGMENT_RE.source, "g");
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    const token = match[0];
    if (!token) {
      re.lastIndex += 1;
      continue;
    }
    if (match.index > lastIndex) {
      out.push({ kind: "text", value: text.slice(lastIndex, match.index) });
    }

    const isSpecializedToken =
      token.startsWith("$") ||
      token === "S_∞" ||
      token.startsWith("∫") ||
      token.startsWith("(ⁿ√") ||
      /^\^\d+[PC]/.test(token);

    const scriptParts = isSpecializedToken ? null : splitScriptToken(token);
    if (scriptParts) {
      const latex = scriptToLatex(scriptParts);
      const html = latex ? renderKatexSafe(latex, false) : "";
      if (html) {
        out.push({ kind: "math", value: token, html });
      } else {
        out.push({ kind: "script", value: token, parts: scriptParts });
      }
    } else {
      const html = renderKatexSafe(segmentToLatex(token), false);
      if (html) {
        out.push({ kind: "math", value: token, html });
      } else {
        out.push({ kind: "text", value: token });
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    out.push({ kind: "text", value: text.slice(lastIndex) });
  }
  return out;
}

export function MathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = useMemo(() => parseMathText(text), [text]);

  const hasMath = parts.some((p) => p.kind !== "text");
  if (!hasMath) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  return (
    <span className={className || undefined}>
      {parts.map((part, idx) => {
        if (part.kind === "math") {
          return (
            <span
              key={idx}
              aria-label={formatSpeechText(part.value)}
              dangerouslySetInnerHTML={{ __html: part.html }}
            />
          );
        }
        if (part.kind === "script") {
          const { base, script, kind } = part.parts;
          return (
            <span key={idx} aria-label={formatSpeechText(part.value)}>
              {base}
              {kind === "sup" ? (
                <sup className="text-[0.72em] font-bold">{script}</sup>
              ) : (
                <sub className="text-[0.72em] font-bold">{script}</sub>
              )}
            </span>
          );
        }
        return <span key={idx}>{part.value}</span>;
      })}
    </span>
  );
}
