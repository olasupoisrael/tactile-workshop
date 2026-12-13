// src/lib/class-practice/class-round.ts
// A fixed set of class-practice questions for one class chapter
// (`cls-<level>-<core|fm>-c<n>`) or a whole term (`clsterm-<level>-<core|fm>-t<n>`).
// The same seed always gives the same questions, so everyone who opens a
// Study Group round or a homework link gets the same set.
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "./chapter-index";
import { classQuestionsFrom } from "./query";
import {
  buildClassTopicId,
  findClassChapterNumber,
  parseClassTermTopicId,
  parseClassTopicId,
  termName,
} from "./resolve-topic";
import { getLoadedSyllabus, loadSyllabus } from "./syllabus/load";
import type { ClassLevel, ClassQuestion, ClassTrack, Term } from "./types";
import { CLASS_LEVEL_META } from "./types";
import type { GeneratedProblem } from "@/lib/curriculum";
import { classQuestionToProblem } from "@/lib/past-questions/to-problem";
import type { ClassBand, WorldId } from "@/lib/progress-storage";
import { adaptProblemToRegion, type RegionPackId } from "@/lib/region-packs";

export type ClassRoundRequest = {
  topicId: string;
  seed: number;
  count: number;
  worldId: WorldId;
  band: ClassBand;
  regionId?: RegionPackId;
  /** Prefix for each question's instanceId, e.g. "pod" or "hw". */
  idPrefix: string;
};

/** True when the id names a class chapter or a whole class term. */
export function isClassRoundTopicId(topicId: string | undefined | null): boolean {
  if (!topicId) return false;
  return parseClassTermTopicId(topicId) !== null || parseClassTopicId(topicId) !== null;
}

/** The class syllabus a class round needs, or null for any other topic id. */
export function classRoundSyllabus(
  topicId: string | undefined | null,
): { level: ClassLevel; track: ClassTrack } | null {
  if (!topicId) return null;
  const parsed = parseClassTermTopicId(topicId) ?? parseClassTopicId(topicId);
  return parsed ? { level: parsed.level, track: parsed.track } : null;
}

/** Downloads the class syllabus a class round needs (does nothing otherwise). */
export async function loadClassRoundSyllabus(topicId: string | undefined | null): Promise<void> {
  const need = classRoundSyllabus(topicId);
  if (need) await loadSyllabus(need.level, need.track);
}

function classQuestions(filter: {
  level: ClassLevel;
  track: ClassTrack;
  term?: Term;
  topic?: string;
  seed?: number;
}): ClassQuestion[] {
  return classQuestionsFrom(getLoadedSyllabus(filter.level, filter.track), filter);
}

/**
 * Makes the questions for a class round. Returns [] when the id isn't a class
 * round or its syllabus hasn't been loaded (call loadClassRoundSyllabus first).
 */
export function generateClassRound(req: ClassRoundRequest): GeneratedProblem[] {
  const regionId = req.regionId ?? "ng";
  const parsedTerm = parseClassTermTopicId(req.topicId);
  if (parsedTerm) {
    return generateTermRound(req, parsedTerm, regionId);
  }
  const parsedCls = parseClassTopicId(req.topicId);
  if (!parsedCls) return [];
  const picked: GeneratedProblem[] = [];
  const seenPrompt = new Set<string>();
  let offset = 0;
  while (picked.length < req.count && offset < 20) {
    const pool = classQuestions({
      level: parsedCls.level,
      track: parsedCls.track,
      topic: parsedCls.chapterTitle,
      seed: req.seed + offset,
    });
    if (pool.length === 0) break;
    for (let i = 0; i < pool.length && picked.length < req.count; i++) {
      const cq = pool[(i + req.seed + offset) % pool.length]!;
      const promptKey = `${cq.prompt}::${offset}`;
      if (offset === 0 && seenPrompt.has(cq.prompt) && pool.length >= req.count) continue;
      seenPrompt.add(promptKey);
      const problem = classQuestionToProblem(cq);
      picked.push(
        adaptProblemToRegion(
          {
            ...problem,
            instanceId: `${req.idPrefix}-cls-${req.seed}-${picked.length}-${cq.id}`,
            worldId: req.worldId,
            band: req.band,
            topicId: req.topicId,
          },
          regionId,
        ),
      );
    }
    offset += 1;
  }
  return picked.slice(0, req.count);
}

