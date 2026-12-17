"use client";

// Snap and solve: photo → crop → "Is this your question?" → board working →
// 3 questions like it. See src/lib/snap-solve.ts for the server side.
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MathText } from "@/components/math/MathText";
import { AppShell } from "@/components/nav/AppShell";
import { ChalkboardWorking } from "@/components/past-questions/BoardWorkingView";
import { SnapCrop, cropToJpegBase64, type CropRect } from "@/components/snap/SnapCrop";
import { SnapPractice } from "@/components/snap/SnapPractice";
import { CLASS_LEVELS, CLASS_LEVEL_META, type ClassLevel } from "@/lib/class-practice/types";
import { buildWhatsAppUrl } from "@/lib/progress-share";
import { useProgress } from "@/lib/progress-storage";
import { speakText, stopSpeech } from "@/lib/speech-prefs";
import { useAuthSession } from "@/lib/supabase-auth";
import {
  SNAPS_PER_DAY,
  readSnap,
  snapsUsedToday,
  latexToSpeech,
  solveSnap,
  type SolvedPart,
  type SolveResult,
} from "@/lib/snap-solve";

const AccountAuthModal = dynamic(
  () => import("@/components/auth/AccountAuthModal").then((m) => m.AccountAuthModal),
  { ssr: false },
);

type Stage =
  | { kind: "pick" }
  | { kind: "crop"; src: string }
  | { kind: "reading"; src: string }
  | { kind: "confirm" }
  | { kind: "solving" }
  | { kind: "result"; result: Extract<SolveResult, { ok: true }> };

const FULL: CropRect = { x: 0.06, y: 0.2, w: 0.88, h: 0.45 };

const subscribeNothing = () => () => {};

