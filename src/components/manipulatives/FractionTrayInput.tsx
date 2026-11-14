// src/components/manipulatives/FractionTrayInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import type { BilingualText } from "@/lib/curriculum/types";
import type { Language } from "@/lib/language-prefs";

export function FractionTrayInput({
  totalCells,
  columns,
  itemLabel,
  lang,
  disabled,
  still,
  onSubmit,
}: {
  totalCells: number;
  columns: number;
  itemLabel: BilingualText;
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  onSubmit: (shadedCount: number) => void;
}) {
  const [selected, setSelected] = useState<boolean[]>(() =>
    Array.from({ length: totalCells }, () => false),
  );
  const shadedCount = selected.filter(Boolean).length;

  function toggleCell(idx: number) {
    if (disabled) return;
    setSelected((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-fraction-tray">
      <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-mono text-xs font-bold uppercase text-ink">
            {lang === "pcm"
              ? `Tap ${itemLabel[lang]} slots`
              : `Tap ${itemLabel[lang]} pieces`}
          </span>
          <span
            className="font-mono text-lg font-bold text-ink"
            data-testid="fraction-count"
          >
            {shadedCount}/{totalCells}
          </span>
        </div>

        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {selected.map((on, idx) => (
            <motion.button
              key={idx}
              type="button"
              disabled={disabled}
              aria-pressed={on}
              aria-label={`${itemLabel[lang]} slot ${idx + 1}`}
              onClick={() => toggleCell(idx)}
              whileTap={still ? undefined : { scale: 0.93 }}
              transition={SPRINGS.snap}
              data-testid={`frac-cell-${idx}`}
              className={`h-14 border-2 border-ink font-mono text-xs font-bold cursor-pointer flex items-center justify-center ${
                on ? "bg-danfo text-ink" : "bg-chalk text-ink"
              }`}
            >
              {on ? "PACKED" : String(idx + 1)}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={disabled || shadedCount === 0}
          onClick={() => setSelected(Array.from({ length: totalCells }, () => false))}
          className="border-2 border-ink bg-chalk text-ink px-3 py-2 font-mono text-xs font-bold uppercase cursor-pointer disabled:opacity-40 hover:bg-ink hover:text-chalk"
        >
          {lang === "pcm" ? "Reset tray" : "Clear"}
        </button>
        <button
          type="button"
          disabled={disabled || shadedCount === 0}
          onClick={() => onSubmit(shadedCount)}
          data-testid="submit-answer"
          className="border-2 border-ink bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Check Tray" : "Check Fraction"}
        </button>
      </div>
    </div>
  );
}
