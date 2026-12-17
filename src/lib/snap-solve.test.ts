import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { answersAgree, chaptersForClass, normaliseAnswer } from "./snap-solve";

describe("snap and solve: answers agree", () => {
  it("matches the same answer written in different ways", () => {
    expect(answersAgree("x = 5", "5")).toBe(true);
    expect(answersAgree("$\\frac{3}{4}$", "0.75")).toBe(true);
    expect(answersAgree("₦12,500", "12500 naira")).toBe(true);
    expect(answersAgree("60^\\circ", "60°")).toBe(true);
    expect(answersAgree("2 or 3", "3, 2")).toBe(true);
    expect(answersAgree("(C) 24", "(c)24")).toBe(true);
    expect(answersAgree("2.45", "2.450")).toBe(true);
    expect(answersAgree("1 3/5", "$\\frac{8}{5}$")).toBe(true);
    expect(answersAgree("x = 3, y = 4", "y = 4, x = 3")).toBe(true);
    expect(answersAgree("x = 2 or x = -1", "-1, 2")).toBe(true);
    expect(answersAgree("(5, 0) and (0, 5)", "(0, 5) and (5, 0)")).toBe(true);
    expect(answersAgree("2.5 × 10⁻³", "$2.5 \\times 10^{-3}$")).toBe(true);
    expect(answersAgree("√7", "$\\sqrt{7}$")).toBe(true);
    expect(answersAgree("45° and 135°", "$45^\\circ$ and $135^\\circ$")).toBe(true);
  });

  it("ignores units and labels (rectangle area 4 cm by 10 cm)", () => {
    expect(answersAgree("40 cm²", "40")).toBe(true);
    expect(answersAgree("Area = 40 cm²", "$40\\,\\text{cm}^2$")).toBe(true);
    expect(answersAgree("40 square centimetres", "40cm^2")).toBe(true);
    expect(answersAgree("3.6 m", "3.6")).toBe(true);
    expect(answersAgree("N10800", "₦10,800.00")).toBe(true);
    expect(answersAgree("40 cm²", "400")).toBe(false);
    expect(answersAgree("2x + 3", "2x + 5")).toBe(false);
  });

  it("flags answers that differ", () => {
    expect(answersAgree("5", "6")).toBe(false);
    expect(answersAgree("(B) 24", "(C) 24")).toBe(false);
    expect(answersAgree("", "")).toBe(false);
    expect(answersAgree("2.4", "2.5")).toBe(false);
    expect(answersAgree("486.2", "486")).toBe(false);
    expect(answersAgree("268", "267")).toBe(false);
    expect(answersAgree("13, 48, 99, 332", "48, 13, 99, 332")).toBe(false);
    expect(answersAgree("60 cm", "60 m")).toBe(false);
    expect(answersAgree("5/6", "10/12")).toBe(false);
    expect(answersAgree("x = 3, y = -1", "x = -1, y = 3")).toBe(false);
    expect(answersAgree("Above the line y = x + 1", "Below the line y = x + 1")).toBe(false);
    expect(answersAgree("(-2, -3) and (4, -9)", "(-2, -9) and (4, -3)")).toBe(false);
  });

  it("keeps the server copy of the checker the same as this one", () => {
    const server = readFileSync(join(process.cwd(), "supabase/functions/snap-solve/index.ts"), "utf8");
    const client = readFileSync(join(process.cwd(), "src/lib/snap-solve.ts"), "utf8");
    const body = (src: string, name: string) => {
      const start = src.indexOf(`function ${name}(`);
      const end = src.indexOf("\n}\n", start);
      return src.slice(start, end);
    };
    for (const fn of ["canonicalAnswer", "normaliseAnswer", "unknownOf", "splitValues", "unitKey", "unitsOf", "numericValue", "sameValue", "answersAgree"]) {
      expect(body(server, fn).length).toBeGreaterThan(50);
      expect(body(server, fn)).toBe(body(client, fn));
    }
    expect(normaliseAnswer("Ans: x = 7.")).toBe("7");
  });
});

