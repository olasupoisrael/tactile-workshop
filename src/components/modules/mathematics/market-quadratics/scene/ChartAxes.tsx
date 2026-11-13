"use client";

import { useMemo } from "react";
import { Line } from "@react-three/drei";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import type { MarketPreset } from "../market.presets";

interface ChartAxesProps {
  preset: MarketPreset;
}

/**
 * Renders the primary x = 0 and P(x) = 0 (break-even horizon) axes with
 * vernier caliper tick marks in Workshop Paper and Caliper Brass.
 */
export function ChartAxes({ preset }: ChartAxesProps) {
  const { xTicks, yTicks } = useMemo(() => {
    const xt: Array<[[number, number, number], [number, number, number]]> = [];
    const yt: Array<[[number, number, number], [number, number, number]]> = [];

    const maxPrice = Math.ceil(preset.priceMax);
    for (let x = 0; x <= maxPrice; x += 1) {
      const tickHalfHeight = x % 2 === 0 ? 1.8 : 0.9;
      xt.push([
        [x, -tickHalfHeight, 0.1],
        [x, tickHalfHeight, 0.1],
      ]);
    }

    for (let y = preset.yMin; y <= preset.yMax; y += 20) {
      if (y === 0) continue;
      yt.push([
        [-0.18, y, 0.1],
        [0.18, y, 0.1],
      ]);
    }

    return { xTicks: xt, yTicks: yt };
  }, [preset.priceMax, preset.yMax, preset.yMin]);

  return (
    <group name="chart-axes">
      {/* Break-Even Horizon Line P(x) = 0 */}
      <Line
        points={[
          [-0.8, 0, 0.05],
          [preset.priceMax + 0.8, 0, 0.05],
        ]}
        color={WORKSHOP_TOKENS.colors.brass}
        lineWidth={1.8}
        transparent
        opacity={0.75}
      />

      {/* Vertical Price Origin Axis x = 0 */}
      <Line
        points={[
          [0, preset.yMin - 6, 0.05],
          [0, preset.yMax + 8, 0.05],
        ]}
        color={WORKSHOP_TOKENS.colors.paper}
        lineWidth={1.6}
        transparent
        opacity={0.65}
      />

      {xTicks.map((pts, i) => (
        <Line
          key={`xt-${i}`}
          points={pts}
          color={WORKSHOP_TOKENS.colors.paper}
          lineWidth={1.2}
          transparent
          opacity={0.55}
        />
      ))}

      {yTicks.map((pts, i) => (
        <Line
          key={`yt-${i}`}
          points={pts}
          color={WORKSHOP_TOKENS.colors.paper}
          lineWidth={1.2}
          transparent
          opacity={0.55}
        />
      ))}
    </group>
  );
}
