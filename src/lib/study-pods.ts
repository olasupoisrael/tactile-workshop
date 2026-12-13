// src/lib/study-pods.ts
// Study Pods (POD-XXXXXX): peer challenge groups with deterministic shared sets,
// server-enforced anti-peeking, "Who Cracked What" question breakdowns, and
// 1-tap pre-filled WhatsApp discussion prompts for paper-and-pen explanation.

import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "@/lib/class-practice/chapter-index";
import { classQuestionsFrom } from "@/lib/class-practice/query";
import { getLoadedSyllabus, loadSyllabus } from "@/lib/class-practice/syllabus/load";
import type { ClassLevel, ClassQuestion, ClassTrack, Term } from "@/lib/class-practice/types";
import {
  buildClassTopicId,
  findClassChapterNumber,
  parseClassTermTopicId,
  parseClassTopicId,
  termName,
} from "@/lib/class-practice/resolve-topic";
import { WORLD_META_MAP, type GeneratedProblem } from "@/lib/curriculum";
import {
  generateHomeworkQuestions,
  type HomeworkConfig,
  type HomeworkCount,
  type HomeworkTimerMinutes,
} from "@/lib/homework-drill";
import { classQuestionToProblem } from "@/lib/past-questions/to-problem";
import {
  CLASS_BAND_META,
  formatSecondaryFocusLabel,
  type ClassBand,
  type SecondaryFocus,
  type WorldId,
} from "@/lib/progress-storage";
import { adaptProblemToRegion, type RegionPackId } from "@/lib/region-packs";
import { callSupabaseRpc, randomChars } from "@/lib/supabase-cloud";
import {
  SAVED_PODS_KEY,
  forgetPodOwnerKey,
  getPodOwnerKey,
  getSavedStudyPods,
  isValidPodCode,
  normalizePodCode,
  rememberPodOwnerKey,
  removeSavedStudyPod,
  sanitizePodName,
  saveStudyPodLocally,
  useSavedStudyPods,
  type SavedStudyPod,
} from "./study-pods-storage";

export {
  SAVED_PODS_KEY,
  getPodOwnerKey,
  getSavedStudyPods,
  isValidPodCode,
  normalizePodCode,
  removeSavedStudyPod,
  sanitizePodName,
  saveStudyPodLocally,
  useSavedStudyPods,
  type SavedStudyPod,
};

const POD_ATTEMPT_PREFIX = "cast.pod-attempt.v1.";

export type StudyPodMeta = {
  pod_code: string;
  pod_name: string;
  class_band: ClassBand;
  created_by_alias: string;
  created_at: string;
  last_activity_at: string;
};

export type PodChallengeSummary = {
  id: string;
  pod_code: string;
  title: string;
  world_id: WorldId;
  class_band: ClassBand;
  topic_id: string;
  question_count: HomeworkCount;
  seed: number;
  timer_minutes: HomeworkTimerMinutes;
  created_by_alias: string;
  created_at: string;
  submission_count?: number;
  submitted_aliases?: string[];
};

export type PodSubmission = {
  id: string;
  member_alias: string;
  score: number;
  total: number;
  duration_sec: number;
  per_question_results: boolean[];
  weak_topics: string[];
  receipt_code: string;
  submitted_at: string;
};

export type PodStanding = {
  member_alias: string;
  challenges_played: number;
  total_score: number;
  total_questions: number;
  accuracy_pct: number;
};

export type PodDetailData = {
  pod: StudyPodMeta;
  challenges: PodChallengeSummary[];
  standings: PodStanding[];
};

export type PodChallengeResultsPayload =
  | {
      ok: true;
      unlocked: true;
      submission_count: number;
      submitted_aliases: string[];
      submissions: PodSubmission[];
    }
  | {
      ok: true;
      unlocked: false;
      submission_count: number;
      submitted_aliases: string[];
    };

export type LocalPodAttempt = {
  challengeId: string;
  podCode: string;
  memberAlias: string;
  unlockToken?: string;
  score: number;
  total: number;
  durationSec: number;
  perQuestionResults: boolean[];
  weakTopics: string[];
  receiptCode: string;
  submittedAt: string;
  syncPending: boolean;
};

export type QuestionBreakdownRow = {
  index: number;
  problem: GeneratedProblem;
  solvedBy: string[];
  missedBy: string[];
  viewerCorrect: boolean;
  solveRatePct: number;
  isHardest: boolean;
};