export function SnapSolveView() {
  const session = useAuthSession();
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const progress = useProgress();
  const [stage, setStage] = useState<Stage>({ kind: "pick" });
  const [rect, setRect] = useState<CropRect>(FULL);
  const [question, setQuestion] = useState("");
  const [levelChoice, setLevel] = useState<ClassLevel | null>(null);
  const level: ClassLevel = levelChoice ?? (progress.exactLevel as ClassLevel | undefined) ?? "ss1";
  const [error, setError] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [, setSnapTick] = useState(0);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const cameraRef = useRef<HTMLInputElement | null>(null);
  const galleryRef = useRef<HTMLInputElement | null>(null);
  const srcRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (srcRef.current) URL.revokeObjectURL(srcRef.current);
    };
  }, []);

  function freePhoto() {
    if (srcRef.current) URL.revokeObjectURL(srcRef.current);
    srcRef.current = null;
    imgRef.current = null;
  }

  function startOver() {
    stopSpeech();
    setSpeaking(null);
    freePhoto();
    setError(null);
    setQuestion("");
    setStage({ kind: "pick" });
  }

  function onFile(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That isn't a photo. Pick a picture of the question.");
      return;
    }
    freePhoto();
    const src = URL.createObjectURL(file);
    srcRef.current = src;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      // A tall phone photo: start the box across the middle; a wide one: most of it.
      setRect(img.naturalHeight > img.naturalWidth ? FULL : { x: 0.05, y: 0.1, w: 0.9, h: 0.8 });
      setStage({ kind: "crop", src });
    };
    img.onerror = () => setError("Couldn't open that photo. Try another one.");
    img.src = src;
  }

  async function readCrop(src: string) {
    const img = imgRef.current;
    if (!img) return;
    setError(null);
    setStage({ kind: "reading", src });
    let base64 = "";
    try {
      base64 = await cropToJpegBase64(img, rect);
    } catch {
      setError("Couldn't cut out that part. Try again.");
      setStage({ kind: "crop", src });
      return;
    }
    const res = await readSnap(base64);
    if (!res.ok) {
      setError(res.error);
      if (res.code === "signin") setAuthOpen(true);
      setStage({ kind: "crop", src });
      return;
    }
    setSnapTick((n) => n + 1);
    if (!res.readable) {
      setError("We couldn't find a maths question there. Move the box onto one question, or take a clearer photo.");
      setStage({ kind: "crop", src });
      return;
    }
    setQuestion(res.question);
    if (res.classLevel) setLevel(res.classLevel);
    freePhoto(); // the photo isn't needed any more
    setStage({ kind: "confirm" });
  }

  async function solve() {
    const q = question.trim();
    if (q.length < 3) {
      setError("Type the question first.");
      return;
    }
    setError(null);
    setStage({ kind: "solving" });
    const res = await solveSnap(q, level);
    if (!res.ok) {
      setError(res.error);
      if (res.code === "signin") setAuthOpen(true);
      setStage({ kind: "confirm" });
      return;
    }
    setStage({ kind: "result", result: res });
  }

  function readAloud(index: number, part: Extract<SolvedPart, { agreed: true }>) {
    const wasThis = speaking === index;
    stopSpeech();
    setSpeaking(null);
    if (wasThis) return;
    setSpeaking(index);
    const intro = part.label ? `Part ${part.label.replace(/[()]/g, "")}. ` : "";
    const script = `${intro}${part.steps
      .map((step, k) => [step, part.why?.[k]].filter(Boolean).map((t) => latexToSpeech(t!)).join(". "))
      .join(". ")}. The answer is ${latexToSpeech(part.answer)}.`;
    speakText(script, { onEnd: () => setSpeaking((cur) => (cur === index ? null : cur)) });
  }

  const signedIn = hydrated && Boolean(session);
  const left = Math.max(0, SNAPS_PER_DAY - (hydrated ? snapsUsedToday() : 0));

  return (
    <AppShell active="learn">
      <div className="mx-auto max-w-xl w-full px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4" data-testid="snap-page">
        <header className="flex flex-col gap-1">
          <p className="font-display font-extrabold text-xs uppercase tracking-wide text-adire">Snap and solve</p>
          <h1 className="font-display font-black text-2xl leading-tight">
            {stage.kind === "confirm"
              ? "Is this your question?"
              : stage.kind === "result"
                ? "Here's the working"
                : "Snap a question"}
          </h1>
          {(stage.kind === "pick" || stage.kind === "crop") && (
            <p className="text-sm font-bold text-ink/70">
              {stage.kind === "pick"
                ? "Stuck on homework? Take a photo of one maths question and see it worked out, step by step."
                : "Drag the box onto ONE question. Drag a corner to make it bigger or smaller."}
            </p>
          )}
        </header>

        {error && (
          <p role="alert" data-testid="snap-error" className="rounded-xl border-2 border-laterite bg-laterite/10 px-3 py-2 text-sm font-bold text-ink">
            {error}
          </p>
        )}

        {/* 1. Pick a photo */}
        {stage.kind === "pick" && !signedIn && hydrated && (
          <section className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-3" data-testid="snap-signin">
            <p className="font-bold text-sm text-ink">
              Sign in to use Snap and solve. It is free, and each account gets {SNAPS_PER_DAY} snaps a day.
            </p>
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="min-h-[48px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-5 py-2.5 font-display font-black text-base cursor-pointer"
            >
              Sign in
            </button>
          </section>
        )}

        {stage.kind === "pick" && signedIn && (
          <section className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-3">
            <input
              ref={cameraRef}
              id="snap-camera"
              name="snap-camera"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              data-testid="snap-camera-input"
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <input
              ref={galleryRef}
              id="snap-gallery"
              name="snap-gallery"
              type="file"
              accept="image/*"
              className="hidden"
              data-testid="snap-gallery-input"
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              data-testid="snap-take-photo"
              disabled={left === 0}
              onClick={() => cameraRef.current?.click()}
              className="min-h-[56px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-5 py-3 font-display font-black text-lg inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CameraIcon /> Take a photo
            </button>
            <button
              type="button"
              data-testid="snap-pick-gallery"
              disabled={left === 0}
              onClick={() => galleryRef.current?.click()}
              className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-5 py-2.5 font-display font-extrabold text-base cursor-pointer hover:bg-surface-soft disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Choose from gallery
            </button>
            <button
              type="button"
              data-testid="snap-type-instead"
              onClick={() => {
                setError(null);
                setStage({ kind: "confirm" });
              }}
              className="min-h-[40px] font-display font-extrabold text-sm text-adire underline cursor-pointer"
            >
              Type the question instead
            </button>
            <p className="text-xs font-bold text-ink/65" data-testid="snap-left">
              {left === 0
                ? "You've used today's snaps. Come back tomorrow, or type the question."
                : `${left} of ${SNAPS_PER_DAY} snaps left today.`}{" "}
              Tip: good light, page flat, one question in the box. We don&apos;t keep your photos.
            </p>
          </section>
        )}

        {/* 2. Crop */}
        {(stage.kind === "crop" || stage.kind === "reading") && (
          <section className="flex flex-col gap-3">
            <div className="relative">
              <SnapCrop src={stage.src} rect={rect} onChange={setRect} />
              {stage.kind === "reading" && (
                <div className="absolute inset-0 rounded-xl bg-ink/60 flex items-center justify-center">
                  <Busy text="Reading your question…" light />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={startOver}
                disabled={stage.kind === "reading"}
                className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-4 py-2 font-display font-extrabold text-sm cursor-pointer disabled:opacity-50"
              >
                Another photo
              </button>
              <button
                type="button"
                data-testid="snap-use-crop"
                onClick={() => void readCrop(stage.src)}
                disabled={stage.kind === "reading"}
                className="min-h-[48px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-4 py-2 font-display font-black text-sm cursor-pointer disabled:opacity-60"
              >
                Use this part
              </button>
            </div>
          </section>
        )}

        {/* 3. Check the typed question */}
        {(stage.kind === "confirm" || stage.kind === "solving") && (
          <section className="rounded-2xl border-2 border-line bg-surface p-4 flex flex-col gap-3" data-testid="snap-confirm">
            {question.trim() && (
              <div className="rounded-xl bg-surface-soft p-3 text-base font-bold text-ink whitespace-pre-line" data-testid="snap-question-preview">
                <MathText text={question} />
              </div>
            )}
            <label className="flex flex-col gap-1">
              <span className="text-xs font-extrabold text-ink/70">
                {question.trim() ? "Fix anything we read wrong:" : "Type the question:"}
              </span>
              <textarea
                id="snap-question"
                name="snap-question"
                data-testid="snap-question-input"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={4}
                maxLength={1200}
                disabled={stage.kind === "solving"}
                placeholder="e.g. Solve 2x + 7 = 19"
                className="rounded-xl border-2 border-line bg-surface px-3 py-2 font-mono text-sm text-ink"
              />
            </label>
            <label className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-ink/70">Class:</span>
              <select
                id="snap-class"
                name="snap-class"
                data-testid="snap-class"
                value={level}
                onChange={(e) => setLevel(e.target.value as ClassLevel)}
                disabled={stage.kind === "solving"}
                className="min-h-[40px] rounded-xl border-2 border-line bg-surface px-2 font-display font-extrabold text-sm text-ink"
              >
                {CLASS_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {CLASS_LEVEL_META[l].label}
                  </option>
                ))}
              </select>
            </label>
            {stage.kind === "solving" ? (
              <Busy text="Solving it twice to be sure…" />
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={startOver}
                  className="min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-4 py-2 font-display font-extrabold text-sm cursor-pointer"
                >
                  Start again
                </button>
                <button
                  type="button"
                  data-testid="snap-solve"
                  onClick={() => void solve()}
                  className="min-h-[48px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-4 py-2 font-display font-black text-sm cursor-pointer"
                >
                  Yes, solve it
                </button>
              </div>
            )}
          </section>
        )}

        {/* 4. Working + practice */}
        {stage.kind === "result" && (
          <>
            <div className="rounded-xl bg-surface-soft p-3 text-sm font-bold text-ink whitespace-pre-line">
              <MathText text={question} />
            </div>
            {stage.result.agreed ? (
              <>
                <p className="text-xs font-bold text-ink/60" data-testid="snap-checked">
                  {stage.result.parts.every((p) => p.agreed)
                    ? "Checked twice: both answers agree."
                    : "Checked twice. Parts where the two answers didn't match are marked for your teacher."}
                </p>
                {stage.result.parts.map((part, i) =>
                  part.agreed ? (
                    <div key={i} className="flex flex-col gap-2">
                      <ChalkboardWorking
                        testId="snap-working"
                        title={part.label ? `Part ${part.label}` : "On the board"}
                        promptText={part.label ? `${question} ${part.label}` : question}
                        steps={part.steps}
                        notes={part.why}
                        answer={part.answer}
                        board={part.table ? { kind: "table", headers: part.table.headers, rows: part.table.rows, layout: part.table.layout } : undefined}
                        highlightLastStep
                      />
                      <button
                        type="button"
                        data-testid="snap-read-aloud"
                        aria-pressed={speaking === i}
                        onClick={() => readAloud(i, part)}
                        className="self-start min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface px-3 py-1.5 font-display font-extrabold text-sm text-ink cursor-pointer hover:bg-surface-soft"
                      >
                        {speaking === i ? "Stop reading" : part.label ? `Read part ${part.label} to me` : "Read it to me"}
                      </button>
                    </div>
                  ) : (
                    <p
                      key={i}
                      data-testid="snap-part-unsure"
                      className="rounded-xl border-2 border-ankara bg-ankara/10 px-3 py-2 text-sm font-bold text-ink"
                    >
                      Part {part.label || "this"}: we got two different answers, so check this part with your teacher.
                    </p>
                  ),
                )}
              </>
            ) : (
              <TeacherCheck question={question} solvable={stage.result.solvable} />
            )}
            {stage.result.chapter ? <SnapPractice chapter={stage.result.chapter} /> : <NoChapter />}
            <button
              type="button"
              data-testid="snap-again"
              onClick={startOver}
              className="min-h-[52px] rounded-2xl border-b-4 border-b-danfo-lip bg-danfo text-ink px-5 py-2.5 font-display font-black text-base inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CameraIcon /> Snap another question
            </button>
          </>
        )}
      </div>
      {authOpen && <AccountAuthModal open defaultTab="signin" onClose={() => setAuthOpen(false)} />}
    </AppShell>
  );
}

