"use client";

import { InstrumentDeck } from "./InstrumentDeck";
import { ShellViewport } from "./ShellViewport";
import type { DeconstructorShellProps } from "./shell.types";

/**
 * Golden Component Archetype Two — The Deconstructor Split-Screen Sandbox.
 *
 * Allocates 70% of the screen to the interactive React Three Fiber simulation
 * viewport (Blueprint Indigo #14213D) and 30% to the Cast Iron (#1E1F22) and
 * Workshop Paper (#F4EFE6) instrument deck. Completely decoupled from subject
 * state so Mathematics, Physics, and Chemistry modules can plug into it.
 */
export function DeconstructorShell({
  subject,
  title,
  curriculumRef,
  currencySymbol,
  siteBadge,
  camera,
  worldBounds,
  physics = false,
  scene,
  overlay,
  deck,
}: DeconstructorShellProps) {
  return (
    <div
      data-testid="deconstructor-shell"
      data-subject={subject}
      className="w-full min-h-screen lg:h-screen lg:max-h-screen grid grid-cols-1 lg:grid-cols-[7fr_3fr] bg-paper text-cast-iron wk-heavy-frame overflow-x-hidden lg:overflow-hidden"
    >
      <ShellViewport
        subject={subject}
        title={title}
        curriculumRef={curriculumRef}
        currencySymbol={currencySymbol}
        siteBadge={siteBadge}
        camera={camera}
        worldBounds={worldBounds}
        physics={physics}
        scene={scene}
        overlay={overlay}
      />

      <InstrumentDeck
        subject={subject}
        title={title}
        curriculumRef={curriculumRef}
      >
        {deck}
      </InstrumentDeck>
    </div>
  );
}
