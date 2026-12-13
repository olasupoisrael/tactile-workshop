import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { groupWording } from "@/lib/study-pods";
import { MASTERY_BADGE_LABELS } from "@/lib/progress-storage";

// Plain feature names (Dec 2026). The old slangy or doubled-up names must not
// come back on screen. Comments, the Pidgin branch (isPcm ? ...) and the
// "Study Pod not found." text the database sends are allowed.
const OLD_NAMES =
  /Study Pods?\b|Daily Sabi Challenge|Secondary Studio|Teacher Studio|Worksheet Studio|Exam & Revision Hall|WhatsApp Drills|Homework Drill Builder|Profile & Progress|Parent & Family Hub|Family Overview|Mastery by stop|Stepping Stone|Story world skills|Clinic Cap|Solar Tablet|"Danfo"|"Adire"|"Laterite"/;
const ALLOWED = ['"Study Pod not found."', "/\\bStudy Pods\\b/g", "/\\bStudy Pod\\b/g"];

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|tsx)$/.test(name) && !name.endsWith(".test.ts")) out.push(full);
  }
  return out;
}

describe("plain feature names", () => {
  it("never shows an old feature name", () => {
    const hits: string[] = [];
    for (const file of walk(join(process.cwd(), "src"))) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          const t = line.trim();
          if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*") || t.startsWith("{/*")) return;
          let rest = line;
          for (const a of ALLOWED) rest = rest.split(a).join("");
          if (rest.includes("isPcm ?") && !/: "[^"]*(Study Pod|Daily Sabi Challenge)/.test(rest)) return;
          if (OLD_NAMES.test(rest)) hits.push(`${file.replace(process.cwd(), "")}:${i + 1}: ${t}`);
        });
    }
    expect(hits).toEqual([]);
  });

  it("calls the mastery level Strong, then Mastered", () => {
    expect(MASTERY_BADGE_LABELS.sabi).toBe("Strong");
    expect(MASTERY_BADGE_LABELS.master).toBe("Mastered");
  });

  it("turns database Pod wording into group wording", () => {
    expect(groupWording("Pod code must look like POD-XXXXXX.")).toBe("Group code must look like POD-XXXXXX.");
    expect(groupWording("Enter a Pod name (2 to 40 characters).")).toBe("Enter a group name (2 to 40 characters).");
    expect(groupWording("This Pod has reached the 200-challenge limit.")).toBe("This group has reached the 200-challenge limit.");
    expect(groupWording("Too many Study Pods created recently. Please wait a few minutes.")).toBe(
      "Too many study groups created recently. Please wait a few minutes.",
    );
    expect(groupWording("Study Pod not found.")).toBe("Study Pod not found.");
    expect(groupWording(undefined)).toBeUndefined();
  });
});
