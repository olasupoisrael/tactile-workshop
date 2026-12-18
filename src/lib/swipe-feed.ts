// src/lib/swipe-feed.ts
// The brain behind Swipe Maths: which chapter each question in a round of 10
// comes from. A round mixes the chapter the learner is on, a few reviews of
// chapters that are due (spaced practice), and one bonus "stretch" question
// from the next chapter. It eases off after misses and stretches after a run
// of right answers, so a child gets roughly 8 in 10 right.
// Everything here is pure, so it is easy to test.

import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "@/lib/class-practice/chapter-index";
import { buildClassTopicId, parseClassTopicId } from "@/lib/class-practice/resolve-topic";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassTrack, type Term } from "@/lib/class-practice/types";
import { getMasteryBadge, isTopicReviewDue, masteryKey, type ProgressState } from "@/lib/progress-storage";

export const ROUND_SIZE = 10;

export type SlotKind = "chapter" | "review" | "stretch" | "easier";
export type Chapter = { n: number; title: string };

export type FeedPlan = {
  level: ClassLevel;
  track: ClassTrack;
  current: Chapter;
  /** Chapters to revisit, most overdue first (may be empty). */
  reviews: Chapter[];
  /** The next chapter, for the bonus question (if there is one). */
  stretch: Chapter | null;
  /** An earlier, easier chapter to fall back on after misses. */
  easier: Chapter | null;
};

/** Where each question in a round normally comes from. */
export const BASE_SCHEDULE: readonly SlotKind[] = [
  "chapter",
  "chapter",
  "review",
  "chapter",
  "chapter",
  "review",
  "chapter",
  "stretch",
  "chapter",
  "review",
];

/** Nigerian school terms: Sep–Dec first, Jan–Apr second, May–Aug third. */
export function termForDate(d: Date): Term {
  const m = d.getMonth();
  if (m >= 8) return 1;
  if (m <= 3) return 2;
  return 3;
}

function chaptersOf(level: ClassLevel, track: ClassTrack): Chapter[] {
  const titles = SYLLABUS_CHAPTER_INDEX[`${level}:${track}`] ?? {};
  return Object.entries(titles)
    .map(([n, title]) => ({ n: Number(n), title }))
    .sort((a, b) => a.n - b.n);
}

function pctOf(progress: ProgressState, level: ClassLevel, track: ClassTrack, n: number): number {
  const band = CLASS_LEVEL_META[level].band;
  return progress.topicMastery[masteryKey(band, buildClassTopicId(level, track, n))]?.masteryPct ?? 0;
}

/** Picks the chapters for a learner's feed, or null if the class has no chapters. */
export function planFeed(p: {
  progress: ProgressState;
  level: ClassLevel;
  track: ClassTrack;
  today: string;
  now: Date;
}): FeedPlan | null {
  const { progress, level, track, today } = p;
  const all = chaptersOf(level, track);
  if (all.length === 0) return null;
  const band = CLASS_LEVEL_META[level].band;
  const byN = new Map(all.map((c) => [c.n, c]));
  const terms = SYLLABUS_CHAPTER_TERMS[`${level}:${track}`] ?? {};

  // 1. The chapter they're on: the last one practised in this class, or the
  //    next one once that's mastered; else the first unmastered chapter of
  //    this term.
  let current: Chapter | undefined;
  const last = progress.lastTopic ? parseClassTopicId(progress.lastTopic.topicId) : null;
  if (last && last.level === level && last.track === track) {
    const entry = progress.topicMastery[masteryKey(band, buildClassTopicId(level, track, last.chapterNum))];
    current = getMasteryBadge(entry) === "master" ? (byN.get(last.chapterNum + 1) ?? byN.get(last.chapterNum)) : byN.get(last.chapterNum);
  }
  if (!current) {
    const term = termForDate(p.now);
    const inTerm = all.filter((c) => terms[c.n] === term);
    current =
      inTerm.find((c) => pctOf(progress, level, track, c.n) < 75) ??
      all.find((c) => pctOf(progress, level, track, c.n) < 75) ??
      inTerm[0] ??
      all[0];
  }

  // 2. Reviews: chapters of this class due for spaced review, most overdue first.
  const prefix = `${band}:cls-${level}-${track === "further" ? "fm" : "core"}-c`;
  const due = Object.entries(progress.topicMastery)
    .filter(([key, e]) => key.startsWith(prefix) && isTopicReviewDue(e, today))
    .map(([, e]) => ({ e, ch: parseClassTopicId(e.topicId) }))
    .filter((x) => x.ch && x.ch.chapterNum !== current!.n && byN.has(x.ch.chapterNum))
    .sort((a, b) => (a.e.nextReviewDate ?? "").localeCompare(b.e.nextReviewDate ?? ""))
    .map((x) => byN.get(x.ch!.chapterNum)!);
  // Not enough due? Revisit the weakest chapters already tried before this one.
  const tried = all
    .filter((c) => c.n < current!.n && !due.some((d) => d.n === c.n))
    .map((c) => ({ c, entry: progress.topicMastery[masteryKey(band, buildClassTopicId(level, track, c.n))] }))
    .filter((x) => x.entry && x.entry.attempts > 0)
    .sort((a, b) => a.entry!.masteryPct - b.entry!.masteryPct)
    .map((x) => x.c);
  const reviews = [...due, ...tried].slice(0, 3);

  // 3. Stretch: the next chapter. Easier: the one before, else a review.
  const stretch = byN.get(current.n + 1) ?? null;
  const easier = byN.get(current.n - 1) ?? reviews[0] ?? null;

  return { level, track, current, reviews, stretch, easier };
}