function TeacherCheck({ question, solvable }: { question: string; solvable: boolean }) {
  return (
    <section data-testid="snap-teacher" className="rounded-2xl border-2 border-ankara bg-ankara/10 p-4 flex flex-col gap-2">
      <h2 className="font-display font-black text-lg leading-tight">Let&apos;s check this with your teacher</h2>
      <p className="text-sm font-bold text-ink/80">
        {solvable
          ? "We solved it twice and got two different answers, so we won't show you working we're not sure of. Ask your teacher, or check the question is typed exactly right and try again."
          : "This doesn't look like a maths question we can answer from what's written. Check it is typed exactly right, or ask your teacher."}
      </p>
      <a
        href={buildWhatsAppUrl(`Please can you help me with this maths question?\n\n${question}`)}
        target="_blank"
        rel="noopener noreferrer"
        className="self-start min-h-[44px] rounded-xl border-b-4 border-b-leaf-lip bg-leaf text-chalk px-4 py-2 font-display font-extrabold text-sm inline-flex items-center"
      >
        Send it to my teacher on WhatsApp
      </a>
    </section>
  );
}

function NoChapter() {
  return (
    <Link
      href="/past-questions"
      prefetch={false}
      className="min-h-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface px-3 py-2 font-display font-extrabold text-sm text-ink inline-flex items-center justify-center hover:bg-surface-soft"
    >
      Find more practice in the Question Bank
    </Link>
  );
}

function Busy({ text, light = false }: { text: string; light?: boolean }) {
  return (
    <p role="status" className={`flex items-center justify-center gap-2 font-display font-extrabold text-sm ${light ? "text-chalk" : "text-ink"}`}>
      <span className="w-5 h-5 rounded-full border-[3px] border-danfo border-t-transparent animate-spin" aria-hidden="true" />
      {text}
    </p>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </svg>
  );
}

