// src/lib/class-practice/resolve-topic.ts
// Single source of truth for resolving any recorded topicId (class syllabus chapter,
// exam bank track, or everyday story world topic) into a human-readable label and deep link.

import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import type { Language } from "@/lib/language-prefs";
import type { ClassBand, WorldId } from "@/lib/progress-storage";
import { SYLLABI } from "./syllabus";
import { CLASS_LEVEL_META, type ClassLevel, type ClassTrack } from "./types";

const CLS_TOPIC_RE = /^cls-(p[1-6]|jss[1-3]|ss[1-3])-(core|fm)-c(\d+)$/;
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
  const syllabus = SYLLABI.find((s) => s.level === level && s.track === track);
  const chapter = syllabus?.chapters.find((c) => c.n === chapterNum);
  if (!chapter) return null;
  const meta = CLASS_LEVEL_META[level];
  return {
    level,
    track,
    chapterNum,
    chapterTitle: chapter.title,
    levelShort: meta?.short ?? level.toUpperCase(),
    levelLabel: meta?.label ?? level.toUpperCase(),
  };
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
    return {
      label: `${parsedCls.chapterTitle} (${parsedCls.levelShort}${suffix})`,
      worldTitle: `${parsedCls.levelLabel}${fullSuffix}`,
      href: `/past-questions?mode=class&level=${parsedCls.level}&track=${parsedCls.track}&topic=${encodeURIComponent(parsedCls.chapterTitle)}`,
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