export type PodWeakTopicStat = {
  topicId: string;
  label: string;
  worldId: WorldId;
  band: ClassBand;
  missCount: number;
};

export function generatePodCode(): string {
  return `POD-${randomChars(6)}`;
}

export function generatePodOwnerKey(): string {
  return randomChars(32);
}

export function generatePodUnlockToken(): string {
  return randomChars(32);
}

export function sanitizePodAlias(raw: string): string {
  const cleaned = raw.replace(/[\r\n\t<>]+/g, " ").trim().slice(0, 24);
  return cleaned || "Learner";
}

export function encodePodTopicAndFocus(
  band: ClassBand,
  topicId: string,
  focus: SecondaryFocus,
): string {
  const clean = topicId.trim();
  if (clean) return clean;
  if (band === "sss" && (focus === "core" || focus === "further")) {
    return `focus:${focus}`;
  }
  return "";
}

export function getPodSpecificTopicId(topicId: string): string | undefined {
  const clean = (topicId ?? "").trim();
  if (!clean || clean === "focus:core" || clean === "focus:further") {
    return undefined;
  }
  return clean;
}

export function resolvePodChallengeFocus(
  challenge: Pick<PodChallengeSummary, "class_band" | "world_id" | "topic_id">,
): SecondaryFocus | null {
  if (challenge.class_band !== "sss") return null;
  const raw = (challenge.topic_id ?? "").trim();
  if (raw === "focus:core") return "core";
  if (raw === "focus:further") return "further";
  if (raw) {
    const parsedCls = parseClassTopicId(raw) ?? parseClassTermTopicId(raw);
    if (parsedCls) return parsedCls.track;
    const topicMeta = WORLD_META_MAP[challenge.world_id]?.bandTopics.sss.find(
      (t) => t.id === raw,
    );
    if (topicMeta) return topicMeta.track ?? "core";
  }
  return "all";
}

export function podChallengeToHomeworkConfig(ch: PodChallengeSummary): HomeworkConfig {
  const specificTopicId = getPodSpecificTopicId(ch.topic_id);
  const resolvedFocus = resolvePodChallengeFocus(ch) ?? "all";
  return {
    worldId: ch.world_id,
    band: ch.class_band,
    ...(specificTopicId ? { topicId: specificTopicId } : {}),
    count: ([5, 8, 10, 15].includes(ch.question_count) ? ch.question_count : 5) as HomeworkCount,
    seed: ch.seed,
    timerMinutes: ([0, 10, 15].includes(ch.timer_minutes) ? ch.timer_minutes : 0) as HomeworkTimerMinutes,
    title: ch.title,
    secondaryFocus: resolvedFocus,
  };
}

/**
 * Class practice questions for one class, from its syllabus if it has been
 * loaded (see loadPodChallengeSyllabus) plus the hand-written ones. Each class
 * is its own download, so the Pods page never bundles every class.
 */
function podClassQuestions(filter: {
  level: ClassLevel;
  track: ClassTrack;
  term?: Term;
  topic?: string;
  seed?: number;
}): ClassQuestion[] {
  return classQuestionsFrom(getLoadedSyllabus(filter.level, filter.track), filter);
}

/** The class syllabus a challenge's questions come from, or null for a World challenge. */
export function podChallengeSyllabus(
  challenge: Pick<PodChallengeSummary, "topic_id">,
): { level: ClassLevel; track: ClassTrack } | null {
  const raw = challenge.topic_id ?? "";
  const parsed = raw ? (parseClassTermTopicId(raw) ?? parseClassTopicId(raw)) : null;
  return parsed ? { level: parsed.level, track: parsed.track } : null;
}

/** Loads the class syllabus a challenge needs (if any) before its questions are made. */
/**
 * The database still says "Pod" in its messages; learners see "group".
 * "Study Pod not found." is kept as-is because StudyPodsView matches it.
 */
export function groupWording(message: string | undefined | null): string | undefined {
  if (!message) return undefined;
  if (message === "Study Pod not found.") return message;
  return message
    .replace(/\bStudy Pods\b/g, "study groups")
    .replace(/\bStudy Pod\b/g, "Study Group")
    .replace(/\bPod code\b/g, "Group code")
    .replace(/\bPod name\b/g, "group name")
    .replace(/\bPod\b(?!-)/g, "group");
}

