"use client";

import { useEffect } from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { MECHANICAL_SPRINGS } from "@/config/design-harness.config";

export interface SpringSliderProps {
  id: string;
  testId: string;
  label: string;
  textbookSymbol?: string;
  curriculumMode?: boolean;
  min: number;
  max: number;
  step: number;
  value: number;
  onValueChange: (nextValue: number) => void;
  formatValue: (val: number) => string;
  accentTone?: "laterite" | "brass" | "patina";
  helperText?: string;
}

const ACCENT_BG_CLASS: Record<
  NonNullable<SpringSliderProps["accentTone"]>,
  string
> = {
  laterite: "bg-laterite",
  brass: "bg-brass",
  patina: "bg-patina",
};

const ACCENT_BORDER_CLASS: Record<
  NonNullable<SpringSliderProps["accentTone"]>,
  string
> = {
  laterite: "border-laterite",
  brass: "border-brass",
  patina: "border-patina",
};

/**
 * Tactile workshop slider combining Radix UI Slider accessibility/keyboard
 * primitives with a Motion-sprung vernier carriage driven by
 * MECHANICAL_SPRINGS.heavyDial (zero CSS transitions).
 */
export function SpringSlider({
  id,
  testId,
  label,
  textbookSymbol,
  curriculumMode = false,
  min,
  max,
  step,
  value,
  onValueChange,
  formatValue,
  accentTone = "laterite",
  helperText,
}: SpringSliderProps) {
  const prefersReducedMotion = useReducedMotion();
  const span = Math.max(1e-6, max - min);
  const targetRatio = Math.max(0, Math.min(1, (value - min) / span));

  const sprungRatio = useMotionValue(targetRatio);

  useEffect(() => {
    const nextRatio = Math.max(0, Math.min(1, (value - min) / span));
    if (prefersReducedMotion) {
      sprungRatio.set(nextRatio);
      return;
    }
    const controls = animate(
      sprungRatio,
      nextRatio,
      MECHANICAL_SPRINGS.heavyDial,
    );
    return () => controls.stop();
  }, [value, min, span, prefersReducedMotion, sprungRatio]);

  const carriageLeft = useTransform(sprungRatio, (r) => `${r * 100}%`);
  const fillWidth = useTransform(
    sprungRatio,
    (r) => `${Math.max(0, Math.min(100, r * 100))}%`,
  );

  return (
    <div
      data-testid={`${testId}-container`}
      className="p-2.5 bg-paper border border-cast-iron/20 rounded-panel space-y-2"
    >
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-bold uppercase tracking-wider text-cast-iron flex items-center gap-1.5"
        >
          <span>{label}</span>
          {curriculumMode && textbookSymbol ? (
            <span
              data-testid={`${testId}-symbol`}
              className="px-1.5 py-0.5 bg-cast-iron text-brass font-mono text-[10px] rounded-panel"
            >
              {textbookSymbol}
            </span>
          ) : null}
        </label>

        <output
           htmlFor={id}
          data-testid={`${testId}-output`}
          data-value={value.toFixed(4)}
          className="font-mono text-xs font-bold text-cast-iron bg-cast-iron/10 px-2 py-0.5 rounded-panel tabular-nums"
        >
          {formatValue(value)}
        </output>
      </div>

      {/* Mechanical Vernier Track & Sprung Carriage */}
      <div className="relative py-2 flex items-center">
        {/* Caliper Ruler Tick Marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-3 flex justify-between px-0.5"
        >
          {Array.from({ length: 11 }).map((_, idx) => (
            <span
              key={idx}
              className={`w-px ${
                idx % 5 === 0
                  ? "h-3 bg-cast-iron/45"
                  : "h-1.5 my-auto bg-cast-iron/25"
              }`}
            />
          ))}
        </div>

        <SliderPrimitive.Root
          id={id}
          data-testid={testId}
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={(vals) => {
            if (typeof vals[0] === "number") {
              onValueChange(vals[0]);
            }
          }}
          className="relative flex items-center select-none touch-none w-full h-6 cursor-pointer"
        >
          <SliderPrimitive.Track className="relative h-2 w-full grow bg-cast-iron/15 border border-cast-iron/30 rounded-control overflow-visible">
            {/* Sprung fill bar */}
            <motion.div
              style={{ width: fillWidth }}
              className={`absolute inset-y-0 left-0 rounded-control ${ACCENT_BG_CLASS[accentTone]}`}
            />
            <SliderPrimitive.Range className="sr-only" />
          </SliderPrimitive.Track>

          {/* Transparent Radix Thumb handles focus, ARIA, keyboard & pointer events */}
          <SliderPrimitive.Thumb
            data-testid={`${testId}-thumb`}
            aria-label={label}
            className="block w-6 h-6 opacity-0 focus:outline-none cursor-grab active:cursor-grabbing"
          />
        </SliderPrimitive.Root>

        {/* Visible Motion-Sprung Mechanical Vernier Carriage */}
        <motion.div
          data-testid={`${testId}-carriage`}
          aria-hidden="true"
          style={{ left: carriageLeft }}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-6 bg-paper border-2 ${ACCENT_BORDER_CLASS[accentTone]} rounded-control flex flex-col items-center justify-center gap-0.5`}
        >
          <span className="w-2 h-0.5 bg-cast-iron/60" />
          <span className={`w-2 h-1 ${ACCENT_BG_CLASS[accentTone]}`} />
          <span className="w-2 h-0.5 bg-cast-iron/60" />
        </motion.div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-cast-iron/70 tabular-nums">
        <span>{formatValue(min)}</span>
        {helperText ? (
          <span className="truncate px-1 text-cast-iron/80">{helperText}</span>
        ) : null}
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
}
