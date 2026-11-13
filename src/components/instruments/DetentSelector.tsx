"use client";

import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { motion } from "motion/react";
import { MECHANICAL_SPRINGS } from "@/config/design-harness.config";

export interface DetentOption<T extends string> {
  id: T;
  label: string;
  sublabel: string;
}

interface DetentSelectorProps<T extends string> {
  value: T;
  options: DetentOption<T>[];
  onValueChange: (next: T) => void;
  testId?: string;
}

/**
 * Mechanical rotary/detent selector using @radix-ui/react-toggle-group and
 * MECHANICAL_SPRINGS.tactileToggle for switching produce stall presets.
 */
export function DetentSelector<T extends string>({
  value,
  options,
  onValueChange,
  testId = "preset-selector",
}: DetentSelectorProps<T>) {
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as T);
      }}
      data-testid={testId}
      aria-label="Select Market Commodity Preset"
      className="grid grid-cols-2 gap-1.5 p-1 bg-cast-iron/10 border border-cast-iron/25 rounded-control"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <ToggleGroupPrimitive.Item
            key={opt.id}
            value={opt.id}
            data-testid={`${testId}-${opt.id}`}
            className={`relative px-2.5 py-1.5 text-left rounded-panel cursor-pointer overflow-hidden ${
              active ? "text-paper" : "text-cast-iron hover:bg-cast-iron/5"
            }`}
          >
            {active ? (
              <motion.span
                layoutId={`${testId}-active-pill`}
                transition={MECHANICAL_SPRINGS.tactileToggle}
                className="absolute inset-0 bg-cast-iron rounded-panel"
              />
            ) : null}
            <span className="relative z-10 block font-mono text-[11px] font-bold uppercase tracking-wider">
              {opt.label}
            </span>
            <span
              className={`relative z-10 block font-mono text-[10px] truncate ${
                active ? "text-brass" : "text-cast-iron/70"
              }`}
            >
              {opt.sublabel}
            </span>
          </ToggleGroupPrimitive.Item>
        );
      })}
    </ToggleGroupPrimitive.Root>
  );
}