export async function loadPodChallengeSyllabus(
  challenge: Pick<PodChallengeSummary, "topic_id">,
): Promise<void> {
  const need = podChallengeSyllabus(challenge);
  if (need) await loadSyllabus(need.level, need.track);
}

/**
 * Generates deterministic Pod challenge questions for either a World challenge
 * or a Class/Further-Maths chapter challenge (`cls-<level>-<core|fm>-c<n>`).
 */
export function generatePodQuestions(
  challenge: PodChallengeSummary,
  regionId: RegionPackId = "ng",
): GeneratedProblem[] {
  const count = ([5, 8, 10, 15].includes(challenge.question_count) ? challenge.question_count : 5) as number;
  const parsedTerm = challenge.topic_id ? parseClassTermTopicId(challenge.topic_id) : null;
  if (parsedTerm) {
    const termQs = generateClassTermQuestions(challenge, parsedTerm, count, regionId);
    if (termQs.length > 0) return termQs;
  }
  const parsedCls = challenge.topic_id ? parseClassTopicId(challenge.topic_id) : null;
  if (parsedCls) {
    const picked: GeneratedProblem[] = [];
    const seenPrompt = new Set<string>();
    let offset = 0;
    while (picked.length < count && offset < 20) {
      const pool = podClassQuestions({
        level: parsedCls.level,
        track: parsedCls.track,
        topic: parsedCls.chapterTitle,
        seed: challenge.seed + offset,
      });
      if (pool.length === 0) break;
      for (let i = 0; i < pool.length && picked.length < count; i++) {
        const cq = pool[(i + challenge.seed + offset) % pool.length]!;
        const promptKey = `${cq.prompt}::${offset}`;
        if (offset === 0 && seenPrompt.has(cq.prompt) && pool.length >= count) continue;
        seenPrompt.add(promptKey);
        const problem = classQuestionToProblem(cq);
        picked.push(
          adaptProblemToRegion(
            {
              ...problem,
              instanceId: `pod-cls-${challenge.seed}-${picked.length}-${cq.id}`,
              worldId: challenge.world_id,
              band: challenge.class_band,
              topicId: challenge.topic_id,
            },
            regionId,
          ),
        );
      }
      offset += 1;
    }
    if (picked.length > 0) return picked.slice(0, count);
  }
  return generateHomeworkQuestions(podChallengeToHomeworkConfig(challenge), regionId);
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

/** Which term a chapter is taught in, for one class (no syllabus download needed). */
export function findClassChapterTerm(
  level: ClassLevel,
  track: ClassTrack,
  chapterTitle: string,
): Term | undefined {
  const n = findClassChapterNumber(level, track, chapterTitle);
  return n === undefined ? undefined : SYLLABUS_CHAPTER_TERMS[`${level}:${track}`]?.[n];
}

/**
 * A whole-term round: takes questions from every chapter of the term in turn,
 * so a 10-question round touches as many chapters as it can. Each question is
 * tagged with its own chapter so weak topics and rematches name the chapter.
 */
function generateClassTermQuestions(
  challenge: PodChallengeSummary,
  parsed: { level: ClassLevel; track: ClassTrack; term: Term },
  count: number,
  regionId: RegionPackId,
): GeneratedProblem[] {
  const pool = podClassQuestions({
    level: parsed.level,
    track: parsed.track,
    term: parsed.term,
    seed: challenge.seed,
  });
  if (pool.length === 0) return [];
  const byTopic = new Map<string, typeof pool>();
  for (const q of pool) {
    const list = byTopic.get(q.topic);
    if (list) list.push(q);
    else byTopic.set(q.topic, [q]);
  }
  const topics = [...byTopic.keys()];
  const start = challenge.seed % topics.length;
  const picked: GeneratedProblem[] = [];
  for (let round = 0; picked.length < count && round < 50; round++) {
    let addedThisRound = false;
    for (let t = 0; t < topics.length && picked.length < count; t++) {
      const topic = topics[(start + t) % topics.length]!;
      const list = byTopic.get(topic)!;
      if (round >= list.length) continue;
      const cq = list[(challenge.seed + round * 7 + t) % list.length]!;
      const chapterN = findClassChapterNumber(parsed.level, parsed.track, cq.topic);
      const topicId =
        chapterN !== undefined ? buildClassTopicId(parsed.level, parsed.track, chapterN) : challenge.topic_id;
      const problem = classQuestionToProblem(cq);
      picked.push(
        adaptProblemToRegion(
          {
            ...problem,
            instanceId: `pod-term-${challenge.seed}-${picked.length}-${cq.id}`,
            worldId: challenge.world_id,
            band: challenge.class_band,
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

/** One-line "what is this round on" label shared by the feed, runner and WhatsApp text. */
export function describePodScope(
  challenge: Pick<PodChallengeSummary, "class_band" | "world_id" | "topic_id">,
): string {
  const trackSuffix = (level: string, track: ClassTrack) =>
    track === "further" ? " Further Maths" : level.startsWith("ss") ? " Core Maths" : "";
  const parsedTerm = challenge.topic_id ? parseClassTermTopicId(challenge.topic_id) : null;
  if (parsedTerm) {
    return `${parsedTerm.levelShort}${trackSuffix(parsedTerm.level, parsedTerm.track)} · ${termName(parsedTerm.term)} · All topics`;
  }
  const parsedCls = challenge.topic_id ? parseClassTopicId(challenge.topic_id) : null;
  if (parsedCls) {
    return `${parsedCls.levelShort}${trackSuffix(parsedCls.level, parsedCls.track)} · ${parsedCls.chapterTitle}`;
  }
  const worldTitle = WORLD_META_MAP[challenge.world_id]?.title.en ?? challenge.world_id;
  const focus = resolvePodChallengeFocus(challenge);
  return focus
    ? `${CLASS_BAND_META[challenge.class_band].short} · ${formatSecondaryFocusLabel(focus)} · ${worldTitle}`
    : `${CLASS_BAND_META[challenge.class_band].short} · ${worldTitle}`;
}

// ---------------------------------------------------------------------------
// Per-challenge local attempt lock (anti-peeking + offline sync queue)
// ---------------------------------------------------------------------------
function attemptStorageKey(challengeId: string, memberAlias: string): string {
  const key = sanitizePodAlias(memberAlias).toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  return `${POD_ATTEMPT_PREFIX}${challengeId}.${key}`;
}

export function loadLocalPodAttempt(
  challengeId: string,
  memberAlias: string,
): LocalPodAttempt | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(attemptStorageKey(challengeId, memberAlias));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalPodAttempt;
    if (
      !parsed ||
      parsed.challengeId !== challengeId ||
      !Array.isArray(parsed.perQuestionResults)
    ) {
      return null;
    }
    return {
      ...parsed,
      ...(typeof parsed.unlockToken === "string" ? { unlockToken: parsed.unlockToken } : {}),
    };
  } catch {
    return null;
  }
}

export function saveLocalPodAttempt(attempt: LocalPodAttempt): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      attemptStorageKey(attempt.challengeId, attempt.memberAlias),
      JSON.stringify(attempt),
    );
  } catch {
    // Ignore storage errors.
  }
}

// ---------------------------------------------------------------------------
// Supabase RPC wrappers
// ---------------------------------------------------------------------------
export async function createStudyPod(params: {
  podCode?: string;
  podName: string;
  classBand: ClassBand;
  creatorAlias: string;
}): Promise<{ ok: true; pod: StudyPodMeta } | { ok: false; error: string }> {
  const podCode = normalizePodCode(params.podCode || generatePodCode());
  const podName = sanitizePodName(params.podName);
  const creatorAlias = sanitizePodAlias(params.creatorAlias);
  if (!isValidPodCode(podCode)) {
    return { ok: false, error: "Group code must look like POD-XXXXXX." };
  }
  if (podName.length < 2) {
    return { ok: false, error: "Give your Study Group a name (at least 2 letters)." };
  }

  const ownerKey = generatePodOwnerKey();
  const basePayload = {
    p_pod_code: podCode,
    p_pod_name: podName,
    p_class_band: params.classBand,
    p_creator_alias: creatorAlias,
  };
  let res = await callSupabaseRpc<{ ok: boolean; pod?: StudyPodMeta; error?: string }>(
    "create_study_pod",
    { ...basePayload, p_owner_key: ownerKey },
  );
  let ownerKeySaved = true;
  // Until the delete SQL is run on the live project, create_study_pod has no
  // p_owner_key argument (HTTP 404). Fall back so creating a Pod never breaks.
  if (!res.ok && res.error.includes("HTTP 404")) {
    ownerKeySaved = false;
    res = await callSupabaseRpc<{ ok: boolean; pod?: StudyPodMeta; error?: string }>(
      "create_study_pod",
      basePayload,
    );
  }
  if (!res.ok) return res;
  if (!res.data.ok || !res.data.pod) {
    return { ok: false, error: groupWording(res.data.error) ?? "Unable to create Study Group." };
  }
  saveStudyPodLocally({
    podCode: res.data.pod.pod_code,
    podName: res.data.pod.pod_name,
    classBand: res.data.pod.class_band,
  });
  if (ownerKeySaved) rememberPodOwnerKey(res.data.pod.pod_code, ownerKey);
  return { ok: true, pod: res.data.pod };
}

/**
 * Deletes a Pod for everyone, with all its challenges and scores. Only the
 * phone that created the Pod holds its owner key, so only it can delete.
 */
export async function deleteStudyPod(
  podCode: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const code = normalizePodCode(podCode);
  const ownerKey = getPodOwnerKey(code);
  if (!ownerKey) {
    return { ok: false, error: "Only the phone that made this group can delete it." };
  }
  const res = await callSupabaseRpc<{ ok: boolean; error?: string }>("delete_study_pod", {
    p_pod_code: code,
    p_owner_key: ownerKey,
  });
  if (!res.ok) return res;
  if (!res.data.ok) {
    return { ok: false, error: groupWording(res.data.error) ?? "Unable to delete this group." };
  }
  forgetDeletedPod(code);
  return { ok: true };
}

/** Clears a Pod that no longer exists from this phone. */
export function forgetDeletedPod(podCode: string): void {
  const code = normalizePodCode(podCode);
  removeSavedStudyPod(code);
  forgetPodOwnerKey(code);
  if (typeof window === "undefined") return;
  try {
    const stale: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(POD_ATTEMPT_PREFIX)) continue;
      try {
        const parsed = JSON.parse(window.localStorage.getItem(key) ?? "null") as { podCode?: string } | null;
        if (parsed && normalizePodCode(parsed.podCode ?? "") === code) stale.push(key);
      } catch {
        // Leave unreadable entries alone.
      }
    }
    for (const key of stale) window.localStorage.removeItem(key);
  } catch {
    // Ignore storage failures.
  }
}

