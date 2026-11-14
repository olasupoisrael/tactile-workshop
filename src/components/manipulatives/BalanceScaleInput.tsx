// src/components/manipulatives/BalanceScaleInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import { v } from "@/config/palette";
import type { Language } from "@/lib/language-prefs";

export function BalanceScaleInput({
  coeffLeft,
  fixedLeft,
  variableLabel,
  fixedRight,
  startGuess,
  minGuess,
  maxGuess,
  step,
  unit,
  lang,
  disabled,
  still,
  onSubmit,
}: {
  coeffLeft: number;
  fixedLeft: number;
  variableLabel: string;
  fixedRight: number;
  startGuess: number;
  minGuess: number;
  maxGuess: number;
  step: number;
  unit?: string;
  lang: Language;
  disabled?: boolean;
  still?: boolean;
  onSubmit: (guess: number) => void;
}) {
  const [guess, setGuess] = useState<number>(startGuess);
  const leftWeight = coeffLeft * guess + fixedLeft;
  const diff = leftWeight - fixedRight;
  const tiltDeg = diff === 0 ? 0 : Math.max(-13, Math.min(13, -diff * 1.6));
  const isLevel = diff === 0;

  function adjust(delta: number) {
    if (disabled) return;
    setGuess((prev) => Math.max(minGuess, Math.min(maxGuess, prev + delta)));
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-balance-scale">
      {/* Interactive SVG balance scale */}
      <div className="border-2 border-ink bg-chalk p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between font-mono text-xs font-bold">
          <span>
            LEFT: {coeffLeft === 1 ? "" : `${coeffLeft}×`}
            {guess} + {fixedLeft} = {leftWeight}
          </span>
          <span className={isLevel ? "bg-leaf text-chalk px-2 py-0.5" : "bg-danfo text-ink px-2 py-0.5"}>
            {isLevel
              ? lang === "pcm"
                ? "LEVEL!"
                : "BALANCED"
              : diff > 0
                ? lang === "pcm"
                  ? "LEFT HEAVY"
                  : "LEFT TOO HEAVY"
                : lang === "pcm"
                  ? "RIGHT HEAVY"
                  : "LEFT TOO LIGHT"}
          </span>
          <span>RIGHT: {fixedRight}</span>
        </div>

        <svg
          viewBox="0 0 300 120"
          className="w-full max-w-sm mx-auto h-28 select-none"
          role="img"
          aria-label={`Balance scale showing ${leftWeight} against ${fixedRight}`}
        >
          {/* Base & Fulcrum */}
          <rect x="115" y="104" width="70" height="8" fill={v("ink")} />
          <polygon points="150,58 134,104 166,104" fill={v("ink")} />

          {/* Tilting beam */}
          <motion.g
            animate={{ rotate: tiltDeg }}
            transition={still ? { duration: 0 } : SPRINGS.pose}
            style={{ originX: "150px", originY: "58px" }}
          >
            <rect x="38" y="54" width="224" height="7" fill={v("ink")} />
            {/* Left pan */}
            <line x1="56" y1="61" x2="46" y2="86" stroke={v("ink")} strokeWidth={2.5} />
            <line x1="56" y1="61" x2="66" y2="86" stroke={v("ink")} strokeWidth={2.5} />
            <rect
              x="24"
              y="70"
              width="64"
              height="24"
              fill={isLevel ? v("leaf") : v("danfo")}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <text
              x="56"
              y="86"
              textAnchor="middle"
              fill={isLevel ? v("chalk") : v("ink")}
              fontSize="12"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {leftWeight}
            </text>

            {/* Right pan */}
            <line x1="244" y1="61" x2="234" y2="86" stroke={v("ink")} strokeWidth={2.5} />
            <line x1="244" y1="61" x2="254" y2="86" stroke={v("ink")} strokeWidth={2.5} />
            <rect
              x="212"
              y="70"
              width="64"
              height="24"
              fill={v("adire")}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <text
              x="244"
              y="86"
              textAnchor="middle"
              fill={v("chalk")}
              fontSize="12"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {fixedRight}
            </text>
          </motion.g>
        </svg>

        {/* Stepper controls for variable value */}
        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={disabled || guess <= minGuess}
            onClick={() => adjust(-step)}
            data-testid="balance-dec"
            className="border-2 border-ink bg-chalk text-ink w-11 h-11 font-mono text-xl font-bold cursor-pointer disabled:opacity-40 hover:bg-danfo"
            aria-label={`Decrease ${variableLabel}`}
          >
            −
          </button>
          <div className="border-2 border-ink bg-ink text-danfo px-4 py-2 font-mono text-base font-bold min-w-[116px] text-center">
            {variableLabel} = {guess}
            {unit ? ` ${unit}` : ""}
          </div>
          <button
            type="button"
            disabled={disabled || guess >= maxGuess}
            onClick={() => adjust(step)}
            data-testid="balance-inc"
            className="border-2 border-ink bg-chalk text-ink w-11 h-11 font-mono text-xl font-bold cursor-pointer disabled:opacity-40 hover:bg-danfo"
            aria-label={`Increase ${variableLabel}`}
          >
            +
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSubmit(guess)}
          data-testid="submit-answer"
          className="border-2 border-ink bg-ink text-danfo px-5 py-2 font-display text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:text-chalk"
        >
          {lang === "pcm" ? "Lock Balance" : "Check Balance"}
        </button>
      </div>
    </div>
  );
}
