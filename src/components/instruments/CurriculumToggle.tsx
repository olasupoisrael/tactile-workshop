"use client";

import { useEffect } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { MECHANICAL_SPRINGS } from "@/config/design-harness.config";

interface CurriculumToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  testId?: string;
}

/**
 * Tactile toggle switch built on @radix-ui/react-switch and driven by
 * MECHANICAL_SPRINGS.tactileToggle. Maps local market intuition to formal
 * textbook quadratic equations.
 */
export function CurriculumToggle({
  checked,
  onCheckedChange,
  testId = "toggle-curriculum",
}: CurriculumToggleProps) {
  const prefersReducedMotion = useReducedMotion();
  const progress = useMotionValue(checked ? 1 : 0);

  useEffect(() => {
    const target = checked ? 1 : 0;
    if (prefersReducedMotion) {
      progress.set(target);
      return;
    }
    const controls = animate(
      progress,
      target,
      MECHANICAL_SPRINGS.tactileToggle,
    );
    return () => controls.stop();
  }, [checked, prefersReducedMotion, progress]);

  const knobX = useTransform(progress, [0, 1], [2, 22]);

  return (
    <div className="flex items-center justify-between gap-3 p-2.5 bg-cast-iron text-paper border border-cast-iron rounded-panel">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-brass font-bold">
            TEACHER LENS
          </span>
          <span
            data-testid={`${testId}-state`}
            className={`font-mono text-[10px] px-1.5 py-0.5 rounded-panel font-bold uppercase ${
              checked
                ? "bg-patina text-paper"
                : "bg-paper/15 text-paper/80"
            }`}
          >
            {checked ? "TEXTBOOK ALGEBRA" : "STREET MARKET"}
          </span>
        </div>
        <p className="text-[11px] text-paper/80 leading-tight">
          Map stall variables to P(x) = −ax² + bx − c
        </p>
      </div>

      <SwitchPrimitive.Root
        id={testId}
        data-testid={testId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label="Teacher Curriculum Toggle"
        className={`relative w-12 h-6 rounded-control border cursor-pointer shrink-0 ${
          checked
            ? "bg-laterite border-paper/40"
            : "bg-blueprint border-paper/30"
        }`}
      >
        <SwitchPrimitive.Thumb asChild>
          <motion.span
            data-testid={`${testId}-knob`}
            style={{ x: knobX }}
            className="block w-5 h-4 bg-paper border border-cast-iron rounded-panel"
          />
        </SwitchPrimitive.Thumb>
      </SwitchPrimitive.Root>
    </div>
  );
}
