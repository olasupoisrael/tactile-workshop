// src/components/past-questions/PastQuestionsView.tsx
// Question bank with two ways in: "Exam style" (WAEC Core / Further, JAMB,
// BECE, Common Entrance) and "By class" (Primary 1 – SSS 3, term by term).
// By class is a short walk with a Back button at every step:
// class → term → chapter → questions. Each step is in the page address, so the
// phone's own Back button works too. Only the chosen class's question makers
// are downloaded (see class-practice/syllabus/load), which keeps this page quick.
// Chapter cards show live mastery & review status, chalkboard worked steps
// (with Copy / WhatsApp share), and a 1-tap Study Pod challenge bridge.
"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { MathText } from "@/components/math/MathText";
import { FigureView } from "@/components/geometry/FigureView";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { findLesson } from "@/lib/lessons";
import { AppShell } from "@/components/nav/AppShell";
import { WORLD_META_MAP } from "@/lib/curriculum/world-meta";
import { SYLLABUS_CHAPTER_INDEX, SYLLABUS_CHAPTER_TERMS } from "@/lib/class-practice/chapter-index";
import { classQuestionsFrom, classTopicsFrom, describeClassItem, hasClassFurther } from "@/lib/class-practice/query";
import { getLoadedSyllabus, loadSyllabus, subscribeSyllabi } from "@/lib/class-practice/syllabus/load";
import { buildClassTopicId } from "@/lib/class-practice/resolve-topic";
import { prerequisitesOf, type ChapterRef } from "@/lib/class-practice/prerequisites";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassTrack, type Term } from "@/lib/class-practice/types";
import {
  describeSource,
  getBankBoards,
  getBankQuestions,
  getBankTopics,
  hasFurtherTrack,
  type BankTrack,
} from "@/lib/past-questions/bank-query";
import { EXAM_BOARD_LABELS, type BankItem, type ExamBoard } from "@/lib/past-questions/types";
import {
  getMasteryBadge,
  isTopicReviewDue,
  masteryKey,
  recordAttemptOutcome,
  setExactClassLevel,
  useProgress,
  useTodayIsoDate,
  type ClassBand,
  type ProgressState,
} from "@/lib/progress-storage";
import { useRolePrefs } from "@/lib/role-prefs";
import { useStageScope } from "@/lib/stage-scope";
import { StageScopeSwitch } from "@/components/nav/StageScopeSwitch";
import { playFeedbackChime, useAudioEnabled } from "@/lib/speech-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { SetEndCard } from "@/components/past-questions/SetEndCard";
import { trackLearningEvent } from "@/lib/analytics";
import { restNote, usePlayLimit, usePlayTimeTracker, useTodayPlayMinutes } from "@/lib/rest-time";

const LETTERS = ["A", "B", "C", "D"] as const;
const TERM_LABELS: Record<Term, string> = {
  1: "1st term",
  2: "2nd term",
  3: "3rd term",
};

const LEVEL_GROUPS: ReadonlyArray<{ label: string; levels: readonly ClassLevel[] }> = [
  { label: "Primary", levels: ["p1", "p2", "p3", "p4", "p5", "p6"] },
  { label: "Junior Secondary", levels: ["jss1", "jss2", "jss3"] },
  { label: "Senior Secondary", levels: ["ss1", "ss2", "ss3"] },
];

type Mode = "exam" | "class";
type ClassStep = "class" | "term" | "chapters" | "questions";
type CardItem = BankItem & { source: string; examinerNote?: string; section?: string };

const chip = (active: boolean) =>
  `min-h-[40px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
    active
      ? "border-adire-lip bg-adire text-chalk"
      : "border-line border-b-line-strong bg-surface-soft text-ink hover:bg-danfo/20"
  }`;

const backBtn =
  "min-h-[40px] rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface px-3 py-1.5 font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20 inline-flex items-center gap-1.5 self-start";

// The page address holds the By class step, so links, reloads and the phone's
// Back button all land on the right step.
const NAV_EVENT = "pq:navigate";
const subscribeSearch = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", cb);
  window.addEventListener(NAV_EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(NAV_EVENT, cb);
  };
};

type HistoryState = { pqDepth?: number } | null;

function currentDepth(): number {
  const st = window.history.state as HistoryState;
  return typeof st?.pqDepth === "number" ? st.pqDepth : 0;
}

/** Moves to a step. push = a step forward (Back returns here); otherwise the address is replaced. */
function navigate(params: Record<string, string | undefined>, push: boolean) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") sp.set(k, v);
  const url = `${window.location.pathname}?${sp.toString()}`;
  const depth = currentDepth();
  if (push) window.history.pushState({ ...(window.history.state ?? {}), pqDepth: depth + 1 }, "", url);
  else window.history.replaceState({ ...(window.history.state ?? {}), pqDepth: depth }, "", url);
  window.dispatchEvent(new Event(NAV_EVENT));
  window.scrollTo({ top: 0 });
}

/** Back one step: uses the browser history when we came from that step, else replaces the address. */
function navigateBack(parent: Record<string, string | undefined>) {
  if (currentDepth() > 0) window.history.back();
  else navigate(parent, false);
}

