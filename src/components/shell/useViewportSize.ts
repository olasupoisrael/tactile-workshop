"use client";

import { useEffect, useState, type RefObject } from "react";
import type { WorldBounds2D } from "./shell.types";

export interface ViewportSize {
  width: number;
  height: number;
}

/**
 * Observes a viewport container element and returns its current pixel dimensions
 * for aligning DOM/SVG caliper overlays with the orthographic Three.js scene.
 */
export function useViewportSize(
  containerRef: RefObject<HTMLElement | null>,
): ViewportSize {
  const [size, setSize] = useState<ViewportSize>({ width: 960, height: 640 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef]);

  return size;
}

/**
 * Maps a point (x, y) in chart/world coordinates into normalized [0..1] viewport
 * percentages matching the orthographic camera framing.
 */
export function worldToViewportPercent(
  x: number,
  y: number,
  bounds: WorldBounds2D,
): { leftPct: number; topPct: number } {
  const xSpan = Math.max(1e-6, bounds.xMax - bounds.xMin);
  const ySpan = Math.max(1e-6, bounds.yMax - bounds.yMin);

  const leftPct = ((x - bounds.xMin) / xSpan) * 100;
  const topPct = (1 - (y - bounds.yMin) / ySpan) * 100;

  return {
    leftPct: Math.max(2, Math.min(98, leftPct)),
    topPct: Math.max(2, Math.min(98, topPct)),
  };
}
