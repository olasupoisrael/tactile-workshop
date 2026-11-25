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
 * =>, ⁿPᵣ, ⁿCᵣ, A⁻¹, $...$) into crisp KaTeX fragments while keeping prose untouched.
 *
 * Caret / underscore shorthand is typeset as real super- and subscripts, so learners
 * never see raw "a^2", "2^(2x − 1)", "10^-3", "^5C₂", "T_7" or "log_2(x)":
 *   a^2 → a², (1/2)^3 → (½)³, 2^(2x − 1) → 2 with "2x − 1" raised, T_7 → T₇.
 */
const CARET_TOKEN =
  String.raw`(?:\([^()\n]{1,40}\)|[A-Za-z0-9.]+)?\^(?:\{[^{}\n]{1,40}\}|\([^()\n]{1,40}\)|[-−]?\d+(?:\.\d+)?|[A-Za-z](?![A-Za-z]))`;
const SUBSCRIPT_TOKEN =
  String.raw`(?:log_[A-Za-z0-9]+|\b[A-Za-z]_(?:\{[^{}\n]{1,20}\}|\d+|[a-z](?![A-Za-z])))`;

const MATH_SEGMENT_RE = new RegExp(
  String.raw`(\$\$[^$]+\$\$|\$[^$]+\$|dy\/dx|d²y\/dx²|S_∞|ⁿPᵣ|ⁿCᵣ|A⁻¹|√\d+|√\([^)]+\)|${CARET_TOKEN}|${SUBSCRIPT_TOKEN}|[a-zA-Z]²|[a-zA-Z]³|=>|->)`,
  "g",
);

const CARET_SPLIT_RE = /^(\([^()\n]{1,40}\)|[A-Za-z0-9.]+)?\^(.+)$/;
const SUBSCRIPT_SPLIT_RE = /^([A-Za-z]+)_(.+)$/;
const LATEX_SAFE_RE = /^[A-Za-z0-9.+\-−×÷·/*=, ()]*$/;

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
  return raw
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
  if (token.startsWith("√(") && token.endsWith(")")) {
    return `\\sqrt{${token.slice(2, -1)}}`;
  }
  if (token.startsWith("√")) return `\\sqrt{${token.slice(1)}}`;
  if (token.endsWith("²") && token.length === 2) return `${token[0]}^2`;
  if (token.endsWith("³") && token.length === 2) return `${token[0]}^3`;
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

    const scriptParts =
      token.startsWith("$") || token === "S_∞" ? null : splitScriptToken(token);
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
