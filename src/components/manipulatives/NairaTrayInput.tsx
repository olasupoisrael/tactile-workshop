// src/components/manipulatives/NairaTrayInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import type { Language } from "@/lib/language-prefs";

const NOTE_CLASS: Record<number, string> = {
  50: "bg-leaf text-chalk",
  100: "bg-laterite text-chalk",
  200: "bg-adire text-chalk",
  500: "bg-ankara text-chalk",
  1000: "bg-danfo text-ink",
};

export function NairaTrayInput({
  denominations,
  lang,
  disabled,
  still,
  onSubmit,
}: {
  denominations: readonly number[];
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  onSubmit: (totalNaira: number) => void;
}) {
  const [notes, setNotes] = useState<number[]>([]);
  const total = notes.reduce((acc, n) => acc + n, 0);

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
      <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-xs font-bold uppercase text-ink">
            {lang === "pcm" ? "Your money tray" : "Your Naira tray"}
          </span>
          <span
            className="font-mono text-xl font-bold text-ink"
            data-testid="naira-tray-total"
          >
            ₦{total.toLocaleString("en-US")}
          </span>
        </div>

        <div className="min-h-[52px] border-2 border-dashed border-ink p-2 flex flex-wrap gap-1.5 items-center bg-chalk">
          {notes.length === 0 ? (
            <span className="font-mono text-xs text-ink opacity-70">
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
                aria-label={`Remove ₦${val}`}
                initial={still ? false : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRINGS.snap}
                className={`border-2 border-ink px-2.5 py-1 font-mono text-xs font-bold cursor-pointer ${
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {denominations.map((val) => (
          <motion.button
            key={val}
            type="button"
            disabled={disabled || notes.length >= 12}
            onClick={() => addNote(val)}
            whileTap={still ? undefined : { scale: 0.96 }}
            transition={SPRINGS.snap}
            data-testid={`note-${val}`}
            className={`border-2 border-ink py-2.5 px-3 font-mono text-sm font-bold cursor-pointer disabled:opacity-50 ${
              NOTE_CLASS[val] ?? "bg-danfo text-ink"
            }`}
          >
            +₦{val}
          </motion.button>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={disabled || notes.length === 0}
          onClick={() => setNotes([])}
          className="border-2 border-ink bg-chalk text-ink px-3 py-2 font-mono text-xs font-bold uppercase cursor-pointer disabled:opacity-40 hover:bg-ink hover:text-chalk"
        >
          {lang === "pcm" ? "Clear tray" : "Clear"}
        </button>
        <button
          type="button"
          disabled={disabled || total === 0}
          onClick={() => onSubmit(total)}
          data-testid="submit-answer"
          className="border-2 border-ink bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Pay Fare" : "Check Amount"}
        </button>
      </div>
    </div>
  );
}
