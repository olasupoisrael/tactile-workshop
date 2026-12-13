import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Lesson tags and badges must name Nigerian exams (WAEC, NECO, JAMB, BECE,
// Common Entrance), not foreign ones. region-packs.ts is skipped because its
// hidden "global" pack is for a future international roll-out.
const FOREIGN = /\b(IGCSE|GCSE|SAT|Cambridge|Edexcel|Common Core|0580|0606)\b/;
const SKIP = new Set(["region-packs.ts"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".test.ts") && !SKIP.has(name)) out.push(full);
  }
  return out;
}

describe("Nigerian exam labels", () => {
  it("no lesson, tag or badge mentions a foreign exam", () => {
    const hits: string[] = [];
    for (const file of walk(join(process.cwd(), "src"))) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (FOREIGN.test(line)) hits.push(`${file}:${i + 1}: ${line.trim()}`);
        });
    }
    expect(hits).toEqual([]);
  });
});
