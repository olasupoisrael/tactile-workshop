// src/components/manipulatives/NairaTrayInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import type { Language } from "@/lib/language-prefs";
import {
  InputFeedbackBadge,
  useManipulativeFeedback,
  type InputFeedbackState,
} from "./useManipulativeFeedback";

const NOTE_CLASS: Record<number, string> = {
  50: "bg-leaf text-chalk",
  100: "bg-laterite text-chalk",
  200: "bg-adire text-chalk",
  500: "bg-ankara text-ink",
  1000: "bg-danfo text-ink",
};

export function NairaTrayInput({
  denominations,
  lang,
  disabled,
  still,
  feedback,
  onSubmit,
}: {
  denominations: readonly number[];
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  feedback?: InputFeedbackState;
  onSubmit: (totalNaira: number) => void;
}) {
  const [notes, setNotes] = useState<number[]>([]);
  const total = notes.reduce((acc, n) => acc + n, 0);
  const { scope, status, reduced, containerToneClass } = useManipulativeFeedback(
    feedback,
    still,
  );

  function addNote(val: number) {
    if (disabled || notes.length >= 12) return;
    setNotes((prev) => [...prev, val]);
  }

  function removeNote(idx: number) {
    if (disabled) return;
    setNotes((prev) => prev.filter((_, i) => i !== idx));
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-naira-tray">
      {/* Tray showing assembled Naira notes */}
      <div
        ref={scope}
        className={`rounded-2xl border-2 border-b-4 p-3 sm:p-3.5 flex flex-col gap-2.5 ${containerToneClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold uppercase text-ink">
            {lang === "pcm" ? "Your money tray" : "Your Naira tray"}
          </span>
          <div className="flex items-center gap-2">
            <span
              className="rounded-lg border-2 border-ink bg-danfo text-ink px-2.5 py-0.5 font-mono text-lg font-bold"
              data-testid="naira-tray-total"
            >
              ₦{total.toLocaleString("en-US")}
            </span>
            <InputFeedbackBadge status={status} still={reduced} />
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          Naira tray total: {total} naira using {notes.length} notes
        </p>

        <div className="min-h-[58px] rounded-xl border-2 border-dashed border-ink p-2.5 flex flex-wrap gap-2 items-center bg-chalk">
          {notes.length === 0 ? (
            <span className="font-mono text-xs text-ink/75">
              {lang === "pcm"
                ? "Tap notes below to drop dem here"
                : "Tap notes below to add them here"}
            </span>
          ) : (
            notes.map((val, idx) => (
              <motion.button
                key={`${val}-${idx}`}
                type="button"
                disabled={disabled}
                onClick={() => removeNote(idx)}
                aria-label={`Remove ₦${val} note from tray`}
                initial={reduced ? false : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={reduced ? undefined : { scale: 0.94 }}
                transition={SPRINGS.snap}
                className={`min-w-[44px] min-h-[44px] rounded-xl border-2 border-ink border-b-4 px-3 py-1.5 font-mono text-xs font-bold cursor-pointer ${
                  NOTE_CLASS[val] ?? "bg-danfo text-ink"
                }`}
              >
                ₦{val} ×
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Denomination buttons */}
      <div
        role="group"
        aria-label="Add Nigerian Naira notes"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5"
      >
        {denominations.map((val) => (
          <motion.button
            key={val}
            type="button"
            disabled={disabled || notes.length >= 12}
            onClick={() => addNote(val)}
            aria-label={`Add ₦${val} note to tray`}
            whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
            transition={SPRINGS.snap}
            data-testid={`note-${val}`}
            className={`min-w-[44px] min-h-[48px] rounded-xl border-2 border-ink border-b-4 py-2.5 px-3 font-mono text-sm font-bold cursor-pointer disabled:opacity-50 ${
              NOTE_CLASS[val] ?? "bg-danfo text-ink"
            }`}
          >
            +₦{val}
          </motion.button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <motion.button
          type="button"
          disabled={disabled || notes.length === 0}
          onClick={() => setNotes([])}
          whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[46px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2 font-mono text-xs font-bold uppercase cursor-pointer disabled:opacity-40 hover:bg-ink hover:text-chalk"
        >
          {lang === "pcm" ? "Clear tray" : "Clear"}
        </motion.button>
        <motion.button
          type="button"
          disabled={disabled || total === 0}
          onClick={() => onSubmit(total)}
          whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          data-testid="submit-answer"
          className="min-w-[44px] min-h-[46px] rounded-xl border-2 border-ink border-b-4 bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Pay Fare" : "Check Amount"}
        </motion.button>
      </div>
    </div>
  );
}
