// src/components/swipe/SwipeMathsView.tsx
// Swipe Maths: one question per screen, swipe up (or tap Next) for the next.
// The app picks each question (lib/swipe-feed): mostly the chapter the learner
// is on, a few reviews of chapters that are due, and one bonus question from
// the next chapter. Right answers in a row build a combo; once a round a
// Quick trick card appears. Every round is 10 questions with a finish line,
// and the end card carries the healthy rest note (lib/rest-time).
"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type TouchEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AppShell } from "@/components/nav/AppShell";
import { MathText } from "@/components/math/MathText";
import { FigureView } from "@/components/geometry/FigureView";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { SetEndCard } from "@/components/past-questions/SetEndCard";
import { classQuestionsFrom, hasClassFurther } from "@/lib/class-practice/query";
import { getLoadedSyllabus, loadSyllabus, subscribeSyllabi } from "@/lib/class-practice/syllabus/load";
import { buildClassTopicId } from "@/lib/class-practice/resolve-topic";
import { SYLLABUS_CHAPTER_INDEX } from "@/lib/class-practice/chapter-index";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import { useSiteOrigin } from "@/lib/use-site-origin";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel, type ClassQuestion, type ClassTrack } from "@/lib/class-practice/types";
import {
  BAND_TO_EXACT_LEVELS,
  masteryKey,
  recordAttemptOutcome,
  useProgress,
  useTodayIsoDate,
  type ProgressState,
} from "@/lib/progress-storage";
import {
  ROUND_SIZE,
  CHALLENGE_SIZE,
  challengeResult,
  chapterForSlot,
  decodeChallenge,
  encodeChallenge,
  pickChallengeItems,
  comboCheer,
  nextSlotKind,
  planFeed,
  shortWhy,
  shouldShowTrick,
  type Chapter,
  type FeedPlan,
  type Challenge,
  type SlotKind,
} from "@/lib/swipe-feed";
import { restNote, usePlayLimit, usePlayTimeTracker, useTodayPlayMinutes } from "@/lib/rest-time";
import { playFeedbackChime, useAudioEnabled } from "@/lib/speech-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";

const LETTERS = ["A", "B", "C", "D"] as const;
const noopSubscribe = () => () => {};
const SWIPE_PX = 60;

/** seed = the number seed that made the question, so a friend can get the very same one. */
type Card = { q: ClassQuestion; kind: SlotKind; chapter: Chapter; seed: number };

type Round = {
  plan: FeedPlan;
  seed: number;
  /** Questions shown this round (including the one on screen). */
  cards: Card[];
  history: boolean[];
  picked: number | null;
  combo: number;
  bestCombo: number;
  reviewTurn: number;
  stretchUsed: boolean;
  trickShown: boolean;
  /** The Quick trick card is on screen (between two questions), with its chapter. */
  trick: { tip: string; chapter: string } | null;
  cheer: string | null;
  finished: boolean;
  missed: Card[];
  /** Redoing this round's misses. */
  fix: { cards: Card[]; i: number } | null;
  startProgress: ProgressState;
  /** A friend's challenge: the exact questions to play, and their score. */
  challenge: { queue: Card[]; score: number } | null;
};

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** One question from a chapter that hasn't been shown this round. */
function pickQuestion(
  level: ClassLevel,
  track: ClassTrack,
  chapter: Chapter,
  seed: number,
  used: Set<string>,
): { q: ClassQuestion; seed: number } | null {
  const syllabus = getLoadedSyllabus(level, track);
  for (let offset = 0; offset < 4; offset++) {
    const poolSeed = seed + offset * 97;
    const pool = classQuestionsFrom(syllabus, { level, track, topic: chapter.title, seed: poolSeed });
    if (pool.length === 0) return null;
    const start = hashStr(`${seed}:${chapter.n}:${offset}`) % pool.length;
    for (let i = 0; i < pool.length; i++) {
      const q = pool[(start + i) % pool.length]!;
      if (!used.has(q.prompt)) return { q, seed: poolSeed };
    }
  }
  return null;
}

/** Rebuilds a friend's challenge questions from the link (null if any is missing). */
function challengeCards(c: Challenge): Card[] | null {
  const syllabus = getLoadedSyllabus(c.level, c.track);
  const titles = SYLLABUS_CHAPTER_INDEX[`${c.level}:${c.track}`] ?? {};
  const cards: Card[] = [];
  for (const it of c.items) {
    const q = classQuestionsFrom(syllabus, { level: c.level, track: c.track, seed: it.seed }).find((x) => x.id === it.id);
    if (!q) return null;
    const hit = Object.entries(titles).find(([, t]) => t === q.topic);
    cards.push({ q, kind: "chapter", chapter: { n: hit ? Number(hit[0]) : 0, title: q.topic }, seed: it.seed });
  }
  return cards;
}