export async function createPodChallenge(params: {
  podCode: string;
  title: string;
  worldId: WorldId;
  classBand: ClassBand;
  topicId?: string;
  questionCount: HomeworkCount;
  seed: number;
  timerMinutes: HomeworkTimerMinutes;
  creatorAlias: string;
}): Promise<{ ok: true; challenge: PodChallengeSummary } | { ok: false; error: string }> {
  const podCode = normalizePodCode(params.podCode);
  if (!isValidPodCode(podCode)) {
    return { ok: false, error: "Group code must look like POD-XXXXXX." };
  }
  const res = await callSupabaseRpc<{
    ok: boolean;
    challenge?: PodChallengeSummary;
    error?: string;
  }>("create_pod_challenge", {
    p_pod_code: podCode,
    p_title: params.title.trim().slice(0, 60) || "Group Maths Challenge",
    p_world_id: params.worldId,
    p_class_band: params.classBand,
    p_topic_id: (params.topicId ?? "").trim().slice(0, 60),
    p_question_count: params.questionCount,
    p_seed: Math.max(1, Math.min(999_999, Math.trunc(params.seed) || 1001)),
    p_timer_minutes: params.timerMinutes,
    p_creator_alias: sanitizePodAlias(params.creatorAlias),
  });
  if (!res.ok) return res;
  if (!res.data.ok || !res.data.challenge) {
    return { ok: false, error: groupWording(res.data.error) ?? "Unable to create challenge." };
  }
  return { ok: true, challenge: res.data.challenge };
}

