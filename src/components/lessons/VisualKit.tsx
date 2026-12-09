// src/components/lessons/VisualKit.tsx
// Small building blocks shared by every "See it first" picture: a labelled
// slider, the stage a picture sits on, a one-line note and outlined SVG text.
"use client";

import { useId, type ReactNode } from "react";
import { v } from "@/config/palette";

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  testId,
  left,
  right,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
  testId: string;
  left?: string;
  right?: string;
}) {
  const id = useId();
  return (
    <div className="w-full max-w-[420px] flex flex-col gap-1">
      <label htmlFor={id} className="font-display font-extrabold text-xs text-ink">
        {label}
      </label>
      <input
        id={id}
        name={testId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        data-testid={testId}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-8 accent-adire cursor-pointer"
      />
      {(left || right) && (
        <div className="flex justify-between text-[11px] font-bold text-ink/55">
          <span>{left}</span>
          <span>{right}</span>
        </div>
      )}
    </div>
  );
}

export function Stage({ children, testId }: { children: ReactNode; testId: string }) {
  return (
    <div data-testid={testId} className="rounded-2xl border-2 border-line bg-surface-soft p-2.5 flex flex-col items-center gap-2">
      {children}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="w-full max-w-[420px] text-sm text-ink/85 leading-snug">{children}</p>;
}

export function SvgText({ x, y, children, size = 12.5, anchor = "middle" }: { x: number; y: number; children: ReactNode; size?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <text
      x={Math.round(x * 10) / 10}
      y={Math.round(y * 10) / 10}
      textAnchor={anchor}
      dominantBaseline="central"
      className="font-mono font-bold"
      fontSize={size}
      fill={v("ink")}
      stroke={v("chalk")}
      strokeWidth={3.5}
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}


/** Live values under a picture. Each row wraps on a narrow phone instead of overflowing. */
export function Readout({ rows, testId }: { rows: readonly (readonly [string, string])[]; testId?: string }) {
  return (
    <div data-testid={testId} className="w-full max-w-[420px] flex flex-col gap-0.5 text-sm" aria-live="polite">
      {rows.map(([k, val]) => (
        <p key={k} className="flex flex-wrap gap-x-2 leading-snug">
          <span className="font-bold text-ink/65">{k}</span>
          <span className="font-mono font-bold text-ink break-words min-w-0">{val}</span>
        </p>
      ))}
    </div>
  );
}

/** Two or three buttons that pick one mode of a picture. */
export function Choice<T extends string>({
  options,
  value,
  onChange,
  testId,
  label,
}: {
  options: readonly { id: T; text: string }[];
  value: T;
  onChange: (id: T) => void;
  testId: string;
  label: string;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          data-testid={`${testId}-${o.id}`}
          onClick={() => onChange(o.id)}
          className={`min-h-[40px] rounded-xl border-2 border-b-4 px-3 font-display font-extrabold text-xs cursor-pointer ${
            o.id === value ? "border-adire-lip bg-adire text-chalk" : "border-line border-b-line-strong bg-surface text-ink hover:bg-danfo/20"
          }`}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}
