// src/components/manipulatives/FractionTrayInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import type { BilingualText } from "@/lib/curriculum/types";
import type { Language } from "@/lib/language-prefs";
import {
  InputFeedbackBadge,
  useManipulativeFeedback,
  type InputFeedbackState,
} from "./useManipulativeFeedback";

export function FractionTrayInput({
  totalCells,
  columns,
  itemLabel,
  lang,
  disabled,
  still,
  feedback,
  submitLabel,
  hideSubmitButton = false,
  onDraftChange,
  onSubmit,
}: {
  totalCells: number;
  columns: number;
  itemLabel: BilingualText;
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  feedback?: InputFeedbackState;
  submitLabel?: string;
  hideSubmitButton?: boolean;
  onDraftChange?: (shadedCount: number | null) => void;
  onSubmit: (shadedCount: number) => void;
}) {
  const [selected, setSelected] = useState<boolean[]>(() =>
    Array.from({ length: totalCells }, () => false),
  );
  const shadedCount = selected.filter(Boolean).length;
  const { scope, status, reduced, containerToneClass } = useManipulativeFeedback(
    feedback,
    still,
  );
  // Keep cells >=44px wide at 360px viewport by capping mobile columns at 5.
  const gridCols = Math.max(1, Math.min(columns, 5));

  function toggleCell(idx: number) {
    if (disabled) return;
    const next = selected.map((v, i) => (i === idx ? !v : v));
    setSelected(next);
    const count = next.filter(Boolean).length;
    onDraftChange?.(count > 0 ? count : null);
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-fraction-tray">
      <div
        ref={scope}
        className={`rounded-2xl border-2 border-b-4 p-3 sm:p-3.5 flex flex-col gap-3 ${containerToneClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display font-extrabold text-xs text-ink/75">
            {lang === "pcm"
              ? `Tap ${itemLabel[lang]} slots`
              : `Tap ${itemLabel[lang]} pieces`}
          </span>
          <div className="flex items-center gap-2">
            <span
              className="rounded-xl border-2 border-danfo-lip bg-danfo text-ink px-3 py-0.5 font-mono text-base font-bold"
              data-testid="fraction-count"
            >
              {shadedCount}/{totalCells}
            </span>
            <InputFeedbackBadge status={status} still={reduced} />
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {shadedCount} of {totalCells} {itemLabel[lang]} pieces selected
        </p>

        <div
          role="group"
          aria-label={`Select ${itemLabel[lang]} pieces (${shadedCount} of ${totalCells} selected)`}
          className="grid gap-1.5 sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
        >
          {selected.map((on, idx) => (
            <motion.button
              key={idx}
              type="button"
              disabled={disabled}
              aria-pressed={on}
              aria-label={`${itemLabel[lang]} piece ${idx + 1} of ${totalCells}`}
              onClick={() => toggleCell(idx)}
              whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
              transition={SPRINGS.snap}
              data-testid={`frac-cell-${idx}`}
              className={`min-w-[44px] min-h-[52px] rounded-xl border-2 border-b-4 font-mono text-xs font-bold cursor-pointer flex flex-col items-center justify-center gap-0.5 ${on
                ? status === "correct"
                  ? "border-leaf-lip bg-leaf text-chalk"
                  : "border-danfo-lip bg-danfo text-ink"
                : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/25"
                }`}
            >
              {on ? (
                <svg
                  viewBox="0 0 16 16"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5 L6.5 12 L13 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <span>{idx + 1}</span>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <motion.button
          type="button"
          disabled={disabled || shadedCount === 0}
          onClick={() => {
            setSelected(Array.from({ length: totalCells }, () => false));
            onDraftChange?.(null);
          }}
          whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
          transition={SPRINGS.snap}
          className="min-w-[44px] min-h-[48px] rounded-2xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink px-4 py-2 font-display font-extrabold text-xs cursor-pointer disabled:opacity-40 hover:bg-danfo/20"
        >
          {lang === "pcm" ? "Reset tray" : "Clear"}
        </motion.button>
        {!hideSubmitButton && (
          <motion.button
            type="button"
            disabled={disabled || shadedCount === 0}
            onClick={() => onSubmit(shadedCount)}
            whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
            transition={SPRINGS.snap}
            data-testid="submit-answer"
            className="min-w-[140px] min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2 font-display font-extrabold text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:border-adire-lip"
          >
            {submitLabel ?? (lang === "pcm" ? "Check Tray" : "Check Fraction")}
          </motion.button>
        )}
      </div>
    </div>
  );
}