/**
 * A whole-term round: takes questions from every chapter of the term in turn,
 * so a 10-question round touches as many chapters as it can. Each question is
 * tagged with its own chapter so weak topics name the chapter.
 */
function generateTermRound(
  req: ClassRoundRequest,
  parsed: { level: ClassLevel; track: ClassTrack; term: Term },
  regionId: RegionPackId,
): GeneratedProblem[] {
  const pool = classQuestions({
    level: parsed.level,
    track: parsed.track,
    term: parsed.term,
    seed: req.seed,
  });
  if (pool.length === 0) return [];
  const byTopic = new Map<string, typeof pool>();
  for (const q of pool) {
    const list = byTopic.get(q.topic);
    if (list) list.push(q);
    else byTopic.set(q.topic, [q]);
  }
  const topics = [...byTopic.keys()];
  const start = req.seed % topics.length;
  const picked: GeneratedProblem[] = [];
  for (let round = 0; picked.length < req.count && round < 50; round++) {
    let addedThisRound = false;
    for (let t = 0; t < topics.length && picked.length < req.count; t++) {
      const topic = topics[(start + t) % topics.length]!;
      const list = byTopic.get(topic)!;
      if (round >= list.length) continue;
      const cq = list[(req.seed + round * 7 + t) % list.length]!;
      const chapterN = findClassChapterNumber(parsed.level, parsed.track, cq.topic);
      const topicId =
        chapterN !== undefined ? buildClassTopicId(parsed.level, parsed.track, chapterN) : req.topicId;
      const problem = classQuestionToProblem(cq);
      picked.push(
        adaptProblemToRegion(
          {
            ...problem,
            instanceId: `${req.idPrefix}-term-${req.seed}-${picked.length}-${cq.id}`,
            worldId: req.worldId,
            band: req.band,
            topicId,
          },
          regionId,
        ),
      );
      addedThisRound = true;
    }
    if (!addedThisRound) break;
  }
  return picked;
}

/** Chapters taught in one class and term, in book order (no syllabus download needed). */
export function getClassTermChapters(
  level: ClassLevel,
  track: ClassTrack,
  term: Term,
): { n: number; title: string; topicId: string }[] {
  const key = `${level}:${track}`;
  const titles = SYLLABUS_CHAPTER_INDEX[key] ?? {};
  const terms = SYLLABUS_CHAPTER_TERMS[key] ?? {};
  return Object.entries(titles)
    .map(([n, title]) => ({ n: Number(n), title }))
    .filter((c) => terms[c.n] === term)
    .map((c) => ({ ...c, topicId: buildClassTopicId(level, track, c.n) }))
    .sort((a, b) => a.n - b.n);
}

/** "SS2 Maths · First term · Logarithms" style label for a class round, or null. */
export function describeClassRound(topicId: string | undefined | null): string | null {
  if (!topicId) return null;
  const subject = (track: ClassTrack) => (track === "further" ? " Further Maths" : " Maths");
  const parsedTerm = parseClassTermTopicId(topicId);
  if (parsedTerm) {
    return `${CLASS_LEVEL_META[parsedTerm.level].short}${subject(parsedTerm.track)} · ${termName(parsedTerm.term)} · All topics`;
  }
  const parsedCls = parseClassTopicId(topicId);
  if (parsedCls) {
    const term = SYLLABUS_CHAPTER_TERMS[`${parsedCls.level}:${parsedCls.track}`]?.[parsedCls.chapterNum];
    const termPart = term ? ` · ${termName(term)}` : "";
    return `${CLASS_LEVEL_META[parsedCls.level].short}${subject(parsedCls.track)}${termPart} · ${parsedCls.chapterTitle}`;
  }
  return null;
}