function drawCard(r: Pick<Round, "plan" | "seed" | "cards" | "history" | "stretchUsed" | "reviewTurn">): Card | null {
  const position = r.cards.length;
  let kind = nextSlotKind({ position, history: r.history, stretchUsed: r.stretchUsed, plan: r.plan });
  const used = new Set(r.cards.map((c) => c.q.prompt));
  let chapter = chapterForSlot(r.plan, kind, r.reviewTurn);
  let got = pickQuestion(r.plan.level, r.plan.track, chapter, r.seed + position, used);
  if (!got && kind !== "chapter") {
    kind = "chapter";
    chapter = r.plan.current;
    got = pickQuestion(r.plan.level, r.plan.track, chapter, r.seed + position, used);
  }
  return got ? { q: got.q, seed: got.seed, kind, chapter } : null;
}

function newRound(plan: FeedPlan, seed: number, progress: ProgressState, challenge?: { queue: Card[]; score: number }): Round {
  const base = { plan, seed, cards: [] as Card[], history: [] as boolean[], stretchUsed: false, reviewTurn: 0 };
  const first = challenge ? challenge.queue[0] : drawCard(base);
  return {
    ...base,
    challenge: challenge ?? null,
    cards: first ? [first] : [],
    picked: null,
    combo: 0,
    bestCombo: 0,
    trickShown: false,
    trick: null,
    cheer: null,
    finished: false,
    missed: [],
    fix: null,
    startProgress: progress,
  };
}

function defaultLevel(progress: ProgressState): ClassLevel {
  const own = progress.exactLevel as string | undefined;
  if (own && (CLASS_LEVELS as readonly string[]).includes(own)) return own as ClassLevel;
  const first = BAND_TO_EXACT_LEVELS[progress.classBand]?.[0] as string | undefined;
  return first && (CLASS_LEVELS as readonly string[]).includes(first) ? (first as ClassLevel) : "p4";
}

const KIND_LABEL: Partial<Record<SlotKind, string>> = {
  review: "Review",
  stretch: "Bonus question",
  easier: "Warm-up",
};

