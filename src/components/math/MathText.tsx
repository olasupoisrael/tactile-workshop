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
 */
const MATH_SEGMENT_RE =
  /(\$\$[^$]+\$\$|\$[^$]+\$|dy\/dx|d²y\/dx²|S_∞|ⁿPᵣ|ⁿCᵣ|A⁻¹|√\d+|√\([^)]+\)|[a-zA-Z]²|[a-zA-Z]³|=>|->)/g;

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

export function MathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const parts = useMemo(() => {
    const out: Array<{ kind: "text" | "math"; value: string; html?: string }> = [];
    let lastIndex = 0;
    const re = new RegExp(MATH_SEGMENT_RE.source, "g");
    let match: RegExpExecArray | null;

    while ((match = re.exec(text)) !== null) {
      if (match.index > lastIndex) {
        out.push({ kind: "text", value: text.slice(lastIndex, match.index) });
      }
      const token = match[0];
      const latex = segmentToLatex(token);
      const html = renderKatexSafe(latex, false);
      if (html) {
        out.push({ kind: "math", value: token, html });
      } else {
        out.push({ kind: "text", value: token });
      }
      lastIndex = match.index + token.length;
    }

    if (lastIndex < text.length) {
      out.push({ kind: "text", value: text.slice(lastIndex) });
    }
    return out;
  }, [text]);

  const hasMath = parts.some((p) => p.kind === "math" && p.html);
  if (!hasMath) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  return (
    <span className={className || undefined}>
      {parts.map((part, idx) =>
        part.kind === "math" && part.html ? (
          <span
            key={idx}
            aria-label={formatSpeechText(part.value)}
            dangerouslySetInnerHTML={{ __html: part.html }}
          />
        ) : (
          <span key={idx}>{part.value}</span>
        ),
      )}
    </span>
  );
}