describe("snap and solve: chapter lists", () => {
  it("lists Core then Further Maths chapters for SSS", () => {
    const ss2 = chaptersForClass("ss2");
    expect(ss2[0]!.track).toBe("core");
    expect(ss2.some((c) => c.track === "further")).toBe(true);
    expect(ss2.every((c) => c.topicId.startsWith("cls-ss2-"))).toBe(true);
    expect(ss2.length).toBeLessThanOrEqual(80);
  });
  it("lists only Core chapters below SSS", () => {
    const jss1 = chaptersForClass("jss1");
    expect(jss1.length).toBeGreaterThan(5);
    expect(jss1.every((c) => c.track === "core")).toBe(true);
  });
});

describe("snap and solve: read-aloud text", () => {
  it("reads LaTeX as words, never 'dollar' or backslashes", async () => {
    const { latexToSpeech } = await import("./snap-solve");
    const { formatSpeechText } = await import("./speech-prefs");
    const say = (s: string) => formatSpeechText(latexToSpeech(s));
    const a = say("(a) $(x - 2)(x + 1) = 0 \\implies x = 2$ or $-1$");
    expect(a).not.toMatch(/[$\\{}]|dollar|implies/);
    expect(a).toContain("x minus 2");
    expect(a).toContain("equals");
    expect(say("$x = \\frac{1}{3}$")).toContain("1 over 3");
    expect(say("$3x^2 - 5x - 2 = 0$")).toContain("3 x squared minus 5 x minus 2 equals 0");
    expect(say("$\\sqrt{12} = 2\\sqrt{3}$")).toContain("square root of 12");
    expect(say("$45^\\circ$")).toContain("45 degrees");
  });
});

describe("snap and solve: maths the AI forgot to mark", () => {
  it("draws bare LaTeX as maths and keeps table cells plain", async () => {
    const { ensureMath, plainCell } = await import("./snap-solve");
    expect(ensureMath("40\\text{ cm}^2")).toBe("$40\\text{ cm}^2$");
    expect(ensureMath("$x = 2$ or $x = 3$")).toBe("$x = 2$ or $x = 3$");
    expect(ensureMath("Multiply the length by the width")).toBe("Multiply the length by the width");
    expect(ensureMath("Area = 40\\text{ cm}^2")).toBe("$\\text{Area } = 40\\text{ cm}^2$");
    expect(plainCell("$40\\text{ cm}^2$")).toBe("40 cm²");
    expect(plainCell("\\frac{3}{4}")).toBe("3/4");
    expect(plainCell("1(bar).3010")).toBe("1\u0304.3010");
    expect(plainCell("$\\bar{2}.4771$")).toBe("2\u0304.4771");
    expect(plainCell("\\overline{3}.7781")).toBe("3\u0304.7781");
    expect(plainCell("bar 1.3010")).toBe("1\u0304.3010");
    expect(plainCell("1.5378")).toBe("1.5378");
  });

  it("drops an unheaded last column that only holds signs", async () => {
    const { tidyTable } = await import("./snap-solve");
    const t = tidyTable(["No.", "Log", ""], [
      { c: ["0.2", "1(bar).3010", ""] },
      { c: ["0.03", "2(bar).4771", "+"] },
      { c: ["0.006", "3(bar).7781", ""], line: true, answer: true },
    ]);
    expect(t?.headers).toEqual(["No.", "Log"]);
    expect(t?.rows.map((r) => r.c)).toEqual([["0.2", "1\u0304.3010"], ["0.03", "2\u0304.4771"], ["0.006", "3\u0304.7781"]]);
    expect(t?.rows[2]).toMatchObject({ line: true, answer: true });
    expect(t?.layout).toBe("plain");
    const kept = tidyTable(["No.", "Log", "Working"], [{ c: ["34.5", "1.5378", "add (×)"] }]);
    expect(kept?.headers).toEqual(["No.", "Log", "Working"]);
    expect(kept?.layout).toBeUndefined();
    expect(tidyTable(["x", "f", "fx"], [{ c: ["1", "2", "2"] }])?.layout).toBe("plain");
  });
});