function UpArrow({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}

export function SwipeMathsView() {
  const progress = useProgress();
  const today = useTodayIsoDate();
  const audioOn = useAudioEnabled();
  const motionOn = useMotionEnabled();
  usePlayTimeTracker();
  const todayMinutes = useTodayPlayMinutes();
  const playLimit = usePlayLimit();

  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => "",
  );
  const [challengeDone, setChallengeDone] = useState(false);
  const challenge = useMemo(
    () => (challengeDone ? null : decodeChallenge(new URLSearchParams(search).get("ch"))),
    [search, challengeDone],
  );
  const origin = useSiteOrigin();

  const level = challenge?.level ?? defaultLevel(progress);
  const track: ClassTrack =
    challenge?.track ??
    (hasClassFurther(level) && progress.classBand === "sss" && progress.secondaryFocus === "further" ? "further" : "core");
  const syllabus = useSyncExternalStore(
    subscribeSyllabi,
    () => getLoadedSyllabus(level, track),
    () => undefined,
  );
  const [startedAt] = useState(() => Date.now());
  const [round, setRound] = useState<Round | null>(null);
  const [showWorking, setShowWorking] = useState(false);
  const [endMinutes, setEndMinutes] = useState(0);
  const [hour, setHour] = useState(12);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [challengeBroken, setChallengeBroken] = useState(false);
  const roundKey = `${level}:${track}:${challenge ? "ch" : "feed"}`;
  const startedKey = useRef("");
  const latest = useRef({ progress, today });
  useEffect(() => {
    latest.current = { progress, today };
  });

  // Load the class's questions, then start the first round.
  useEffect(() => {
    let alive = true;
    loadSyllabus(level, track).then(
      () => {
        if (!alive || startedKey.current === roundKey) return;
        const plan = planFeed({ progress: latest.current.progress, level, track, today: latest.current.today, now: new Date() });
        if (!plan) return;
        startedKey.current = roundKey;
        const queue = challenge ? challengeCards(challenge) : null;
        if (challenge && !queue) {
          setChallengeBroken(true);
          return;
        }
        setRound(
          newRound(plan, (Date.now() % 100000) + 1, latest.current.progress, queue && challenge ? { queue, score: challenge.score } : undefined),
        );
      },
      () => {
        if (alive) setLoadFailed(true);
      },
    );
    return () => {
      alive = false;
    };
  }, [level, track, roundKey, retry, challenge]);

  const fixCard = round?.fix ? round.fix.cards[round.fix.i] : undefined;
  const card = round && !round.finished && !round.trick ? (fixCard ?? round.cards[round.cards.length - 1]) : undefined;
  const answered = round?.picked !== null && round?.picked !== undefined;
  const correct = answered && card ? round!.picked === card.q.answerIndex : false;
  const position = round ? (round.fix ? round.fix.i : round.cards.length - 1) : 0;
  const roundTotal = round?.fix ? round.fix.cards.length : round?.challenge ? round.challenge.queue.length : ROUND_SIZE;

  function choose(i: number) {
    if (!round || !card || answered) return;
    const ok = i === card.q.answerIndex;
    const combo = ok ? round.combo + 1 : 0;
    if (audioOn) playFeedbackChime(ok ? "correct" : "wrong");
    if (card.chapter.n > 0) recordAttemptOutcome({
      worldId: card.q.worldId,
      band: CLASS_LEVEL_META[level].band,
      topicId: buildClassTopicId(level, track, card.chapter.n),
      solvedFirstTry: ok,
      solvedEventually: ok,
      // Only the learner's own chapter moves Home's Continue button.
      resume: card.kind === "chapter" && !round.challenge,
    });
    setRound({
      ...round,
      picked: i,
      history: round.fix ? round.history : [...round.history, ok],
      combo,
      bestCombo: Math.max(round.bestCombo, combo),
      cheer: comboCheer(combo),
      missed: ok || round.missed.includes(card) ? round.missed : [...round.missed, card],
      stretchUsed: round.stretchUsed || card.kind === "stretch",
      reviewTurn: card.kind === "review" ? round.reviewTurn + 1 : round.reviewTurn,
    });
  }

  function next() {
    if (!round) return;
    setShowWorking(false);
    if (round.trick) {
      setRound(advance({ ...round, trick: null }));
      return;
    }
    if (!answered || !card) return;
    if (!round.fix && !round.challenge && shouldShowTrick({ position, correct, hasTip: Boolean(card.q.tip), shownThisRound: round.trickShown })) {
      setRound({ ...round, picked: null, cheer: null, trick: { tip: card.q.tip!, chapter: card.chapter.title }, trickShown: true });
      return;
    }
    setRound(advance(round));
  }

  function advance(r: Round): Round {
    const base = { ...r, picked: null, cheer: null };
    if (r.fix) {
      if (r.fix.i + 1 >= r.fix.cards.length) return finish(base);
      return { ...base, fix: { ...r.fix, i: r.fix.i + 1 } };
    }
    if (r.challenge) {
      const nextCard = r.challenge.queue[r.cards.length];
      return nextCard ? { ...base, cards: [...r.cards, nextCard] } : finish(base);
    }
    if (r.cards.length >= ROUND_SIZE) return finish(base);
    const drawn = drawCard(r);
    return drawn ? { ...base, cards: [...r.cards, drawn] } : finish(base);
  }

  function finish(r: Round): Round {
    setEndMinutes(Math.floor((Date.now() - startedAt) / 60000));
    setHour(new Date().getHours());
    return { ...r, finished: true };
  }

  function nextRound() {
    if (round?.challenge) {
      // After a friend's challenge, carry on with your own questions.
      window.history.replaceState(window.history.state, "", "/swipe");
      setRound(null);
      setChallengeDone(true);
      return;
    }
    const plan = planFeed({ progress, level, track, today, now: new Date() });
    if (plan) setRound(newRound(plan, (round?.seed ?? 1) + 1009, progress));
  }

  function fixMisses() {
    if (!round || round.missed.length === 0) return;
    setRound({ ...round, finished: false, picked: null, fix: { cards: round.missed, i: 0 }, missed: [], combo: 0, startProgress: progress });
  }

  // After an answer, bring the Next button into view on small screens.
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!answered) return;
    const t = window.setTimeout(() => nextBtnRef.current?.scrollIntoView({ block: "nearest", behavior: motionOn ? "smooth" : "auto" }), 60);
    return () => window.clearTimeout(t);
  }, [answered, motionOn]);

  // Scroll back to the top for each new card.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [position, round?.trick, round?.finished]);

  // Keyboard: arrow up, Enter or Space for next; 1-4 or A-D to answer.
  const nextRef = useRef(next);
  const chooseRef = useRef(choose);
  useEffect(() => {
    nextRef.current = next;
    chooseRef.current = choose;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter") {
        e.preventDefault();
        nextRef.current();
        return;
      }
      const idx = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
      if (idx >= 0 && e.key.length === 1) chooseRef.current(idx);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Swipe up on the card for the next question.
  const touchY = useRef<number | null>(null);
  const swipeHandlers = {
    onTouchStart: (e: TouchEvent) => {
      touchY.current = e.touches[0]?.clientY ?? null;
    },
    onTouchEnd: (e: TouchEvent) => {
      const start = touchY.current;
      touchY.current = null;
      const end = e.changedTouches[0]?.clientY;
      if (start === null || end === undefined) return;
      if (start - end > SWIPE_PX) next();
    },
  };

  const rest = useMemo(
    () => restNote({ sessionMinutes: endMinutes, todayMinutes, band: progress.classBand, hour, limit: playLimit }),
    [endMinutes, todayMinutes, progress.classBand, hour, playLimit],
  );
  const limitReached = playLimit > 0 && todayMinutes >= playLimit;
  const roundScore = round ? (round.fix ? 0 : round.history.filter(Boolean).length) : 0;
  const fixScore = round?.fix ? round.fix.cards.length - round.missed.length : 0;
  const currentPct = round
    ? (progress.topicMastery[masteryKey(CLASS_LEVEL_META[level].band, buildClassTopicId(level, track, round.plan.current.n))]?.masteryPct ?? 0)
    : 0;
  // "Challenge a friend": the first 5 questions of this round and your score on them.
  const shareCount = round ? Math.min(CHALLENGE_SIZE, round.history.length) : 0;
  const shareHref = useMemo(() => {
    if (!round || !round.finished || round.fix || shareCount === 0) return null;
    const picked = pickChallengeItems(round.cards.slice(0, round.history.length), CHALLENGE_SIZE);
    const score = round.history.slice(0, picked.length).filter(Boolean).length;
    const code: Challenge = { level, track, score, items: picked.map((c) => ({ seed: c.seed, id: c.q.id })) };
    const url = `${origin}/swipe?ch=${encodeChallenge(code)}`;
    const cls = `${CLASS_LEVEL_META[level].short}${track === "further" ? " Further Maths" : " maths"}`;
    return buildWhatsAppUrl(`I got ${score} of ${picked.length} on these ${cls} questions on SabiMaths. Can you beat me? ${url}`);
  }, [round, shareCount, level, track, origin]);
  const subject = `${CLASS_LEVEL_META[level].short}${track === "further" ? " Further Maths" : " Maths"}`;

  const slide = motionOn
    ? { initial: { y: 80, opacity: 0 }, animate: { y: 0, opacity: 1 }, exit: { y: -80, opacity: 0 }, transition: { duration: 0.22 } }
    : { initial: false as const, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } };

  return (
    <AppShell active="learn">
      <div data-testid="swipe-view" className="mx-auto max-w-xl px-3 sm:px-6 py-3 sm:py-6 flex flex-col gap-3">
        <header className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-display font-black text-xl text-ink leading-tight">Swipe Maths</h1>
            <p className="text-xs font-bold text-ink/60 truncate" data-testid="swipe-subject">
              {subject}
            </p>
          </div>
          {round && !round.finished && round.combo >= 2 && (
            <span
              data-testid="swipe-combo"
              className="shrink-0 rounded-full border-2 border-danfo-lip bg-danfo px-3 py-1 font-display font-black text-xs text-ink"
            >
              {round.combo} in a row
            </span>
          )}
        </header>

        {round?.challenge && !round.finished && (
          <p data-testid="swipe-challenge-banner" className="rounded-xl border-2 border-danfo-lip bg-danfo/20 px-3 py-2 text-sm font-bold text-ink">
            A friend got {round.challenge.score} of {round.challenge.queue.length} on these. Can you beat it?
          </p>
        )}
        {challengeBroken && (
          <div data-testid="swipe-challenge-broken" className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-2">
            <p className="text-sm font-bold text-ink">This challenge link doesn&apos;t work any more. Try your own questions instead.</p>
            <a href="/swipe" onClick={(e) => { e.preventDefault(); window.history.replaceState(window.history.state, "", "/swipe"); setChallengeBroken(false); setChallengeDone(true); }} className="self-start min-h-[44px] rounded-xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-sm inline-flex items-center">
              Start Swipe Maths
            </a>
          </div>
        )}

        {round && !round.finished && (
          <div className="flex gap-1" aria-label={`Question ${Math.min(position + 1, roundTotal)} of ${roundTotal}`} data-testid="swipe-dots">
            {Array.from({ length: roundTotal }, (_, i) => {
              const done = round.fix ? i < round.fix.i || (i === round.fix.i && answered) : i < round.history.length;
              const ok = round.fix ? true : round.history[i];
              return (
                <span
                  key={i}
                  className={`h-2 flex-1 rounded-full ${
                    !done ? (i === position ? "bg-line-strong" : "bg-surface-soft") : ok ? "bg-leaf" : "bg-laterite"
                  }`}
                />
              );
            })}
          </div>
        )}

        {limitReached && !round?.finished && (
          <p data-testid="swipe-limit" className="rounded-xl bg-danfo/20 px-3 py-2 text-sm font-bold text-ink">
            That&apos;s today&apos;s {playLimit} minutes of practice, set by your parent. You can finish this round.
          </p>
        )}

        {!syllabus && !loadFailed && (
          <div data-testid="swipe-loading" className="rounded-2xl border-2 border-line bg-surface p-6 text-center text-sm font-bold text-ink/60">
            Getting your questions ready…
          </div>
        )}
        {loadFailed && !syllabus && (
          <div className="rounded-2xl border-2 border-laterite-lip bg-laterite/10 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-ink">Couldn&apos;t load your questions. Check your connection.</p>
            <button
              type="button"
              onClick={() => {
                setLoadFailed(false);
                setRetry((v) => v + 1);
              }}
              className="min-h-[40px] rounded-xl border-2 border-b-4 border-adire-lip bg-adire text-chalk px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {round?.trick && (
            <motion.section
              key={`trick-${round.cards.length}`}
              {...slide}
              {...swipeHandlers}
              data-testid="swipe-trick"
              className="rounded-2xl border-2 border-adire-lip border-b-4 bg-adire text-chalk p-5 sm:p-6 flex flex-col gap-4 min-h-[320px] justify-center"
            >
              <p className="font-display font-extrabold text-xs uppercase tracking-wide text-danfo">
                Quick trick · {round.trick.chapter}
              </p>
              <p className="font-display font-black text-lg sm:text-xl leading-snug">
                <MathText text={round.trick.tip} />
              </p>
              <button
                type="button"
                data-testid="swipe-next"
                onClick={next}
                className="self-center mt-2 min-h-[48px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-6 py-2 font-display font-black text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                Got it <UpArrow />
              </button>
            </motion.section>
          )}

          {card && round && (
            <motion.section
              key={`${round.fix ? "fix" : "q"}-${position}-${card.q.id}`}
              {...slide}
              {...swipeHandlers}
              data-testid="swipe-card"
              data-kind={card.kind}
              className={`rounded-2xl border-2 border-b-4 p-4 sm:p-5 flex flex-col gap-3 ${
                card.kind === "stretch" ? "border-danfo-lip bg-danfo/15" : "border-line border-b-line-strong bg-surface"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-ink/60">
                <span className="truncate">{card.chapter.title}</span>
                {round.fix ? (
                  <span className="shrink-0 rounded-full bg-adire/15 px-2 py-0.5 text-adire">Fixing misses</span>
                ) : KIND_LABEL[card.kind] ? (
                  <span
                    data-testid="swipe-kind"
                    className={`shrink-0 rounded-full px-2 py-0.5 ${
                      card.kind === "stretch" ? "bg-danfo text-ink" : "bg-surface-soft text-ink/70"
                    }`}
                  >
                    {card.kind === "stretch" ? "★ " : ""}
                    {KIND_LABEL[card.kind]}
                  </span>
                ) : null}
              </div>

              <h2 className="font-display font-extrabold text-lg sm:text-xl text-ink leading-snug">
                <MathText text={card.q.prompt} />
              </h2>
              {card.q.figure && <FigureView key={card.q.id} figure={card.q.figure} testId="swipe-figure" />}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Answer options">
                {card.q.options.map((opt, i) => {
                  const isAnswer = i === card.q.answerIndex;
                  const state = !answered
                    ? "border-line border-b-line-strong bg-surface-soft hover:bg-danfo/20"
                    : isAnswer
                      ? "border-leaf-lip bg-leaf text-chalk"
                      : i === round.picked
                        ? "border-laterite-lip bg-laterite text-chalk"
                        : "border-line bg-surface-soft opacity-60";
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={answered}
                      data-testid={`swipe-opt-${i}`}
                      onClick={() => choose(i)}
                      className={`min-h-[56px] rounded-2xl border-2 border-b-4 px-3 py-2 text-left font-bold text-base flex items-center gap-3 cursor-pointer disabled:cursor-default ${state}`}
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
                <div className="flex flex-col gap-2" data-testid="swipe-feedback">
                  <div
                    className={`rounded-xl border-2 px-3 py-2 flex flex-col gap-1 ${
                      correct ? "border-leaf-lip bg-leaf/10" : "border-laterite-lip bg-laterite/10"
                    }`}
                  >
                    <p className="font-display font-extrabold text-sm text-ink">
                      {correct
                        ? round.cheer ?? (card.kind === "stretch" ? "Bonus solved! That's from your next chapter." : "Correct!")
                        : `Not quite. The answer is ${LETTERS[card.q.answerIndex]}.`}
                    </p>
                    <div className="text-sm text-ink/80 flex flex-col gap-0.5" data-testid="swipe-why">
                      {shortWhy(card.q.steps).map((s, i) => (
                        <p key={i}>
                          <MathText text={s} />
                        </p>
                      ))}
                    </div>
                  </div>
                  {showWorking ? (
                    <ChalkboardWorking
                      testId="swipe-steps"
                      title="On the board · Worked steps"
                      promptText={card.q.prompt}
                      steps={card.q.steps}
                      answer={card.q.options[card.q.answerIndex]}
                      board={card.q.board}
                      highlightLastStep
                    />
                  ) : (
                    card.q.steps.length > 2 || card.q.board ? (
                      <button
                        type="button"
                        data-testid="swipe-show-working"
                        onClick={() => setShowWorking(true)}
                        className="self-start min-h-[40px] px-1 font-display font-extrabold text-xs text-adire underline cursor-pointer"
                      >
                        See full working
                      </button>
                    ) : null
                  )}
                  <button
                    ref={nextBtnRef}
                    type="button"
                    data-testid="swipe-next"
                    onClick={next}
                    className="scroll-mb-28 mt-1 min-h-[52px] rounded-2xl border-2 border-b-4 border-leaf-lip bg-leaf text-chalk px-5 py-2 font-display font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {position + 1 >= roundTotal ? "See my score" : "Next"} <UpArrow />
                  </button>
                  <p className="text-center text-[11px] font-bold text-ink/45 sm:hidden">or swipe up</p>
                </div>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {round?.finished && (
          <SetEndCard
            score={round.fix ? fixScore : roundScore}
            total={round.fix ? round.fix.cards.length : round.history.length}
            wasFix={Boolean(round.fix)}
            missedCount={round.missed.length}
            chapterPct={currentPct}
            chapterTitle={round.plan.current.title}
            before={round.startProgress}
            after={progress}
            rest={rest}
            extra={
              <>
                {round.challenge && !round.fix && (
                  <p data-testid="swipe-challenge-result" className="mt-2 rounded-xl bg-danfo/20 px-3 py-1.5 text-sm font-extrabold text-ink">
                    {
                      {
                        win: `You beat your friend's ${round.challenge.score}!`,
                        draw: `A draw: your friend got ${round.challenge.score} too.`,
                        lose: `Your friend got ${round.challenge.score}. Fix your misses and try again!`,
                      }[challengeResult(roundScore, round.challenge.score)]
                    }
                  </p>
                )}
                {round.bestCombo >= 3 && (
                  <p data-testid="swipe-best-combo" className="text-xs font-bold text-ink/60 mt-1">
                    Best run: {round.bestCombo} in a row
                  </p>
                )}
                {!round.fix && shareHref && (
                  <a
                    href={shareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="swipe-challenge-share"
                    className="mt-3 min-h-[44px] rounded-xl border-2 border-b-4 border-danfo-lip bg-danfo text-ink px-4 py-2 font-display font-extrabold text-sm inline-flex items-center justify-center gap-2"
                  >
                    {round.challenge ? "Challenge them back on WhatsApp" : `Challenge a friend: send ${shareCount} questions on WhatsApp`}
                  </a>
                )}
              </>
            }
            motion={motionOn}
            onFix={fixMisses}
            onNext={nextRound}
            backLabel={null}
          />
        )}
      </div>
    </AppShell>
  );
}
