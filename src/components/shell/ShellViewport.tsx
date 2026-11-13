"use client";

import dynamic from "next/dynamic";
import type React from "react";
import type { CameraPreset, Subject, WorldBounds2D } from "./shell.types";

const DynamicViewportCanvas = dynamic(() => import("./ViewportCanvas"), {
  ssr: false,
  loading: () => (
    <div
      data-testid="viewport-loading"
      className="w-full h-full flex items-center justify-center bg-blueprint text-paper/70 font-mono text-xs uppercase tracking-widest"
    >
      CALIBRATING BLUEPRINT VIEWPORT // 60FPS DEMAND LOOP...
    </div>
  ),
});

interface ShellViewportProps {
  subject: Subject;
  title: string;
  curriculumRef?: string;
  currencySymbol?: string;
  siteBadge?: string;
  camera: CameraPreset;
  worldBounds?: WorldBounds2D;
  physics?: boolean;
  scene: React.ReactNode;
  overlay?: React.ReactNode;
}

/**
 * 70% Blueprint Indigo simulation viewport hosting the lazy-loaded R3F canvas,
 * mechanical corner vernier marks, header telemetry bar, and DOM/SVG overlays.
 */
export function ShellViewport({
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
}: ShellViewportProps) {
  return (
    <section
      data-testid="shell-viewport"
      data-subject={subject}
      aria-label={`${title} Simulation Viewport`}
      className="relative w-full h-full min-h-[62svh] lg:min-h-0 bg-blueprint text-paper wk-blueprint-surface overflow-hidden flex flex-col justify-between"
    >
      {/* Top Blueprint Header Telemetry Strip */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-blueprint/90 border-b border-paper/15 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            data-testid="shell-subject-badge"
            className="px-2 py-0.5 bg-laterite text-paper font-mono text-[11px] font-bold uppercase tracking-widest rounded-panel"
          >
            {subject}
          </span>
          {siteBadge ? (
            <span className="px-2 py-0.5 bg-cast-iron/80 text-brass border border-brass/40 font-mono text-[11px] uppercase tracking-wider rounded-panel">
              {siteBadge}
            </span>
          ) : null}
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-paper uppercase">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] text-paper/80 tabular-nums">
          {curriculumRef ? (
            <span
              data-testid="shell-curriculum-ref"
              className="hidden sm:inline-block px-2 py-0.5 bg-cast-iron/70 border border-paper/15 rounded-panel"
            >
              {curriculumRef}
            </span>
          ) : null}
          {currencySymbol ? (
            <span
              data-testid="shell-currency-badge"
              className="px-2 py-0.5 bg-cast-iron/80 text-patina border border-patina/40 rounded-panel font-semibold"
            >
              LOCALE: {currencySymbol}
            </span>
          ) : null}
        </div>
      </header>

      {/* Main R3F Canvas + Layered Caliper & Crate Telemetry Overlay */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          <DynamicViewportCanvas
            camera={camera}
            worldBounds={worldBounds}
            physics={physics}
          >
            {scene}
          </DynamicViewportCanvas>
        </div>

        {/* Corner Vernier Caliper Registration Marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 z-10 border border-paper/10"
        >
          <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-brass/70" />
          <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-brass/70" />
          <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-brass/70" />
          <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-brass/70" />
        </div>

        {overlay ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between">
            {overlay}
          </div>
        ) : null}
      </div>
    </section>
  );
}
