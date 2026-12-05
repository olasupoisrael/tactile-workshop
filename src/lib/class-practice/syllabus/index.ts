// src/lib/class-practice/syllabus/index.ts
// Builds class practice from the section-by-section syllabi: a few fresh
// questions per section for each seed, so learners never run out.
import { createRng } from "@/lib/curriculum/types";
import { hashString } from "@/lib/past-questions/shuffle";
import type { BoardWorking } from "@/lib/past-questions/types";
import type { ClassQuestion } from "../types";
import { tidyMinus } from "./helpers";
import { FM1_SYLLABUS } from "./fm1";
import { FM2_SYLLABUS } from "./fm2";
import { FM3_SYLLABUS } from "./fm3";
import { JSS1_SYLLABUS } from "./jss1";
import { JSS2_SYLLABUS } from "./jss2";
import { JSS3_SYLLABUS } from "./jss3";
import { P1_SYLLABUS } from "./p1";
import { P2_SYLLABUS } from "./p2";
import { P3_SYLLABUS } from "./p3";
import { P4_SYLLABUS } from "./p4";
import { P5_SYLLABUS } from "./p5";
import { P6_SYLLABUS } from "./p6";
import { SS1_SYLLABUS } from "./ss1";
import { SS2_SYLLABUS } from "./ss2";
import { SS3_SYLLABUS } from "./ss3";
import type { Syllabus } from "./types";

export type { MadeQuestion, Maker, Syllabus, SyllabusChapter, SyllabusSection } from "./types";

export const SYLLABI: readonly Syllabus[] = [
  P1_SYLLABUS,
  P2_SYLLABUS,
  P3_SYLLABUS,
  P4_SYLLABUS,
  P5_SYLLABUS,
  P6_SYLLABUS,
  JSS1_SYLLABUS,
  JSS2_SYLLABUS,
  JSS3_SYLLABUS,
  SS1_SYLLABUS,
  SS2_SYLLABUS,
  SS3_SYLLABUS,
  FM1_SYLLABUS,
  FM2_SYLLABUS,
  FM3_SYLLABUS,
];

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
        const maker = sec.makers[k % sec.makers.length];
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
          });
          break;
        }
      }
    });
  }
  return out;
}

function tidyBoard(b: BoardWorking): BoardWorking {
  if (b.kind === "lines") {
    const t = (x?: string) => (x === undefined ? undefined : tidyMinus(x));
    return { ...b, rows: b.rows.map((r) => ({ ...r, tag: t(r.tag), l: t(r.l), r: tidyMinus(r.r), note: t(r.note) })) };
  }
  if (b.kind !== "table") return b;
  return { ...b, rows: b.rows.map((r) => ({ ...r, c: r.c.map(tidyMinus) })) };
}