function chapterCountFor(level: ClassLevel, track: ClassTrack, term?: Term): number {
  const terms = SYLLABUS_CHAPTER_TERMS[`${level}:${track}`] ?? {};
  return Object.values(terms).filter((t) => !term || t === term).length;
}

function chapterTitlesFor(level: ClassLevel, track: ClassTrack, term?: Term): { n: number; title: string }[] {
  const key = `${level}:${track}`;
  const titles = SYLLABUS_CHAPTER_INDEX[key] ?? {};
  const terms = SYLLABUS_CHAPTER_TERMS[key] ?? {};
  return Object.keys(titles)
    .map(Number)
    .sort((a, b) => a - b)
    .filter((n) => !term || terms[n] === term)
    .map((n) => ({ n, title: titles[n] }));
}

function trackParam(level: ClassLevel, track: ClassTrack): string | undefined {
  return hasClassFurther(level) ? track : undefined;
}

/** recent: right (true) / wrong (false) for the last few answers, newest last. */
/** Questions in one set. After a set comes the end card: score, misses to fix, next set. */
const SET_SIZE = 10;

type Round = {
  key: string;
  idx: number;
  picked: number | null;
  right: number;
  done: number;
  recent: boolean[];
  /** Answers and right answers when this set began. */
  setDone: number;
  setRight: number;
  /** Questions missed in this set (ids). */
  missed: string[];
  /** Redoing a set's misses: the ids, and which one we're on. */
  fix: { ids: string[]; i: number } | null;
  finished: boolean;
  /** Minutes since the page opened, when the set finished (for the break nudge). */
  minutes: number;
  /** Progress when the set began, for new milestone badges on the end card. */
  startProgress: ProgressState | null;
};

function freshRound(key: string): Round {
  return { key, idx: 0, picked: null, right: 0, done: 0, recent: [], setDone: 0, setRight: 0, missed: [], fix: null, finished: false, minutes: 0, startProgress: null };
}