export async function fetchPodDetail(
  podCode: string,
): Promise<{ ok: true; detail: PodDetailData } | { ok: false; error: string }> {
  const code = normalizePodCode(podCode);
  if (!isValidPodCode(code)) {
    return { ok: false, error: "Group code must look like POD-XXXXXX." };
  }
  const res = await callSupabaseRpc<{
    ok: boolean;
    pod?: StudyPodMeta;
    challenges?: PodChallengeSummary[];
    standings?: PodStanding[];
    error?: string;
  }>("get_pod_detail", { p_pod_code: code });
  if (!res.ok) return res;
  if (!res.data.ok || !res.data.pod) {
    return { ok: false, error: groupWording(res.data.error) ?? "Study Pod not found." };
  }
  saveStudyPodLocally({
    podCode: res.data.pod.pod_code,
    podName: res.data.pod.pod_name,
    classBand: res.data.pod.class_band,
  });
  return {
    ok: true,
    detail: {
      pod: res.data.pod,
      challenges: res.data.challenges ?? [],
      standings: res.data.standings ?? [],
    },
  };
}

export async function submitPodAttempt(params: {
  challengeId: string;
  memberAlias: string;
  score: number;
  total: number;
  durationSec: number;
  perQuestionResults: boolean[];
  weakTopics: string[];
  receiptCode: string;
  unlockToken?: string;
}): Promise<
  | { ok: true; submission: PodSubmission; submissions: PodSubmission[]; unlockToken: string }
  | { ok: false; error: string }
