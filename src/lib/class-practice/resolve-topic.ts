// src/lib/class-practice/resolve-topic.ts
// Single source of truth for resolving any recorded topicId (class syllabus chapter,
// exam bank track, or everyday story world topic) into a human-readable label and deep link.

import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import type { Language } from "@/lib/language-prefs";
import type { ClassBand, WorldId } from "@/lib/progress-storage";
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "./chapter-index";
import { CLASS_LEVEL_META, type ClassLevel, type ClassTrack, type Term } from "./types";

const CLS_TOPIC_RE = /^cls-(p[1-6]|jss[1-3]|ss[1-3])-(core|fm)-c(\d+)$/;
const CLS_TERM_RE = /^clsterm-(p[1-6]|jss[1-3]|ss[1-3])-(core|fm)-t([1-3])$/;
const EXAM_TOPIC_RE = /^exam-(waec|neco|jamb|bece|common-entrance)(?:-(core|further))?$/;
const BANK_TOPIC_RE = /^bank-(waec|neco|jamb|bece|common-entrance)(?:-(further))?$/;
const CLASS_MIX_RE = /^class-(p[1-6]|jss[1-3]|ss[1-3])(?:-(further))?$/;

const BOARD_TITLES: Record<string, string> = {
  waec: "WAEC WASSCE",
  neco: "NECO SSCE",
  jamb: "JAMB UTME",
  bece: "BECE (JSS 3)",
  "common-entrance": "Common Entrance",
};

export type ParsedClassTopic = {
  level: ClassLevel;
  track: ClassTrack;
  chapterNum: number;
  chapterTitle: string;
  levelShort: string;
  levelLabel: string;
};

export function parseClassTopicId(topicId: string): ParsedClassTopic | null {
  const match = CLS_TOPIC_RE.exec(topicId.trim());
  if (!match) return null;
  const level = match[1] as ClassLevel;
  const track: ClassTrack = match[2] === "fm" ? "further" : "core";
  const chapterNum = Number(match[3]);
  const chapterTitle = SYLLABUS_CHAPTER_INDEX[`${level}:${track}`]?.[chapterNum];
  if (!chapterTitle) return null;
  const meta = CLASS_LEVEL_META[level];
  return {
    level,
    track,
    chapterNum,
    chapterTitle,
    levelShort: meta?.short ?? level.toUpperCase(),
    levelLabel: meta?.label ?? level.toUpperCase(),
  };
}

export type ParsedClassTerm = {
  level: ClassLevel;
  track: ClassTrack;
  term: Term;
  levelShort: string;
  levelLabel: string;
};

/** A whole term of one class, mixing every chapter taught that term: `clsterm-ss1-core-t2`. */
export function parseClassTermTopicId(topicId: string): ParsedClassTerm | null {
  const match = CLS_TERM_RE.exec((topicId ?? "").trim());
  if (!match) return null;
  const level = match[1] as ClassLevel;
  const meta = CLASS_LEVEL_META[level];
  return {
    level,
    track: match[2] === "fm" ? "further" : "core",
    term: Number(match[3]) as Term,
    levelShort: meta?.short ?? level.toUpperCase(),
    levelLabel: meta?.label ?? level.toUpperCase(),
  };
}

export function buildClassTermTopicId(level: ClassLevel, track: ClassTrack, term: Term): string {
  return `clsterm-${level}-${track === "further" ? "fm" : "core"}-t${term}`;
}

const TERM_NAMES = ["First", "Second", "Third"] as const;

export function termName(term: Term): string {
  return `${TERM_NAMES[term - 1]} Term`;
}

/** Chapter number for a chapter title in one class syllabus, if it is in the index. */
export function findClassChapterNumber(
  level: ClassLevel,
  track: ClassTrack,
  chapterTitle: string,
): number | undefined {
  const index = SYLLABUS_CHAPTER_INDEX[`${level}:${track}`];
  if (!index) return undefined;
  for (const [n, title] of Object.entries(index)) {
    if (title === chapterTitle) return Number(n);
  }
  return undefined;
}

export function buildClassTopicId(
  level: ClassLevel,
  track: ClassTrack,
  chapterNum: number,
): string {
  return `cls-${level}-${track === "further" ? "fm" : "core"}-c${chapterNum}`;
}

export function resolveTopicLink(
  topicId: string,
  worldId: WorldId,
  band: ClassBand,
  lang: Language = "en",
): { label: string; worldTitle: string; href: string } {
  const parsedCls = parseClassTopicId(topicId);
  if (parsedCls) {
    const suffix = parsedCls.track === "further" ? " FM" : "";
    const fullSuffix = parsedCls.track === "further" ? " Further Maths" : "";
    // With the term in the link, Back from the chapter lands on that term's chapter list.
    const term = SYLLABUS_CHAPTER_TERMS[`${parsedCls.level}:${parsedCls.track}`]?.[parsedCls.chapterNum];
    return {
      label: `${parsedCls.chapterTitle} (${parsedCls.levelShort}${suffix})`,
      worldTitle: `${parsedCls.levelLabel}${fullSuffix}`,
      href: `/past-questions?mode=class&level=${parsedCls.level}&track=${parsedCls.track}${term ? `&term=${term}` : ""}&topic=${encodeURIComponent(parsedCls.chapterTitle)}`,
    };
  }

  const parsedTerm = parseClassTermTopicId(topicId);
  if (parsedTerm) {
    const fullSuffix = parsedTerm.track === "further" ? " Further Maths" : "";
    return {
      label: `${parsedTerm.levelShort}${parsedTerm.track === "further" ? " FM" : ""} ${termName(parsedTerm.term)}`,
      worldTitle: `${parsedTerm.levelLabel}${fullSuffix}`,
      href: `/past-questions?mode=class&level=${parsedTerm.level}&track=${parsedTerm.track}&term=${parsedTerm.term}`,
    };
  }

  const examMatch = EXAM_TOPIC_RE.exec(topicId.trim()) ?? BANK_TOPIC_RE.exec(topicId.trim());
  if (examMatch) {
    const board = examMatch[1];
    const trackParam = examMatch[2];
    const isFurther = trackParam === "further";
    const boardLabel = BOARD_TITLES[board] ?? board.toUpperCase();
    return {
      label: `${boardLabel}${isFurther ? " Further Maths" : ""}`,
      worldTitle: "Question Bank",
      href: `/past-questions?mode=exam&exam=${encodeURIComponent(board)}${trackParam ? `&track=${encodeURIComponent(trackParam)}` : ""}`,
    };
  }

  const classMixMatch = CLASS_MIX_RE.exec(topicId.trim());
  if (classMixMatch) {
    const level = classMixMatch[1] as ClassLevel;
    const isFurther = classMixMatch[2] === "further";
    const meta = CLASS_LEVEL_META[level];
    return {
      label: `${meta?.label ?? level.toUpperCase()}${isFurther ? " Further Maths" : " Maths"}`,
      worldTitle: "Class Practice",
      href: `/past-questions?mode=class&level=${level}${isFurther ? "&track=further" : ""}`,
    };
  }

  const world = WORLD_META_MAP[worldId];
  const topic = world?.bandTopics[band]?.find((t) => t.id === topicId);
  return {
    label: topic ? topic.label[lang] : topicId,
    worldTitle: world?.title[lang] ?? worldId,
    href: `${world?.route ?? "/exam-hall"}?topic=${encodeURIComponent(topicId)}`,
  };
}