export function PastQuestionsView() {
  const scope = useStageScope();
  const allBoards = getBankBoards();
  const scopedBoards = scope.exams ? allBoards.filter((b) => scope.exams!.includes(b)) : allBoards;
  const boards = scopedBoards.length > 0 ? scopedBoards : allBoards;
  const progress = useProgress();
  const todayIso = useTodayIsoDate();
  const audioOn = useAudioEnabled();

  const search = useSyncExternalStore(
    subscribeSearch,
    () => (typeof window === "undefined" ? "" : window.location.search),
    () => "",
  );
  const url = useMemo(() => {
    const sp = new URLSearchParams(search);
    const m = sp.get("mode");
    const ex = sp.get("exam");
    const lvl = sp.get("level");
    const tr = sp.get("track");
    const tmRaw = sp.get("term");
    const tm = Number(tmRaw);
    return {
      mode: m === "class" || m === "exam" ? (m as Mode) : null,
      exam: ex && boards.includes(ex as ExamBoard) ? (ex as ExamBoard) : null,
      level: lvl && (CLASS_LEVELS as readonly string[]).includes(lvl) ? (lvl as ClassLevel) : null,
      track: tr === "core" || tr === "further" ? (tr as BankTrack) : null,
      term: tmRaw !== null && (tm === 0 || tm === 1 || tm === 2 || tm === 3) ? (tm as Term | 0) : null,
      topic: sp.get("topic"),
      mix: sp.get("view") === "mix",
      from: sp.get("from"),
    };
  }, [boards, search]);

  const [examOverride, setExam] = useState<ExamBoard | null>(null);
  const [examTrackOverride, setExamTrack] = useState<BankTrack | null>(null);
  const [examTopic, setExamTopic] = useState<string | null>(null);
  const [seed, setSeed] = useState(1);
  const [round, setRound] = useState<Round>(() => freshRound(""));
  const [startedAt] = useState(() => Date.now());
  const motionOn = useMotionEnabled();
  usePlayTimeTracker();
  const todayMinutes = useTodayPlayMinutes();
  const playLimit = usePlayLimit();

  const mode: Mode = url.mode ?? (url.level ? "class" : "exam");
  const exam: ExamBoard = examOverride ?? url.exam ?? (boards.includes("waec") ? "waec" : boards[0]);
  const defaultTrack: BankTrack =
    progress.classBand === "sss" && progress.secondaryFocus === "further" ? "further" : "core";

  // ---- By class: where we are ----
  const level = url.level;
  const classHasFurther = level ? hasClassFurther(level) : false;
  const classTrack: ClassTrack = classHasFurther ? (url.track ?? defaultTrack) : "core";
  const term: Term | 0 = url.term ?? 0;
  const classTopic = url.topic ?? "";
  const step: ClassStep = !level
    ? "class"
    : url.topic !== null || url.mix
      ? "questions"
      : url.term === null
        ? "term"
        : "chapters";

  // Only the chosen class's question makers are loaded.
  const syllabus = useSyncExternalStore(
    subscribeSyllabi,
    () => (level ? getLoadedSyllabus(level, classTrack) : undefined),
    () => undefined,
  );
  const [loadFailed, setLoadFailed] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const syllabusKey = level ? `${level}:${classTrack}` : "";
  const classLoading = mode === "class" && !!level && !syllabus && loadFailed !== syllabusKey;
  useEffect(() => {
    if (mode !== "class" || !level || syllabus) return;
    let alive = true;
    loadSyllabus(level, classTrack).catch(() => {
      if (alive) setLoadFailed(`${level}:${classTrack}`);
    });
    return () => {
      alive = false;
    };
  }, [mode, level, classTrack, syllabus, retry]);

  // Warm the learner's own class while they look at the class list.
  const ownLevel = progress.exactLevel as ClassLevel | undefined;

  // Learners see only their own school stage; parents their child's (with
  // an "All classes" switch); teachers every class. See lib/stage-scope.
  const { role } = useRolePrefs();
  const visibleGroups = LEVEL_GROUPS.map((g) => ({ ...g, levels: g.levels.filter((l) => scope.inScope(l)) })).filter(
    (g) => g.levels.length > 0,
  );
  useEffect(() => {
    if (mode !== "class" || step !== "class" || !ownLevel || !(CLASS_LEVELS as readonly string[]).includes(ownLevel)) return;
    const own = ownLevel;
    const run = () => {
      void loadSyllabus(own, "core").catch(() => {});
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(run, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = window.setTimeout(run, 600);
    return () => window.clearTimeout(t);
  }, [mode, step, ownLevel]);

  // ---- Exam style ----
  const examShowTrack = hasFurtherTrack(exam);
  const examTrack: BankTrack | undefined = examShowTrack ? (examTrackOverride ?? url.track ?? defaultTrack) : undefined;
  const topic: string = mode === "exam" ? (examTopic ?? (url.mode === "exam" ? (url.topic ?? "") : "")) : classTopic;

  const topics = useMemo(() => {
    if (mode === "exam") return getBankTopics(exam, examTrack);
    if (!level) return [];
    if (!syllabus) return chapterTitlesFor(level, classTrack, term || undefined).map((c) => c.title);
    return classTopicsFrom(syllabus, level, term || undefined, classTrack);
  }, [mode, exam, examTrack, level, syllabus, term, classTrack]);

  const scopeItems: CardItem[] = useMemo(() => {
    if (mode === "exam") {
      return getBankQuestions({ exam, track: examTrack }).map((q) => ({
        ...q,
        source: describeSource(q),
        examinerNote: q.examinerNote,
      }));
    }
    if (!level || !syllabus) return [];
    return classQuestionsFrom(syllabus, {
      level,
      term: term || undefined,
      track: classTrack,
      seed,
    }).map((q) => ({
      ...q,
      source: describeClassItem(q),
    }));
  }, [mode, exam, examTrack, level, syllabus, term, classTrack, seed]);

  const hasFreshNumbers = mode === "class" && scopeItems.some((q) => q.section);

  const questions = useMemo(
    () => (topic ? scopeItems.filter((q) => q.topic === topic) : scopeItems),
    [scopeItems, topic],
  );

  // A new scope (class, term, chapter, exam…) starts a fresh round.
  const roundKey = [mode, exam, examTrack, level, classTrack, term, topic, url.mix].join("|");
  const r: Round = round.key === roundKey ? round : freshRound(roundKey);
  const idx = r.idx;
  const picked = r.picked;

  const showQuestions = mode === "exam" || step === "questions";
  const fixQuestion = r.fix ? questions.find((x) => x.id === r.fix!.ids[r.fix!.i]) : undefined;
  const q = showQuestions && !r.finished ? (fixQuestion ?? questions[idx % Math.max(1, questions.length)]) : undefined;
  const setSize = r.fix ? r.fix.ids.length : Math.min(SET_SIZE, questions.length);
  const setAnswered = r.done - r.setDone;
  const setScore = r.right - r.setRight;
  const answered = picked !== null;
  const correct = answered && picked === q?.answerIndex;

  const chapterNumOf = (title: string): number | undefined => {
    if (!level) return undefined;
    const titles = SYLLABUS_CHAPTER_INDEX[`${level}:${classTrack}`] ?? {};
    const hit = Object.entries(titles).find(([, t]) => t === title);
    return hit ? Number(hit[0]) : undefined;
  };

  const activeLessonHref = useMemo(() => {
    if (mode !== "class" || !topic || !level) return undefined;
    const titles = SYLLABUS_CHAPTER_INDEX[`${level}:${classTrack}`] ?? {};
    const hit = Object.entries(titles).find(([, t]) => t === topic);
    return hit ? findLesson(level, classTrack, Number(hit[0]))?.href : undefined;
  }, [classTrack, level, mode, topic]);

  // "Revise the basics": after 2 or more wrong in the last 4 answers on a
  // chapter, point to the earlier chapters it builds on (class-practice/prerequisites).
  const struggling = mode === "class" && r.recent.filter((ok) => !ok).length >= 2 && r.recent.length >= 3;
  const reviseFirst: ChapterRef[] = (() => {
    if (!struggling || !q || !level) return [];
    const n = chapterNumOf(q.topic);
    return n ? prerequisitesOf(level, classTrack, n) : [];
  })();
  function openRevision(c: ChapterRef) {
    const from = `${CLASS_LEVEL_META[level ?? c.level].short}${classTrack === "further" ? " FM" : ""} ${q?.topic ?? ""}`.trim();
    navigate(
      { mode: "class", level: c.level, track: hasClassFurther(c.level) ? c.track : undefined, term: String(c.term), topic: c.title, from },
      true,
    );
  }

  const chapterCards = useMemo(() => {
    if (mode !== "class" || !level) return [];
    const band = CLASS_LEVEL_META[level].band;
    const titles = SYLLABUS_CHAPTER_INDEX[`${level}:${classTrack}`] ?? {};
    const numByTitle = new Map(Object.entries(titles).map(([n, t]) => [t, Number(n)]));
    const countMap = new Map<string, number>();
    for (const item of scopeItems) {
      countMap.set(item.topic, (countMap.get(item.topic) ?? 0) + 1);
    }
    return topics.map((title, order) => {
      const n = numByTitle.get(title);
      const clsTopicId = n ? buildClassTopicId(level, classTrack, n) : "";
      const entry = clsTopicId ? progress.topicMastery[masteryKey(band, clsTopicId)] : undefined;
      const due = entry ? isTopicReviewDue(entry, todayIso) : false;
      const badge = getMasteryBadge(entry);
      return {
        title,
        lessonHref: n ? findLesson(level, classTrack, n)?.href : undefined,
        chapterNum: n ?? order + 1,
        count: syllabus ? (countMap.get(title) ?? 0) : null,
        clsTopicId,
        masteryPct: entry?.masteryPct ?? 0,
        attempts: entry?.attempts ?? 0,
        due,
        badge,
      };
    });
  }, [classTrack, level, mode, progress.topicMastery, scopeItems, syllabus, todayIso, topics]);

  // ---- Moving between steps ----
  const classParams = (over: Partial<Record<"level" | "track" | "term" | "topic" | "view", string | undefined>> = {}) => ({
    mode: "class",
    level: level ?? undefined,
    track: level ? trackParam(level, classTrack) : undefined,
    term: url.term === null ? undefined : String(url.term),
    ...over,
  });

  function pickClass(l: ClassLevel) {
    // Only a learner's own pick sets their class; peeking at another stage
    // (or an adult browsing) leaves it alone.
    if (role === "learner" && (!scope.own || scope.inScope(l))) setExactClassLevel(l);
    trackLearningEvent("class_picked", {
      class_level: l,
      track: hasClassFurther(l) ? (url.track ?? defaultTrack) : "core",
      role,
    });
    navigate({ mode: "class", level: l, track: hasClassFurther(l) ? (url.track ?? defaultTrack) : undefined }, true);
  }
  function pickTerm(t: Term | 0) {
    navigate(classParams({ term: String(t), topic: undefined, view: undefined }), true);
  }
  function pickClassTrack(t: ClassTrack) {
    navigate(classParams({ track: t }), false);
  }
  function startClassRound(selectedTopic: string) {
    trackLearningEvent("chapter_picked", {
      class_level: level ?? "",
      track: (level && trackParam(level, classTrack)) || "core",
      term: String(term),
      chapter: selectedTopic || "mixed",
      role,
    });
    navigate(
      classParams({ term: String(term), topic: selectedTopic || undefined, view: selectedTopic ? undefined : "mix" }),
      true,
    );
  }
  function backToClasses() {
    navigateBack({ mode: "class" });
  }
  function backToTerms() {
    navigateBack(classParams({ term: undefined, topic: undefined, view: undefined }));
  }
  function backToChapters() {
    navigateBack(classParams({ term: String(term), topic: undefined, view: undefined }));
  }
  function setMode(m: Mode) {
    if (m === mode) return;
    setExamTopic(null);
    navigate(m === "class" ? { mode: "class" } : { mode: "exam" }, false);
  }
  function startExamRound(selectedTopic: string) {
    setExamTopic(selectedTopic);
  }

  function choose(i: number) {
    if (answered || !q) return;
    const ok = i === q.answerIndex;
    setRound({
      ...r,
      picked: i,
      right: r.right + (ok ? 1 : 0),
      done: r.done + 1,
      recent: [...r.recent, ok].slice(-4),
      missed: ok || r.missed.includes(q.id) ? r.missed : [...r.missed, q.id],
      startProgress: r.startProgress ?? progress,
    });
    if (audioOn) playFeedbackChime(ok ? "correct" : "wrong");

    if (mode === "class" && level) {
      const n = chapterNumOf(q.topic);
      const topicKey = n
        ? buildClassTopicId(level, classTrack, n)
        : `cls-${level}-${classTrack === "further" ? "fm" : "core"}-mix`;
      recordAttemptOutcome({
        worldId: q.worldId,
        band: CLASS_LEVEL_META[level].band,
        topicId: topicKey,
        solvedFirstTry: ok,
        solvedEventually: ok,
        resume: true,
      });
    } else {
      const band: ClassBand =
        exam === "common-entrance" ? "p4_6" : exam === "bece" ? "jss" : "sss";
      recordAttemptOutcome({
        worldId: q.worldId,
        band,
        topicId: `exam-${exam}-${examTrack ?? "core"}`,
        solvedFirstTry: ok,
        solvedEventually: ok,
        resume: true,
      });
    }
  }

  const challengePodHref = useMemo(() => {
    if (!q) return "/pods";
    if (mode === "class" && level) {
      const band = CLASS_LEVEL_META[level].band;
      const targetTopic = topic || q.topic;
      const titles = SYLLABUS_CHAPTER_INDEX[`${level}:${classTrack}`] ?? {};
      const hit = Object.entries(titles).find(([, t]) => t === targetTopic);
      const clsTopicId = hit ? buildClassTopicId(level, classTrack, Number(hit[0])) : "";
      const levelShort = CLASS_LEVEL_META[level].short;
      const fmTag = classTrack === "further" ? " FM" : "";
      const title = `${levelShort}${fmTag}: ${targetTopic}`.slice(0, 60);
      const sp = new URLSearchParams({
        new: "1",
        w: q.worldId,
        b: band,
        title,
      });
      if (clsTopicId) sp.set("t", clsTopicId);
      return `/pods?${sp.toString()}`;
    }
    const band: ClassBand =
      exam === "common-entrance" ? "p4_6" : exam === "bece" ? "jss" : "sss";
    const title = `${EXAM_BOARD_LABELS[exam]}${topic ? `: ${topic}` : ""}`.slice(0, 60);
    const sp = new URLSearchParams({
      new: "1",
      w: q.worldId,
      b: band,
      title,
    });
    return `/pods?${sp.toString()}`;
  }, [classTrack, exam, level, mode, q, topic]);

  const trackChipsFor = (current: BankTrack, onPick: (t: BankTrack) => void) => (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Paper">
      {(
        [
          { id: "core", label: "Core (General) Maths", short: "Core Maths" },
          { id: "further", label: "Further Maths", short: "Further Maths" },
        ] as const
      ).map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={current === t.id}
          data-testid={`pq-track-${t.id}`}
          onClick={() => onPick(t.id)}
          className={`min-h-[38px] rounded-xl border-2 px-3 py-1 font-display font-extrabold text-xs cursor-pointer ${
            current === t.id
              ? "border-danfo-lip bg-danfo text-ink"
              : "border-line bg-surface-soft text-ink/75 hover:text-ink"
          }`}
        >
          <span className="sm:hidden">{t.short}</span>
          <span className="hidden sm:inline">{t.label}</span>
        </button>
      ))}
    </div>
  );

  // On phones, keep the question and all its options on the first screen:
  // the intro line and the mode switch step aside while a chapter is open.
  const inClassQuestions = mode === "class" && step === "questions";
  const showIntroOnPhone = mode === "class" && step === "class";

  const levelName = level ? `${CLASS_LEVEL_META[level].label}${classTrack === "further" ? " Further Maths" : ""}` : "";
  const termName = term === 0 ? "Whole year" : TERM_LABELS[term];

  return (
    <AppShell active="exams">
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-xl sm:text-2xl text-ink">Question Bank</h1>
          <p className={`text-sm text-ink/70 ${showIntroOnPhone ? "" : "hidden sm:block"}`}>
            Practise by exam style or class by class from Primary 1 to SSS 3, with chalkboard steps on every question. For a timed paper, use{" "}
            <Link href="/exam-hall" className="font-bold text-adire underline">
              Mock Exams
            </Link>
            .
          </p>
        </header>

        <div
          className={`${inClassQuestions ? "hidden sm:grid" : "grid"} grid-cols-2 gap-1.5 rounded-2xl border-2 border-line bg-surface-soft p-1`}
          role="group"
          aria-label="Practice by"
        >
          {(
            [
              { id: "exam", label: "Exam style" },
              { id: "class", label: "By class" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              data-testid={`pq-mode-${m.id}`}
              onClick={() => setMode(m.id)}
              className={`min-h-[40px] sm:min-h-[44px] rounded-xl font-display font-extrabold text-sm cursor-pointer ${
                mode === m.id ? "bg-adire text-chalk" : "text-ink/75 hover:bg-danfo/20"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {mode === "exam" && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5 min-h-[40px]" role="group" aria-label="Exam">
              {scope.ready && boards.map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={exam === b}
                  data-testid={`pq-exam-${b}`}
                  onClick={() => {
                    setExam(b);
                    setExamTopic("");
                  }}
                  className={chip(exam === b)}
                >
                  {EXAM_BOARD_LABELS[b]}
                </button>
              ))}
            </div>
            <StageScopeSwitch scope={scope} />
            {examShowTrack &&
              trackChipsFor(examTrack ?? "core", (t) => {
                setExamTrack(t);
                setExamTopic("");
              })}
            <label className="flex items-center gap-2">
              <span className="shrink-0 text-xs font-display font-extrabold text-ink/70">Topic</span>
              <select
                id="pq-exam-topic"
                name="exam-topic"
                data-testid="pq-exam-topic"
                aria-label="Exam topics"
                value={topic}
                onChange={(e) => startExamRound(e.target.value)}
                className="min-h-[44px] w-full min-w-0 rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface px-3 py-1.5 font-display font-extrabold text-sm text-ink cursor-pointer"
              >
                <option value="">All topics ({scopeItems.length} questions)</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* By class, step 1: pick a class */}
        {mode === "class" && step === "class" && (
          <section data-testid="pq-step-class" className="flex flex-col gap-3">
            <div>
              <h2 className="font-display font-black text-lg text-ink">Pick a class</h2>
              <p className="text-xs text-ink/65">Then pick a term and a chapter.</p>
            </div>
            {visibleGroups.map((grp) => (
              <div key={grp.label} className="flex flex-col gap-1.5">
                <h3 className="text-[11px] font-display font-extrabold uppercase tracking-wide text-ink/55">{grp.label}</h3>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2" role="group" aria-label={grp.label}>
                  {grp.levels.map((l) => {
                    const mine = ownLevel === l;
                    return (
                      <button
                        key={l}
                        type="button"
                        data-testid={`pq-level-${l}`}
                        onClick={() => pickClass(l)}
                        className={`min-h-[64px] rounded-2xl border-2 border-b-4 px-2 py-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                          mine
                            ? "border-adire-lip bg-adire text-chalk"
                            : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/20"
                        }`}
                      >
                        <span className="font-display font-black text-base leading-none">{CLASS_LEVEL_META[l].short}</span>
                        <span className={`text-[10px] font-bold ${mine ? "text-chalk/85" : "text-ink/55"}`}>
                          {mine ? (role === "learner" ? "Your class" : "Child\u2019s class") : `${chapterCountFor(l, "core")} chapters`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <StageScopeSwitch scope={scope} />
          </section>
        )}

        {/* By class, step 2: pick a term */}
        {mode === "class" && step === "term" && level && (
          <section data-testid="pq-step-term" className="flex flex-col gap-3">
            <button type="button" data-testid="pq-back-classes" onClick={backToClasses} className={backBtn}>
              &larr; All classes
            </button>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display font-black text-lg text-ink">{levelName}</h2>
                <p className="text-xs text-ink/65">Pick a term.</p>
              </div>
              {classHasFurther && trackChipsFor(classTrack, pickClassTrack)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {([1, 2, 3, 0] as const).map((t) => {
                const chapters = chapterTitlesFor(level, classTrack, t || undefined);
                return (
                  <button
                    key={t}
                    type="button"
                    data-testid={`pq-term-${t}`}
                    onClick={() => pickTerm(t)}
                    className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3.5 text-left flex flex-col gap-1.5 cursor-pointer hover:border-adire-lip hover:bg-danfo/10"
                  >
                    <span className="flex items-center justify-between gap-2 w-full">
                      <span className="font-display font-black text-base text-ink">
                        {t === 0 ? "Whole year" : TERM_LABELS[t]}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-ink/55">{chapters.length} chapters</span>
                    </span>
                    <span className="text-xs text-ink/70 leading-snug">
                      {t === 0
                        ? "Every chapter from 1st to 3rd term."
                        : chapters
                            .slice(0, 3)
                            .map((c) => c.title)
                            .join(" · ") + (chapters.length > 3 ? " …" : "")}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* By class, step 3: pick a chapter */}
        {mode === "class" && step === "chapters" && level && (
          <section data-testid="pq-chapter-grid" className="flex flex-col gap-3">
            <button type="button" data-testid="pq-back-terms" onClick={backToTerms} className={backBtn}>
              &larr; Terms
            </button>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-black text-lg text-ink">
                  {levelName} · {termName}
                </h2>
                <p className="text-xs text-ink/65">
                  {chapterCards.length} chapters. Tap one to solve step by step, or mix them all.
                </p>
              </div>
              <button
                type="button"
                data-testid="pq-mix-all-btn"
                onClick={() => startClassRound("")}
                className="min-h-[42px] rounded-xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-4 py-1.5 font-display font-extrabold text-xs cursor-pointer hover:bg-ankara"
              >
                {syllabus ? `Mix all topics (${scopeItems.length} Qs)` : "Mix all topics"}
              </button>
            </div>
            {loadFailed === syllabusKey && <LoadFailed onRetry={() => { setLoadFailed(null); setRetry((n) => n + 1); }} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {chapterCards.map((card) => {
                const statusLabel = card.due
                  ? "Due review"
                  : card.badge === "master"
                    ? "Mastered"
                    : card.badge === "sabi"
                      ? "Strong"
                      : card.badge === "started"
                        ? "In progress"
                        : "New";
                const statusClass = card.due
                  ? "bg-laterite text-chalk"
                  : card.badge === "master"
                    ? "bg-leaf text-chalk"
                    : card.badge === "sabi"
                      ? "bg-danfo text-ink"
                      : card.badge === "started"
                        ? "bg-adire/15 text-adire"
                        : "bg-surface-soft text-ink/65";

                return (
                  <div key={card.title} className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    data-testid={`pq-chapter-${card.chapterNum}`}
                    onClick={() => startClassRound(card.title)}
                    className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3.5 text-left flex flex-col justify-between gap-2 cursor-pointer hover:border-adire-lip hover:bg-danfo/10"
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="font-mono text-[11px] font-bold text-ink/55">
                        Ch {card.chapterNum}{card.count !== null ? ` · ${card.count} Qs` : ""}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 font-display font-extrabold text-[10px] ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <p className="font-display font-extrabold text-sm text-ink leading-snug">
                      {card.title}
                    </p>
                    {card.attempts > 0 && (
                      <div className="h-1.5 w-full rounded-full bg-surface-soft overflow-hidden">
                        <div
                          className="h-full rounded-full bg-leaf"
                          style={{ width: `${Math.max(8, card.masteryPct)}%` }}
                        />
                      </div>
                    )}
                  </button>
                  {card.lessonHref && (
                    <Link
                      href={card.lessonHref}
                      data-testid={`pq-chapter-${card.chapterNum}-lesson`}
                      className="min-h-[40px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-ink"
                    >
                      See it first: picture lesson &rarr;
                    </Link>
                  )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* By class, step 4 (and Exam style): questions */}
        {mode === "class" && step === "questions" && level && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <button type="button" data-testid="pq-change-chapter-btn" onClick={backToChapters} className={`${backBtn} min-w-0`}>
                <span className="truncate">&larr; {url.from ? `Back to ${url.from}` : `${levelName} · ${termName}`}</span>
              </button>
              {activeLessonHref && (
                <Link
                  href={activeLessonHref}
                  data-testid="pq-lesson-link"
                  className="shrink-0 min-h-[40px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-3 py-1 font-display font-extrabold text-xs inline-flex items-center hover:bg-ink"
                >
                  See it first
                </Link>
              )}
            </div>
            {classLoading && (
              <div data-testid="pq-loading" className="rounded-2xl border-2 border-line bg-surface p-6 text-center text-sm font-bold text-ink/70">
                Getting {levelName} questions ready…
              </div>
            )}
            {loadFailed === syllabusKey && <LoadFailed onRetry={() => { setLoadFailed(null); setRetry((n) => n + 1); }} />}
          </div>
        )}

        {showQuestions && q && (
          <>
            <section
              data-testid="pq-card"
              className="rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface p-3 sm:p-4 flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-bold text-ink/60">
                <span>
                  {q.topic}
                  {q.section ? ` · ${q.section}` : ""} · {q.source}
                </span>
                <span>
                  {r.fix ? "Fixing misses · " : ""}Question {Math.min(setSize, setAnswered + (answered ? 0 : 1))} of {setSize} · Score {setScore}/{setAnswered}
                </span>
              </div>
              <h2 className="font-display font-extrabold text-base sm:text-lg text-ink">
                <MathText text={q.prompt} />
              </h2>
              {q.figure && <FigureView key={q.id} figure={q.figure} testId="pq-figure" />}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Answer options">
                {q.options.map((opt, i) => {
                  const isAnswer = i === q.answerIndex;
                  const state = !answered
                    ? "border-line border-b-line-strong bg-surface-soft hover:bg-danfo/20"
                    : isAnswer
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : i === picked
                        ? "border-laterite-lip bg-laterite text-chalk"
                        : "border-line bg-surface-soft opacity-70";
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={answered}
                      data-testid={`pq-opt-${i}`}
                      onClick={() => choose(i)}
                      className={`min-h-[52px] rounded-2xl border-2 border-b-4 px-3 py-2 text-left font-bold text-sm flex items-center gap-3 cursor-pointer disabled:cursor-default ${state}`}
                    >
                      <span className="w-7 h-7 rounded-lg border-2 border-current flex items-center justify-center font-mono text-xs shrink-0">
                        {LETTERS[i]}
                      </span>
                      <MathText text={opt} />
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div className="flex flex-col gap-2.5">
                  <div
                    className={`rounded-xl border-2 px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
                      correct ? "border-leaf-lip bg-leaf/10" : "border-laterite-lip bg-laterite/10"
                    }`}
                  >
                    <span className="font-display font-extrabold text-sm text-ink">
                      {correct ? "Correct! See it on the board below." : `Not quite — the answer is ${LETTERS[q.answerIndex]}.`}
                    </span>
                    {!correct && (
                      <Link
                        href={WORLD_META_MAP[q.worldId].route}
                        className="text-xs font-display font-extrabold text-adire underline"
                      >
                        Practise this in {WORLD_META_MAP[q.worldId].title.en}
                      </Link>
                    )}
                  </div>

                  <ChalkboardWorking
                    testId="pq-steps"
                    title="On the board · Worked steps"
                    promptText={q.prompt}
                    steps={q.steps}
                    answer={q.options[q.answerIndex]}
                    board={q.board}
                    highlightLastStep
                  />
                </div>
              )}

              {answered && q.tip && (
                <div
                  data-testid="pq-tip"
                  className="rounded-xl border-2 border-adire-lip bg-adire/10 p-3 flex flex-col gap-1"
                >
                  <p className="font-display font-extrabold text-xs text-ink">Quick trick</p>
                  <p className="text-sm text-ink/85">
                    <MathText text={q.tip} />
                  </p>
                </div>
              )}

              {answered && q.examinerNote && (
                <div
                  data-testid="pq-examiner-note"
                  className="rounded-xl border-2 border-danfo-lip bg-danfo/15 p-3 flex flex-col gap-1"
                >
                  <p className="font-display font-extrabold text-xs text-ink">Examiner&apos;s warning</p>
                  <p className="text-sm text-ink/85">
                    <MathText text={q.examinerNote} />
                  </p>
                </div>
              )}

              {answered && reviseFirst.length > 0 && (
                <div
                  data-testid="pq-revise-basics"
                  className="rounded-xl border-2 border-adire-lip bg-adire/10 p-3 flex flex-col gap-2"
                >
                  <p className="font-display font-extrabold text-sm text-ink">Finding this chapter hard? Revise the basics first.</p>
                  <p className="text-xs text-ink/70">This chapter builds on:</p>
                  <div className="flex flex-col gap-1.5">
                    {reviseFirst.map((c) => (
                      <button
                        key={`${c.level}-${c.track}-${c.n}`}
                        type="button"
                        data-testid={`pq-revise-${c.level}-${c.n}`}
                        onClick={() => openRevision(c)}
                        className="min-h-[44px] rounded-xl border-2 border-b-4 border-line border-b-line-strong bg-surface px-3 py-2 text-left font-display font-extrabold text-xs text-ink cursor-pointer hover:bg-danfo/20 flex items-center justify-between gap-2"
                      >
                        <span>{c.label}</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Link
                  href={challengePodHref}
                  prefetch={false}
                  data-testid="pq-challenge-friends-link"
                  className="mr-auto min-h-[44px] px-1 font-display font-extrabold text-xs text-leaf-lip underline inline-flex items-center hover:text-ink"
                >
                  Challenge friends &rarr;
                </Link>
                {hasFreshNumbers && !r.fix && (
                  <button
                    type="button"
                    data-testid="pq-fresh"
                    onClick={() => {
                      setSeed((v) => v + 1);
                      setRound({ ...r, idx: 0, picked: null, fix: null });
                    }}
                    className="min-h-[48px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface-soft text-ink px-4 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/20"
                  >
                    New numbers
                  </button>
                )}
                <button
                  type="button"
                  data-testid="pq-next"
                  disabled={!answered}
                  onClick={() => {
                    if (setAnswered >= setSize)
                      setRound({ ...r, picked: null, finished: true, minutes: Math.floor((Date.now() - startedAt) / 60000) });
                    else if (r.fix) setRound({ ...r, picked: null, fix: { ...r.fix, i: r.fix.i + 1 } });
                    else setRound({ ...r, idx: r.idx + 1, picked: null });
                  }}
                  className="min-h-[48px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-extrabold text-sm cursor-pointer disabled:border-line disabled:bg-surface-soft disabled:text-ink/45 disabled:cursor-not-allowed"
                >
                  {setAnswered >= setSize ? "See my score" : "Next question"}
                </button>
              </div>
            </section>
          </>
        )}
        {showQuestions && r.finished && (
          <SetEndCard
            score={setScore}
            total={setAnswered}
            wasFix={Boolean(r.fix)}
            missedCount={r.missed.filter((id) => questions.some((x) => x.id === id)).length}
            chapterPct={
              mode === "class" && level && topic && chapterNumOf(topic)
                ? (progress.topicMastery[masteryKey(CLASS_LEVEL_META[level].band, buildClassTopicId(level, classTrack, chapterNumOf(topic)!))]?.masteryPct ?? 0)
                : null
            }
            chapterTitle={mode === "class" ? topic || null : null}
            before={r.startProgress}
            after={progress}
            rest={restNote({
              sessionMinutes: r.minutes,
              todayMinutes,
              band: progress.classBand,
              hour: new Date().getHours(),
              limit: playLimit,
            })}
            motion={motionOn}
            onFix={() => {
              const ids = r.missed.filter((id) => questions.some((x) => x.id === id));
              setRound({ ...r, fix: { ids, i: 0 }, finished: false, picked: null, setDone: r.done, setRight: r.right, missed: [], startProgress: progress });
            }}
            onNext={() =>
              setRound({ ...r, idx: r.idx + 1, fix: null, finished: false, picked: null, setDone: r.done, setRight: r.right, missed: [], startProgress: progress })
            }
            backLabel={mode === "class" ? (url.from ? `Back to ${url.from}` : "Pick another chapter") : null}
            onBack={mode === "class" ? backToChapters : undefined}
          />
        )}
      </div>
    </AppShell>
  );
}

function LoadFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      data-testid="pq-load-failed"
      className="rounded-2xl border-2 border-laterite-lip bg-laterite/10 p-3.5 flex flex-wrap items-center justify-between gap-2"
    >
      <p className="text-sm font-bold text-ink">Couldn&apos;t load these questions. Check your connection.</p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-[40px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
