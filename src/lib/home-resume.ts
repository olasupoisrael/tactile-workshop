// src/lib/home-resume.ts
// Where Home's Continue button goes. If the learner last practised a class
// chapter (or an exam paper) in the Question Bank, Continue goes straight back
// there, or to the next chapter once that one is mastered. After world
// practice, or once the learner has changed class, Home keeps the stepping-stone
// path's own "Up next" world.

import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "@/lib/class-practice/chapter-index";
import { parseClassTopicId, buildClassTopicId, resolveTopicLink } from "@/lib/class-practice/resolve-topic";
import { CLASS_LEVEL_META, type ClassLevel, type ClassTrack } from "@/lib/class-practice/types";
import { getMasteryBadge, masteryKey, type ProgressState, type WorldId } from "@/lib/progress-storage";

export type ResumeTarget = {
  kind: "chapter" | "next-chapter" | "class-mix" | "exam";
  /** Big title, e.g. "Sequences and series". */
  title: string;
  /** Small line above it, e.g. "SS1 · Chapter 3". */
  kicker: string;
  href: string;
  /** The world whose host fronts the card. */
  worldId: WorldId;
  masteryPct: number;
};

const CLASS_MIX_RE = /^cls-(p[1-6]|jss[1-3]|ss[1-3])-(core|fm)-mix$/;
const EXAM_RE = /^exam-(waec|neco|jamb|bece|common-entrance)(?:-(core|further))?$/;

export function classChapterHref(level: ClassLevel, track: ClassTrack, n: number): string | null {
  const key = `${level}:${track}`;
  const title = SYLLABUS_CHAPTER_INDEX[key]?.[n];
  if (!title) return null;
  const term = SYLLABUS_CHAPTER_TERMS[key]?.[n];
  const sp = new URLSearchParams({ mode: "class", level, track });
  if (term) sp.set("term", String(term));
  sp.set("topic", title);
  return `/past-questions?${sp.toString()}`;
}

function levelLabel(level: ClassLevel, track: ClassTrack): string {
  return `${CLASS_LEVEL_META[level].short}${track === "further" ? " Further Maths" : ""}`;
}

export function getResumeTarget(progress: ProgressState): ResumeTarget | null {
  const last = progress.lastTopic;
  if (!last || last.band !== progress.classBand) return null;

  const chapter = parseClassTopicId(last.topicId);
  if (chapter) {
    const { level, track, chapterNum } = chapter;
    const entry = progress.topicMastery[masteryKey(last.band, last.topicId)];
    const masteryPct = entry?.masteryPct ?? 0;
    if (getMasteryBadge(entry) === "master") {
      const nextN = chapterNum + 1;
      const nextTitle = SYLLABUS_CHAPTER_INDEX[`${level}:${track}`]?.[nextN];
      const nextHref = classChapterHref(level, track, nextN);
      if (nextTitle && nextHref) {
        const nextEntry = progress.topicMastery[masteryKey(last.band, buildClassTopicId(level, track, nextN))];
        return {
          kind: "next-chapter",
          title: nextTitle,
          kicker: `${levelLabel(level, track)} · Next: chapter ${nextN}`,
          href: nextHref,
          worldId: last.worldId,
          masteryPct: nextEntry?.masteryPct ?? 0,
        };
      }
    }
    const href = classChapterHref(level, track, chapterNum);
    if (!href) return null;
    return {
      kind: "chapter",
      title: chapter.chapterTitle,
      kicker: `${levelLabel(level, track)} · Chapter ${chapterNum}`,
      href,
      worldId: last.worldId,
      masteryPct,
    };
  }

  const mix = CLASS_MIX_RE.exec(last.topicId);
  if (mix) {
    const level = mix[1] as ClassLevel;
    const track: ClassTrack = mix[2] === "fm" ? "further" : "core";
    return {
      kind: "class-mix",
      title: `${CLASS_LEVEL_META[level].label}${track === "further" ? " Further Maths" : " Maths"}`,
      kicker: `${levelLabel(level, track)} · Mixed chapters`,
      href: `/past-questions?mode=class&level=${level}&track=${track}`,
      worldId: last.worldId,
      masteryPct: 0,
    };
  }

  if (EXAM_RE.test(last.topicId)) {
    const link = resolveTopicLink(last.topicId, last.worldId, last.band);
    return {
      kind: "exam",
      title: link.label,
      kicker: "Question Bank · Exam style",
      href: link.href,
      worldId: last.worldId,
      masteryPct: progress.topicMastery[masteryKey(last.band, last.topicId)]?.masteryPct ?? 0,
    };
  }

  return null;
}
