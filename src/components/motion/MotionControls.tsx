// src/components/motion/MotionControls.tsx
// Global MotionConfig provider + header toggle button driven by cast.motion.v0.
"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig, motion } from "motion/react";
import { SPRINGS } from "@/config/motion";
import { useUiLanguage } from "@/lib/language-prefs";
import {
  setMotionPreference,
  useMotionPreference,
} from "@/lib/motion-prefs";

export function MotionPrefRoot({ children }: { children: ReactNode }) {
  const pref = useMotionPreference();
  const uiLang = useUiLanguage();

  useEffect(() => {
    document.documentElement.lang = uiLang;
  }, [uiLang]);

  return (
    <MotionConfig reducedMotion="never" skipAnimations={pref !== "on"}>
      {children}
    </MotionConfig>
  );
}

export function MotionToggle({ compact = false }: { compact?: boolean }) {
  const pref = useMotionPreference();
  const enabled = pref === "on";

  return (
    <button
      type="button"
      aria-pressed={enabled}
      data-testid="motion-toggle"
      onClick={() => setMotionPreference(enabled ? "reduced" : "on")}
      className={`border-2 border-ink font-mono text-xs font-bold uppercase cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-adire ${
        compact ? "px-2.5 py-1 sm:px-3 sm:py-1.5" : "px-3 py-1.5"
      } ${
        enabled
          ? "bg-leaf text-chalk hover:bg-ink hover:text-danfo"
          : "bg-chalk text-ink hover:bg-danfo"
      }`}
    >
      Motion: {enabled ? "On" : "Off"}
    </button>
  );
}
