"use client";

import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import type { WorldBounds2D } from "./shell.types";

interface BlueprintGridProps {
  bounds?: WorldBounds2D;
}

const DEFAULT_BOUNDS: WorldBounds2D = {
  xMin: -2,
  xMax: 14,
  yMin: -80,
  yMax: 110,
};

/**
 * Architectural blueprint grid rendered inside the R3F viewport using
 * Workshop Paper lines on Blueprint Indigo.
 */
export function BlueprintGrid({ bounds = DEFAULT_BOUNDS }: BlueprintGridProps) {
  const { minorVertical, majorVertical, minorHorizontal, majorHorizontal } =
    useMemo(() => {
      const minV: Array<[[number, number, number], [number, number, number]]> = [];
      const majV: Array<[[number, number, number], [number, number, number]]> = [];
      const minH: Array<[[number, number, number], [number, number, number]]> = [];
      const majH: Array<[[number, number, number], [number, number, number]]> = [];

      const xStart = Math.floor(bounds.xMin);
      const xEnd = Math.ceil(bounds.xMax);
      for (let x = xStart; x <= xEnd; x += 1) {
        const seg: [[number, number, number], [number, number, number]] = [
          [x, bounds.yMin, -0.5],
          [x, bounds.yMax, -0.5],
        ];
        if (x % 2 === 0) {
          majV.push(seg);
        } else {
          minV.push(seg);
        }
      }

      const yStep = 10;
      const yStart = Math.floor(bounds.yMin / yStep) * yStep;
      const yEnd = Math.ceil(bounds.yMax / yStep) * yStep;
      for (let y = yStart; y <= yEnd; y += yStep) {
        const seg: [[number, number, number], [number, number, number]] = [
          [bounds.xMin, y, -0.5],
          [bounds.xMax, y, -0.5],
        ];
        if (y % 20 === 0) {
          majH.push(seg);
        } else {
          minH.push(seg);
        }
      }

      return {
        minorVertical: minV,
        majorVertical: majV,
        minorHorizontal: minH,
        majorHorizontal: majH,
      };
    }, [bounds.xMax, bounds.xMin, bounds.yMax, bounds.yMin]);

  return (
    <group name="blueprint-grid">
      {minorVertical.map((pts, idx) => (
        <Line
          key={`mv-${idx}`}
          points={pts}
          color={WORKSHOP_TOKENS.colors.paper}
          transparent
          opacity={0.07}
          lineWidth={1}
        />
      ))}
      {minorHorizontal.map((pts, idx) => (
        <Line
          key={`mh-${idx}`}
          points={pts}
          color={WORKSHOP_TOKENS.colors.paper}
          transparent
          opacity={0.07}
          lineWidth={1}
        />
      ))}
      {majorVertical.map((pts, idx) => (
        <Line
          key={`MjV-${idx}`}
          points={pts}
          color={WORKSHOP_TOKENS.colors.paper}
          transparent
          opacity={0.15}
          lineWidth={1}
        />
      ))}
      {majorHorizontal.map((pts, idx) => (
        <Line
          key={`MjH-${idx}`}
          points={pts}
          color={WORKSHOP_TOKENS.colors.paper}
          transparent
          opacity={0.15}
          lineWidth={1}
        />
      ))}
    </group>
  );
}