> {
  const token = (params.unlockToken ?? "").trim().slice(0, 64);
  const res = await callSupabaseRpc<{
    ok: boolean;
    submission?: PodSubmission;
    submissions?: PodSubmission[];
    unlock_token?: string;
    error?: string;
  }>("submit_pod_attempt", {
    p_challenge_id: params.challengeId,
    p_member_alias: sanitizePodAlias(params.memberAlias),
    p_score: params.score,
    p_total: params.total,
    p_duration_sec: Math.max(0, Math.round(params.durationSec)),
    p_per_question_results: params.perQuestionResults,
    p_weak_topics: params.weakTopics.slice(0, 8),
    p_receipt_code: params.receiptCode.slice(0, 40),
    p_unlock_token: token,
  });
  if (!res.ok) return res;
  if (!res.data.ok || !res.data.submission) {
    return { ok: false, error: groupWording(res.data.error) ?? "Unable to submit group attempt." };
  }
  return {
    ok: true,
    submission: res.data.submission,
    submissions: res.data.submissions ?? [res.data.submission],
    unlockToken: res.data.unlock_token ?? token,
  };
}

export async function fetchPodChallengeResults(params: {
  challengeId: string;
  viewerAlias: string;
  unlockToken?: string;
}): Promise<PodChallengeResultsPayload | { ok: false; error: string }> {
  const res = await callSupabaseRpc<{
    ok: boolean;
    unlocked?: boolean;
    submission_count?: number;
    submitted_aliases?: string[];
    submissions?: PodSubmission[];
    error?: string;
  }>("get_pod_challenge_results", {
    p_challenge_id: params.challengeId,
    p_viewer_alias: params.viewerAlias.trim().slice(0, 24),
    p_unlock_token: (params.unlockToken ?? "").trim().slice(0, 64),
  });
  if (!res.ok) return res;
  if (!res.data.ok) {
    return { ok: false, error: groupWording(res.data.error) ?? "Unable to load group results." };
  }
  if (!res.data.unlocked) {
    return {
      ok: true,
      unlocked: false,
      submission_count: res.data.submission_count ?? 0,
      submitted_aliases: res.data.submitted_aliases ?? [],
    };
  }
  return {
    ok: true,
    unlocked: true,
    submission_count: res.data.submission_count ?? 0,
    submitted_aliases: res.data.submitted_aliases ?? [],
    submissions: res.data.submissions ?? [],
  };
}

