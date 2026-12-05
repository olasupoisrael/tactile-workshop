import { describe, expect, it } from "vitest";
import { SYLLABI } from "..";
import { generateSyllabus } from ".";
import { eliminationRows, expandRows, factoriseRows } from "./board-algebra";
import { quad } from "./helpers";

describe("textbook-style algebra working", () => {
  it("expands to the right quadratic and factorises back to the same brackets", () => {
    for (let p = 1; p <= 3; p++)
      for (let q = -6; q <= 6; q++)
        for (let s = -6; s <= 6; s++) {
          if (q === 0 || s === 0) continue;
          const ex = expandRows(p, q, 1, s);
          expect(ex.at(-1)!.r).toBe(quad(p, p * s + q, q * s));
          const fa = factoriseRows(p, q, 1, s);
          expect(fa[3].l).toBe(quad(p, p * s + q, q * s));
          expect(fa.at(-1)!.answer).toBe(true);
        }
  });

  it("ends elimination on the right x and y", () => {
    const rows = eliminationRows(2, 3, 13, 5, -2, 4, 2, 3);
    const answers = rows.filter((r) => r.answer).map((r) => r.r);
    expect(answers[0]).toMatch(/= 3$|^3$/);
    expect(answers.at(-1)).toMatch(/= 2$|^2$/);
  });

  it("gives every lines board clean text and a marked answer, across many seeds", () => {
    let count = 0;
    for (const s of SYLLABI)
      for (let seed = 1; seed <= 15; seed++)
        for (const q of generateSyllabus(s, seed)) {
          if (q.board?.kind !== "lines") continue;
          count++;
          const text = JSON.stringify(q.board);
          expect(text, q.id).not.toMatch(/NaN|undefined|Infinity|\[object/);
          expect(q.board.rows.some((r) => r.answer), q.id).toBe(true);
        }
    expect(count).toBeGreaterThan(500);
  });
});
