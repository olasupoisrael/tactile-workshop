// src/components/session/ConceptPrimerModal.tsx
// Interactive "Learn Before You Test" Concept Guide drawer/modal:
// intuition, KaTeX formula, worked example, watch-out tip, and read-aloud.
"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { MathFormula, MathText } from "@/components/math/MathText";
import { SPRINGS } from "@/config/motion";
import type { ConceptPrimer } from "@/lib/curriculum/concept-primers";
import type { Language, UiLanguage } from "@/lib/language-prefs";
import { speakText, stopSpeech } from "@/lib/speech-prefs";
import { UI_COPY } from "@/lib/ui-copy";

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ConceptPrimerModal({
  open,
  primer,
  lang,
  uiLang,
  still,
  onClose,
}: {
  open: boolean;
  primer: ConceptPrimer;
  lang: Language;
  uiLang: UiLanguage;
  still: boolean;
  onClose: () => void;
}) {
  const isClient = useSyncExternalStore(subscribeNoop, getClientSnapshot, getServerSnapshot);
  const copy = UI_COPY[uiLang];
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopSpeech();
        setSpeaking(false);
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      stopSpeech();
    };
  }, [open, onClose]);

  function handleListen() {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }
    const script = [
      primer.title[lang],
      primer.bigIdea[lang],
      primer.workedExample.prompt,
      ...primer.workedExample.steps,
      `Watch out: ${primer.watchOut[lang]}`,
    ].join(". ");
    setSpeaking(true);
    speakText(script, { uiLang, onEnd: () => setSpeaking(false) });
  }

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="concept-primer-backdrop"
          initial={still ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={still ? undefined : { opacity: 0 }}
          transition={SPRINGS.snap}
          className="fixed inset-0 z-50 bg-ink/60 p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              stopSpeech();
              setSpeaking(false);
              onClose();
            }
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="concept-primer-title"
            data-testid="concept-primer-modal"
            initial={still ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={still ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={SPRINGS.panel}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink p-4 sm:p-6 flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-line pb-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="w-fit rounded-full border border-danfo-lip bg-danfo/30 text-ink px-2.5 py-0.5 font-display font-extrabold text-[11px]">
                  {primer.examBadge}
                </span>
                <h2
                  id="concept-primer-title"
                  className="font-display font-black text-lg sm:text-2xl leading-tight"
                >
                  {primer.title[lang]}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleListen}
                  aria-pressed={speaking}
                  className={`min-h-[44px] rounded-xl border-2 border-b-4 px-3 py-1.5 font-display font-extrabold text-xs cursor-pointer ${
                    speaking
                      ? "border-adire-lip bg-adire text-chalk"
                      : "border-danfo-lip bg-danfo text-ink hover:bg-ankara hover:border-ankara-lip"
                  }`}
                >
                  {speaking ? copy.stopListeningLabel : copy.listenLabel}
                </button>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setSpeaking(false);
                    onClose();
                  }}
                  aria-label="Close concept guide"
                  data-testid="concept-primer-close"
                  className="min-h-[44px] min-w-[44px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft text-ink font-display font-extrabold text-sm cursor-pointer hover:bg-danfo/25"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Big Idea */}
            <div className="rounded-2xl border-2 border-danfo-lip bg-danfo/15 p-3.5 flex flex-col gap-1">
              <span className="font-display font-extrabold text-xs text-ink/75">
                Why It Works
              </span>
              <p className="text-sm sm:text-base font-bold leading-snug">
                <MathText text={primer.bigIdea[lang]} />
              </p>
            </div>

            {/* Key Formula in KaTeX */}
            <div className="rounded-2xl border-2 border-adire-lip bg-adire text-chalk p-4 flex flex-col gap-2">
              <span className="font-display font-extrabold text-xs text-danfo">
                Key Formula / Rule
              </span>
              <div className="bg-surface text-ink rounded-xl border border-line px-3 py-3 text-center overflow-x-auto">
                <MathFormula latex={primer.formulaLatex} displayMode />
              </div>
            </div>

            {/* Worked Example */}
            <div className="rounded-2xl border-2 border-line bg-surface-soft p-3.5 flex flex-col gap-2">
              <span className="font-display font-extrabold text-xs text-adire">
                Worked Example
              </span>
              <p className="text-sm font-bold">
                <MathText text={primer.workedExample.prompt} />
              </p>
              <ol className="flex flex-col gap-1.5">
                {primer.workedExample.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className="w-5 h-5 rounded-full bg-leaf text-chalk font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-snug font-bold">
                      <MathText text={step} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Exam Watch-out */}
            <div className="rounded-2xl border-2 border-line border-l-8 border-l-laterite bg-surface-soft p-3.5 flex flex-col gap-0.5">
              <span className="font-display font-extrabold text-xs text-laterite">
                Common Exam Trap to Avoid
              </span>
              <p className="text-sm font-bold">
                <MathText text={primer.watchOut[lang]} />
              </p>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  setSpeaking(false);
                  onClose();
                }}
                className="min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2 font-display font-extrabold text-sm cursor-pointer hover:bg-adire hover:border-adire-lip"
              >
                Got it — Back to Question
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