// ---------------------------------------------------------------------------
// "Who Cracked What" Breakdown & Pod Weak Topics
// ---------------------------------------------------------------------------
export function computeQuestionBreakdown(
  questions: readonly GeneratedProblem[],
  submissions: readonly PodSubmission[],
  viewerAlias: string,
): QuestionBreakdownRow[] {
  const viewerKey = sanitizePodAlias(viewerAlias).toLowerCase();
  const baseRows = questions.map((problem, index) => {
    const solvedBy: string[] = [];
    const missedBy: string[] = [];
    let viewerCorrect = false;
    for (const sub of submissions) {
      const ok = Boolean(sub.per_question_results[index]);
      if (ok) {
        solvedBy.push(sub.member_alias);
      } else {
        missedBy.push(sub.member_alias);
      }
      if (sub.member_alias.trim().toLowerCase() === viewerKey) {
        viewerCorrect = ok;
      }
    }
    const solveRatePct =
      submissions.length > 0 ? Math.round((solvedBy.length / submissions.length) * 100) : 0;
    return {
      index,
      problem,
      solvedBy,
      missedBy,
      viewerCorrect,
      solveRatePct,
      isHardest: false,
    };
  });

  if (submissions.length > 0) {
    let minRate = 101;
    let hardestIdx = -1;
    for (const row of baseRows) {
      if (row.missedBy.length > 0 && row.solveRatePct < minRate) {
        minRate = row.solveRatePct;
        hardestIdx = row.index;
      }
    }
    if (hardestIdx >= 0) {
      baseRows[hardestIdx] = { ...baseRows[hardestIdx]!, isHardest: true };
    }
  }
  return baseRows;
}

export function computePodWeakTopics(
  questions: readonly GeneratedProblem[],
  submissions: readonly PodSubmission[],
): PodWeakTopicStat[] {
  const map = new Map<string, PodWeakTopicStat>();
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]!;
    let misses = 0;
    for (const sub of submissions) {
      if (!sub.per_question_results[i]) misses += 1;
    }
    if (misses === 0) continue;
    const prev = map.get(q.topicId);
    if (prev) {
      prev.missCount += misses;
    } else {
      map.set(q.topicId, {
        topicId: q.topicId,
        label: q.topicLabel.en,
        worldId: q.worldId,
        band: q.band,
        missCount: misses,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.missCount - a.missCount).slice(0, 5);
}

// ---------------------------------------------------------------------------
// Pre-filled WhatsApp prompt builders (Paper-and-pen explanation bridge)
// ---------------------------------------------------------------------------
export function buildPodInviteWhatsAppText(params: {
  podName: string;
  podCode: string;
  classBand: ClassBand;
  shareUrl: string;
}): string {
  return [
    `Join my SabiMaths Study Group: *${params.podName}* (${CLASS_BAND_META[params.classBand].short})`,
    `Group Code: ${params.podCode}`,
    `Let's solve together and compare how we cracked each question:`,
    params.shareUrl,
  ].join("\n");
}

export function buildPodChallengeWhatsAppText(params: {
  podName: string;
  challenge: PodChallengeSummary;
  shareUrl: string;
}): string {
  const scopeLabel = describePodScope(params.challenge);
  const timerNote =
    params.challenge.timer_minutes > 0 ? ` · ${params.challenge.timer_minutes} min` : "";
  return [
    `New Challenge in *${params.podName}*: ${params.challenge.title}`,
    `${scopeLabel} · ${params.challenge.question_count} Qs${timerNote}`,
    `Solve yours to unlock everyone's scores and see who cracked what:`,
    params.shareUrl,
  ].join("\n");
}

export function buildPodQuestionHelpWhatsAppText(params: {
  podName: string;
  challengeTitle: string;
  questionNumber: number;
  promptText: string;
  solvedBy: readonly string[];
  totalAttempts: number;
  shareUrl: string;
}): string {
  const header = `Study Group *${params.podName}* — ${params.challengeTitle} (Q${params.questionNumber})`;
  const qLine = `Question: ${params.promptText}`;
  const askLine =
    params.solvedBy.length > 0
      ? `${params.solvedBy.join(", ")} cracked Q${params.questionNumber} (${params.solvedBy.length}/${params.totalAttempts} solved). Please snap your paper working or send a voice note in this group so we see your steps!`
      : `Nobody cracked Q${params.questionNumber} yet (0/${params.totalAttempts}). Who wants to try it on paper and drop a photo here?`;
  return [header, qLine, askLine, params.shareUrl].join("\n");
}

export function buildPodScoreboardWhatsAppText(params: {
  podName: string;
  challengeTitle: string;
  submissions: readonly PodSubmission[];
  shareUrl: string;
}): string {
  const lines = params.submissions
    .slice(0, 8)
    .map((s, idx) => `${idx + 1}. ${s.member_alias} — ${s.score}/${s.total}`);
  return [
    `*${params.podName}* · ${params.challengeTitle} Scoreboard`,
    ...lines,
    `Open breakdown & discuss mistakes: ${params.shareUrl}`,
  ].join("\n");
}
