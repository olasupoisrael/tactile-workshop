// src/config/motion.ts
// Spring constants carried over unchanged from the retired design-harness config,
// renamed by what they do in Cast v0.
export const SPRINGS = {
  /** Joint rotations between poses (was heavyDial). */
  pose: { type: "spring", stiffness: 280, damping: 26, mass: 1.2 },
  /** Mood swaps and pupil-creator option picks (was tactileToggle). */
  snap: { type: "spring", stiffness: 520, damping: 32, mass: 0.6 },
  /** Speech bubble and result panel (was drawerSlide). */
  panel: { type: "spring", stiffness: 340, damping: 34, mass: 1.0 },
} as const;
