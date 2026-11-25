// src/components/math/MathText.test.ts
// Caret / underscore shorthand must always be typeset as real super- and subscripts.
import { describe, expect, it } from "vitest";
import { generateWorldSession } from "@/lib/curriculum";
import { CLASS_BANDS, WORLD_IDS } from "@/lib/progress-storage";
import { parseMathText } from "./MathText";

function proseOnly(text: string): string {
  return parseMathText(text)
    .filter((p) => p.kind === "text")
    .map((p) => p.value)
    .join("");
}

function typesetTokens(text: string): string[] {
  return parseMathText(text)
    .filter((p) => p.kind !== "text")
    .map((p) => p.value);
}

describe("MathText caret and subscript typesetting", () => {
  it.each([
    ["Find a^2 + b^2 when a = 3.", ["a^2", "b^2"]],
    ["Compute 50 × (1/2)^3 mg.", ["(1/2)^3"]],
    ["Solve 2^(2x − 1) = 32.", ["2^(2x − 1)"]],
    ["Write 0.00032 as 3.2 × 10^-4.", ["10^-4"]],
    ["Then use Tₙ = ar^(n−1).", ["ar^(n−1)"]],
    ["Rewrite log_b(M) = k as M = b^k.", ["log_b", "b^k"]],
    ["Multiply ^5C₂ by ^4C₂.", ["^5C₂", "^4C₂"]],
    ["Compute ^6P_2 and ^6C_3.", ["^6P_2", "^6C_3"]],
    ["Evaluate ∫₀^4 (3x²) dx.", ["∫₀^4", "3x²"]],
    ["Find T_7 of the sequence.", ["T_7"]],
    ["(2³)^(2/3) = 2².", ["(2³)^(2/3)", "2²"]],
  ])("typesets %s", (text, expected) => {
    expect(typesetTokens(text)).toEqual(expect.arrayContaining(expected));
    expect(proseOnly(text)).not.toMatch(/\^/);
  });

  it("leaves plain prose untouched", () => {
    const text = "A bus starts at rest. What is its velocity at 5 s?";
    expect(parseMathText(text)).toEqual([{ kind: "text", value: text }]);
    expect(typesetTokens("Use the rough_work notes.")).toEqual([]);
  });

  it("never shows a raw caret in any generated prompt, choice, hint or working step", () => {
    const leaks: string[] = [];
    for (const worldId of WORLD_IDS) {
      for (const band of CLASS_BANDS) {
        for (let seed = 1; seed <= 12; seed += 1) {
          for (const p of generateWorldSession(worldId, band, { seed, count: 8 })) {
            const texts = [
              p.prompt.en,
              p.prompt.pcm,
              p.hint.en,
              p.hint.pcm,
              ...p.workingSteps.en,
              ...p.workingSteps.pcm,
              ...(p.interaction.kind === "choice"
                ? p.interaction.options.flatMap((o) => [o.text.en, o.text.pcm])
                : []),
            ];
            for (const t of texts) {
              if (proseOnly(t).includes("^")) leaks.push(`${p.topicId}: ${t}`);
            }
          }
        }
      }
    }
    expect([...new Set(leaks)].slice(0, 10)).toEqual([]);
  });
});
