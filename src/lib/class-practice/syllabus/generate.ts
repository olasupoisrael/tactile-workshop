// src/lib/class-practice/syllabus/generate.ts
// Builds class practice from one section-by-section syllabus: a few fresh
// questions per section for each seed, so learners never run out. Kept apart
// from the syllabi themselves so pages can load one class at a time.
import { createRng } from "@/lib/curriculum/types";
import { hashString } from "@/lib/past-questions/shuffle";
import type { BoardWorking } from "@/lib/past-questions/types";
import type { ClassQuestion } from "../types";
import { tidyMinus } from "./helpers";
import type { Syllabus } from "./types";

/** Questions made per section for one seed. */
export const PER_SECTION = 3;

export function generateSyllabus(s: Syllabus, seed: number, perSection = PER_SECTION): ClassQuestion[] {
  const out: ClassQuestion[] = [];
  const prefix = s.track === "further" ? `${s.level}-fm` : s.level;
  for (const ch of s.chapters) {
    ch.sections.forEach((sec, si) => {
      if (sec.makers.length === 0) return;
      const seen = new Set<string>();
      for (let k = 0; k < perSection; k++) {
        // Start at a different maker for each seed, so sections with more than
        // PER_SECTION kinds of question show all of them across sets.
        const maker = sec.makers[(k + seed * perSection) % sec.makers.length];
        for (let attempt = 0; attempt < 8; attempt++) {
          const rng = createRng(hashString(`${prefix}|${ch.n}|${si}|${seed}|${k}|${attempt}`));
          const made = maker(rng);
          if (seen.has(made.prompt) || new Set(made.options).size !== 4) continue;
          seen.add(made.prompt);
          out.push({
            id: `${prefix}-c${ch.n}-s${si + 1}-g${seed}-${k + 1}`,
            level: s.level,
            term: ch.term,
            track: s.track,
            topic: ch.title,
            section: sec.title,
            worldId: ch.world,
            prompt: tidyMinus(made.prompt),
            options: made.options.map(tidyMinus) as unknown as ClassQuestion["options"],
            answerIndex: 0,
            steps: made.steps.map(tidyMinus),
            ...(made.tip ? { tip: tidyMinus(made.tip) } : {}),
            ...(made.board ? { board: tidyBoard(made.board) } : {}),
            ...(made.figure ? { figure: made.figure } : {}),
          });
          break;
        }
      }
    });
  }
  return out;
}

function tidyBoard(b: BoardWorking): BoardWorking {
  if (b.kind !== "table") return b;
  return { ...b, rows: b.rows.map((r) => ({ ...r, c: r.c.map(tidyMinus) })) };
}
