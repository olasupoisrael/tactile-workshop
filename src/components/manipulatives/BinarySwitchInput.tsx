// src/components/manipulatives/BinarySwitchInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import type { Language } from "@/lib/language-prefs";

export function BinarySwitchInput({
  bits,
  lang,
  disabled,
  still,
  onSubmit,
}: {
  bits: readonly number[];
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  onSubmit: (decimalValue: number) => void;
}) {
  const [onFlags, setOnFlags] = useState<boolean[]>(() =>
    bits.map(() => false),
  );

  const decimalValue = bits.reduce(
    (sum, weight, idx) => (onFlags[idx] ? sum + weight : sum),
    0,
  );
  const binaryString = onFlags.map((flag) => (flag ? "1" : "0")).join("");

  function toggleBit(idx: number) {
    if (disabled) return;
    setOnFlags((prev) => prev.map((f, i) => (i === idx ? !f : f)));
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-binary-switches">
      <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs font-bold">
          <span>
            BASE-2:{" "}
            <strong className="text-base">{binaryString}₂</strong>
          </span>
          <span className="bg-ink text-danfo px-2 py-0.5 text-sm">
            = {decimalValue} W
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {bits.map((weight, idx) => {
            const isOn = onFlags[idx]!;
            return (
              <motion.button
                key={weight}
                type="button"
                disabled={disabled}
                aria-pressed={isOn}
                onClick={() => toggleBit(idx)}
                whileTap={still ? undefined : { scale: 0.94 }}
                transition={SPRINGS.snap}
                data-testid={`bin-bit-${weight}`}
                className={`border-2 border-ink py-3 px-1 flex flex-col items-center gap-1 cursor-pointer ${
                  isOn ? "bg-leaf text-chalk" : "bg-chalk text-ink"
                }`}
              >
                <span className="font-mono text-xl font-bold leading-none">
                  {isOn ? "1" : "0"}
                </span>
                <span className="font-mono text-[11px] font-bold uppercase">
                  {weight} W
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={disabled || decimalValue === 0}
          onClick={() => setOnFlags(bits.map(() => false))}
          className="border-2 border-ink bg-chalk text-ink px-3 py-2 font-mono text-xs font-bold uppercase cursor-pointer disabled:opacity-40 hover:bg-ink hover:text-chalk"
        >
          {lang === "pcm" ? "Reset switches" : "Reset"}
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSubmit(decimalValue)}
          data-testid="submit-answer"
          className="border-2 border-ink bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Power Bus" : "Check Switches"}
        </button>
      </div>
    </div>
  );
}
