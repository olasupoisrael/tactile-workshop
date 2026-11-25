// src/components/manipulatives/BalanceScaleInput.tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { MathText } from "@/components/math/MathText";
import { SPRINGS } from "@/config/motion";
import { v } from "@/config/palette";
import type { Language } from "@/lib/language-prefs";
import {
  InputFeedbackBadge,
  useManipulativeFeedback,
  type InputFeedbackState,
} from "./useManipulativeFeedback";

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
  feedback,
  submitLabel,
  hideSubmitButton = false,
  onDraftChange,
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
  feedback?: InputFeedbackState;
  submitLabel?: string;
  hideSubmitButton?: boolean;
  onDraftChange?: (guess: number) => void;
  onSubmit: (guess: number) => void;
}) {
  const [guess, setGuess] = useState<number>(startGuess);
  const { scope, status, reduced, containerToneClass } = useManipulativeFeedback(
    feedback,
    still,
  );
  const leftWeight = coeffLeft * guess + fixedLeft;
  const diff = leftWeight - fixedRight;
  const tiltDeg = diff === 0 ? 0 : Math.max(-13, Math.min(13, -diff * 1.6));
  const isLevel = diff === 0;
  const fixedStr = fixedLeft >= 0 ? `+ ${fixedLeft}` : `− ${Math.abs(fixedLeft)}`;
  const balanceStatusLabel = isLevel
    ? lang === "pcm"
      ? "LEVEL!"
      : "BALANCED"
    : diff > 0
      ? lang === "pcm"
        ? "LEFT HEAVY"
        : "LEFT TOO HEAVY"
      : lang === "pcm"
        ? "RIGHT HEAVY"
        : "LEFT TOO LIGHT";

  function adjust(delta: number) {
    if (disabled) return;
    const next = Math.max(minGuess, Math.min(maxGuess, guess + delta));
    setGuess(next);
    onDraftChange?.(next);
  }

  function handleSpinKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      adjust(-step);
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      adjust(step);
    } else if (e.key === "PageDown") {
      e.preventDefault();
      adjust(-step * 5);
    } else if (e.key === "PageUp") {
      e.preventDefault();
      adjust(step * 5);
    } else if (e.key === "Home") {
      e.preventDefault();
      setGuess(minGuess);
      onDraftChange?.(minGuess);
    } else if (e.key === "End") {
      e.preventDefault();
      setGuess(maxGuess);
      onDraftChange?.(maxGuess);
    }
  }

  return (
    <div className="flex flex-col gap-3" data-testid="manip-balance-scale">
      {/* Interactive SVG balance scale */}
      <div
        ref={scope}
        className={`rounded-2xl border-2 border-b-4 p-3 sm:p-3.5 flex flex-col gap-2.5 ${containerToneClass}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs font-bold">
          <span className="rounded-lg border border-line-strong bg-surface px-2.5 py-1">
            LEFT: {coeffLeft === 1 ? "" : `${coeffLeft}×`}
            {guess} {fixedStr} = {leftWeight}
          </span>
          <span
            className={`rounded-full border-2 px-2.5 py-0.5 text-[11px] inline-flex items-center gap-1 ${isLevel
              ? "border-leaf-lip bg-leaf text-chalk"
              : "border-danfo-lip bg-danfo text-ink border-dashed"
              }`}
          >
            <span aria-hidden="true">{isLevel ? "✓" : diff > 0 ? "▼" : "▲"}</span>
            <span>{balanceStatusLabel}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className="rounded-lg border border-adire-lip bg-adire text-chalk px-2.5 py-1">
              RIGHT: {fixedRight}
            </span>
            <InputFeedbackBadge status={status} still={reduced} />
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {variableLabel} = {guess}
          {unit ? ` ${unit}` : ""}; left pan {leftWeight}, right pan {fixedRight}, {balanceStatusLabel}
        </p>

        <svg
          viewBox="0 0 300 122"
          className="w-full max-w-sm mx-auto h-28 select-none"
          role="img"
          aria-label={`Balance scale showing ${leftWeight} against ${fixedRight}`}
        >
          {/* Base & Fulcrum */}
          <rect x="115" y="104" width="70" height="9" rx="4" fill={v("ink")} />
          <polygon points="150,58 134,104 166,104" fill={v("ink")} />

          {/* Tilting beam */}
          <motion.g
            animate={{ rotate: tiltDeg }}
            transition={reduced ? { duration: 0 } : SPRINGS.pose}
            style={{ originX: "150px", originY: "58px" }}
          >
            <rect x="38" y="54" width="224" height="7" rx="3" fill={v("ink")} />
            {/* Left pan */}
            <line x1="56" y1="61" x2="46" y2="86" stroke={v("ink")} strokeWidth={2.5} />
            <line x1="56" y1="61" x2="66" y2="86" stroke={v("ink")} strokeWidth={2.5} />
            <rect
              x="24"
              y="70"
              width="64"
              height="26"
              rx="8"
              fill={isLevel ? v("leaf") : v("danfo")}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <text
              x="56"
              y="87"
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
              height="26"
              rx="8"
              fill={v("adire")}
              stroke={v("ink")}
              strokeWidth={2.5}
            />
            <text
              x="244"
              y="87"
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
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 pt-1">
          <motion.button
            type="button"
            disabled={disabled || guess <= minGuess}
            onClick={() => adjust(-step)}
            whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
            transition={SPRINGS.snap}
            data-testid="balance-dec"
            className="min-w-[48px] min-h-[48px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink font-mono text-xl font-bold cursor-pointer disabled:opacity-40 hover:bg-danfo/25 shrink-0"
            aria-label={`Decrease ${variableLabel}`}
          >
            −
          </motion.button>
          <div
            role="spinbutton"
            tabIndex={disabled ? -1 : 0}
            aria-label={`Adjust ${variableLabel}${unit ? ` in ${unit}` : ""}`}
            aria-valuenow={guess}
            aria-valuemin={minGuess}
            aria-valuemax={maxGuess}
            aria-valuetext={`${variableLabel} = ${guess}${unit ? ` ${unit}` : ""}, left pan ${leftWeight}, right pan ${fixedRight}, ${balanceStatusLabel}`}
            onKeyDown={handleSpinKeyDown}
            className="min-h-[48px] min-w-0 flex-1 max-w-[164px] rounded-xl border-2 border-adire-lip border-b-4 bg-adire text-chalk px-3 py-2 font-mono text-base font-bold flex items-center justify-center text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire"
          >
            {variableLabel} = {guess}
            {unit ? (
              <>
                {" "}
                <MathText text={unit} />
              </>
            ) : (
              ""
            )}
          </div>
          <motion.button
            type="button"
            disabled={disabled || guess >= maxGuess}
            onClick={() => adjust(step)}
            whileTap={reduced ? undefined : { scale: 0.94, y: 1 }}
            transition={SPRINGS.snap}
            data-testid="balance-inc"
            className="min-w-[48px] min-h-[48px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface text-ink font-mono text-xl font-bold cursor-pointer disabled:opacity-40 hover:bg-danfo/25 shrink-0"
            aria-label={`Increase ${variableLabel}`}
          >
            +
          </motion.button>
        </div>
      </div>

      {!hideSubmitButton && (
        <div className="flex justify-end">
          <motion.button
            type="button"
            disabled={disabled}
            onClick={() => onSubmit(guess)}
            whileTap={reduced ? undefined : { scale: 0.96, y: 1 }}
            transition={SPRINGS.snap}
            data-testid="submit-answer"
            className="w-full sm:w-auto min-w-[140px] min-h-[48px] rounded-2xl border-2 border-leaf-lip border-b-4 bg-leaf text-chalk px-6 py-2 font-display font-extrabold text-base cursor-pointer disabled:opacity-40 hover:bg-adire hover:border-adire-lip"
          >
            {submitLabel ?? (lang === "pcm" ? "Lock Balance" : "Check Balance")}
          </motion.button>
        </div>
      )}
    </div>
  );
}