/**
 * Where the next question comes from. history = right (true) / wrong (false)
 * for the answers so far this round, oldest first.
 */
export function nextSlotKind(p: {
  position: number;
  history: readonly boolean[];
  stretchUsed: boolean;
  plan: Pick<FeedPlan, "reviews" | "stretch" | "easier">;
}): SlotKind {
  const { position, history, stretchUsed, plan } = p;
  const base = BASE_SCHEDULE[position % BASE_SCHEDULE.length]!;
  const lastTwoWrong = history.length >= 2 && !history[history.length - 1] && !history[history.length - 2];
  const lastThreeRight = history.length >= 3 && history.slice(-3).every(Boolean);

  let kind: SlotKind = base;
  if (kind === "stretch" && stretchUsed) kind = "chapter";
  if (lastTwoWrong && (kind === "chapter" || kind === "stretch")) kind = "easier";
  else if (lastThreeRight && !stretchUsed && position >= 3 && kind === "chapter") kind = "stretch";

  if (kind === "stretch" && !plan.stretch) kind = "chapter";
  if (kind === "review" && plan.reviews.length === 0) kind = "chapter";
  if (kind === "easier" && !plan.easier) kind = "chapter";
  return kind;
}

/** The chapter a slot draws from. Reviews take turns through the review list. */
export function chapterForSlot(plan: FeedPlan, kind: SlotKind, reviewTurn: number): Chapter {
  if (kind === "review" && plan.reviews.length > 0) return plan.reviews[reviewTurn % plan.reviews.length]!;
  if (kind === "stretch" && plan.stretch) return plan.stretch;
  if (kind === "easier" && plan.easier) return plan.easier;
  return plan.current;
}

/** A cheer for a run of right answers, at 3, 5 and 10 in a row. */
export function comboCheer(combo: number): string | null {
  if (combo === 3) return "3 in a row!";
  if (combo === 5) return "5 in a row! You're on fire!";
  if (combo === 10) return "10 in a row! Perfect round!";
  return null;
}

/**
 * Show the round's one Quick trick card after this answer? Only after a
 * right answer from question 3 on, when the question has a trick, once a round.
 */
export function shouldShowTrick(p: { position: number; correct: boolean; hasTip: boolean; shownThisRound: boolean }): boolean {
  return p.correct && p.hasTip && !p.shownThisRound && p.position >= 2;
}

/**
 * Short "why" for the answer: the rule or formula used (when a step names
 * one, e.g. "Cosine rule: …"), then the last two worked steps.
 */
export function shortWhy(steps: readonly string[]): string[] {
  if (steps.length <= 2) return [...steps];
  const last = steps.slice(-2);
  const rule = steps.find((s) => /\b(rule|formula)\b/i.test(s) && /[:=]/.test(s));
  return rule && !last.includes(rule) ? [rule, ...last] : last;
}

// ---- Challenge a friend ----
// A challenge link carries the class, the sender's score and the exact
// questions (each as the number seed that made it plus its id), so the
// friend gets the very same questions. No names or personal data.

export const CHALLENGE_SIZE = 5;
const CHALLENGE_ID_RE = /^[a-z0-9-]{1,48}$/;

export type Challenge = {
  level: ClassLevel;
  track: ClassTrack;
  /** The sender's score on these questions. */
  score: number;
  items: { seed: number; id: string }[];
};

export function encodeChallenge(c: Challenge): string {
  const items = c.items.map((it) => `${it.seed}~${it.id}`).join(",");
  return `${c.level}.${c.track === "further" ? "fm" : "core"}.${c.score}.${items}`;
}

export function decodeChallenge(raw: string | null | undefined): Challenge | null {
  if (!raw || raw.length > 600) return null;
  const parts = raw.split(".");
  if (parts.length !== 4) return null;
  const [level, tk, scoreRaw, itemsRaw] = parts as [string, string, string, string];
  if (!(CLASS_LEVELS as readonly string[]).includes(level)) return null;
  if (tk !== "core" && tk !== "fm") return null;
  const items = itemsRaw.split(",").map((s) => {
    const [seedRaw, id] = s.split("~");
    const seed = Number(seedRaw);
    return Number.isInteger(seed) && seed >= 0 && seed < 1e9 && id && CHALLENGE_ID_RE.test(id) ? { seed, id } : null;
  });
  if (items.length === 0 || items.length > 10 || items.some((x) => x === null)) return null;
  const score = Number(scoreRaw);
  if (!Number.isInteger(score) || score < 0 || score > items.length) return null;
  return { level: level as ClassLevel, track: tk === "fm" ? "further" : "core", score, items: items as { seed: number; id: string }[] };
}

/** The questions to send: the first 5 of the round, in order. */
export function pickChallengeItems<T>(answered: readonly T[], size = CHALLENGE_SIZE): T[] {
  return answered.slice(0, size);
}

export function challengeResult(mine: number, theirs: number): "win" | "draw" | "lose" {
  return mine > theirs ? "win" : mine === theirs ? "draw" : "lose";
}
