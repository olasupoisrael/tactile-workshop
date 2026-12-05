// src/lib/homework-helper.ts
// "Type your homework question": matches free text to the closest SabiMaths
// topics and returns a worked example plus a focused-practice link. It never
// solves the pupil's own question, so it teaches the method without handing
// over the answer. Runs fully offline (no AI call, no data).
import { CURRICULUM_WORLDS } from "@/lib/curriculum/world-meta";
import { getTopicPrimer } from "@/lib/curriculum/concept-primers";
import { generateVariantForProblem } from "@/lib/curriculum";
import type { ClassBand, WorldId } from "./progress-storage";
import { CLASS_BANDS } from "./progress-storage";

export type HelperMatch = {
  worldId: WorldId;
  worldTitle: string;
  band: ClassBand;
  topicId: string;
  topicLabel: string;
  score: number;
  bigIdea?: string;
  example: { prompt: string; steps: readonly string[] } | null;
  practiceHref: string;
};

/** Symbols and phrases that signal a topic even when the words differ. */
const SIGNALS: ReadonlyArray<[RegExp, string]> = [
  [/x²|x\^2|quadratic|factori[sz]e|roots?\b/i, "quadratic roots factorise expand"],
  [/\blog|logarithm/i, "logarithm log indices"],
  [/\bsin|\bcos|\btan|trig|angle of elevation|depression/i, "trigonometry sine cosine angle"],
  [/√|surd|square root/i, "surd root"],
  [/mean|average/i, "mean average"],
  [/median|mode/i, "median mode"],
  [/probab|dice|die\b|coin|chance/i, "probability"],
  [/ratio|share .* in the ratio|proportion/i, "ratio share proportion"],
  [/km\/h|speed|distance|journey|travel/i, "speed distance time"],
  [/area|perimeter|rectangle|square\b|triangle|circle|radius|diameter/i, "area perimeter shape circle"],
  [/volume|cuboid|cylinder|cone|sphere/i, "volume solid"],
  [/angle|parallel|polygon|interior|exterior/i, "angle polygon"],
  [/fraction|\d+\s*\/\s*\d+|numerator|denominator/i, "fraction"],
  [/interest|principal|per annum/i, "interest simple compound"],
  [/profit|loss|cost price|selling price|discount|vat/i, "profit loss percentage"],
  [/percent|%/i, "percentage percent"],
  [/base (two|2|ten|10)|binary|₂/i, "binary base"],
  [/matri|determinant/i, "matrix determinant"],
  [/differentiat|dy\/dx|gradient of the curve|turning point/i, "differentiation calculus"],
  [/integra|∫|area under/i, "integration calculus"],
  [/∩|∪|\bset\b|venn/i, "venn set"],
  [/a\.?p\.?\b|arithmetic progression|g\.?p\.?\b|geometric progression|nth term|sequence|series/i, "sequence term progression series"],
  [/simultaneous/i, "simultaneous equations"],
  [/inequalit|<|>/i, "inequality"],
  [/bearing|north|east|south|west/i, "bearing"],
  [/vector/i, "vector"],
  [/naira|₦|change|money|price/i, "money naira change"],
  [/time|clock|o'clock|a\.m|p\.m|minutes|hours/i, "time clock"],
  [/standard deviation|variance/i, "variance standard deviation"],
  [/symmetr|reflect|rotat|translat|enlarge/i, "symmetry transformation"],
  [/place value|tens|hundreds|thousands/i, "place value"],
  [/solve|equation|find x|=\s*\d/i, "equation solve"],
];

const STOP = new Set(
  "the a an of to in is are and or for on at by with what find how many much if then this that it its be from as".split(" "),
);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => t.replace(/(ies|es|s)$/, ""));
}

type IndexedTopic = {
  worldId: WorldId;
  worldTitle: string;
  route: string;
  band: ClassBand;
  topicId: string;
  topicLabel: string;
  words: Set<string>;
};

let INDEX: IndexedTopic[] | null = null;

function getIndex(): IndexedTopic[] {
  if (INDEX) return INDEX;
  const out: IndexedTopic[] = [];
  for (const w of CURRICULUM_WORLDS) {
    if (w.id === "exam-hall") continue;
    for (const band of CLASS_BANDS) {
      for (const t of w.bandTopics[band]) {
        const primer = getTopicPrimer(t.id);
        const text = [t.label.en, t.id.replace(/-/g, " "), primer?.title.en ?? "", primer?.bigIdea.en ?? ""].join(" ");
        out.push({
          worldId: w.id,
          worldTitle: w.title.en,
          route: w.route,
          band,
          topicId: t.id,
          topicLabel: t.label.en,
          words: new Set(tokens(text)),
        });
      }
    }
  }
  INDEX = out;
  return out;
}

export function expandQuery(text: string): string[] {
  const extra = SIGNALS.filter(([re]) => re.test(text)).map(([, words]) => words);
  return tokens([text, ...extra].join(" "));
}

export function findHomeworkMatches(text: string, band: ClassBand, limit = 3): HelperMatch[] {
  const query = expandQuery(text);
  if (query.length === 0) return [];
  const bandIdx = CLASS_BANDS.indexOf(band);
  const scored = getIndex()
    .map((t) => {
      let score = 0;
      for (const q of query) if (t.words.has(q)) score += 1;
      // Prefer the learner's own class, then neighbouring classes.
      const distance = Math.abs(CLASS_BANDS.indexOf(t.band) - bandIdx);
      score -= distance * 0.6;
      return { t, score };
    })
    .filter((x) => x.score > 0.3)
    .sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const results: HelperMatch[] = [];
  for (const { t, score } of scored) {
    if (seen.has(t.topicId)) continue;
    seen.add(t.topicId);
    const primer = getTopicPrimer(t.topicId);
    let example: HelperMatch["example"] = primer
      ? { prompt: primer.workedExample.prompt, steps: primer.workedExample.steps }
      : null;
    if (!example) {
      const sample = generateVariantForProblem(t.worldId, t.band, t.topicId, 2027);
      if (sample) example = { prompt: sample.prompt.en, steps: sample.workingSteps.en };
    }
    results.push({
      worldId: t.worldId,
      worldTitle: t.worldTitle,
      band: t.band,
      topicId: t.topicId,
      topicLabel: t.topicLabel,
      score,
      bigIdea: primer?.bigIdea.en,
      example,
      practiceHref: `${t.route}?topic=${t.topicId}`,
    });
    if (results.length >= limit) break;
  }
  return results;
}
