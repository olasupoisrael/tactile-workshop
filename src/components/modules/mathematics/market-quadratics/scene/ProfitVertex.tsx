"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group } from "three";
import type { Line2 } from "three-stdlib";
import type { MotionValue } from "motion/react";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import { computeVertex } from "@/lib/math/quadratic";
import { deriveMarketCoefficients } from "../market.model";
import type { MarketPreset } from "../market.presets";

interface ProfitVertexProps {
  preset: MarketPreset;
  sprungSpoilage: MotionValue<number>;
  sprungTransport: MotionValue<number>;
}

/**
 * Renders the Maximum Profit Vertex (h, kMax) crosshair and axis-of-symmetry
 * leader lines in Patina Copper (#2A9D8F).
 */
export function ProfitVertex({
  preset,
  sprungSpoilage,
  sprungTransport,
}: ProfitVertexProps) {
  const markerRef = useRef<Group | null>(null);
  const verticalLeaderRef = useRef<Line2 | null>(null);
  const horizontalLeaderRef = useRef<Line2 | null>(null);

  useFrame(() => {
    const coeffs = deriveMarketCoefficients(
      preset,
      sprungSpoilage.get(),
      sprungTransport.get(),
    );
    const { h, kMax } = computeVertex(coeffs);
    const clampedY = Math.max(preset.yMin, Math.min(preset.yMax + 10, kMax));

    if (markerRef.current) {
      markerRef.current.position.set(h, clampedY, 0.4);
    }

    if (verticalLeaderRef.current) {
      verticalLeaderRef.current.geometry.setPositions([
        h,
        preset.yMin,
        0.15,
        h,
        clampedY,
        0.15,
      ]);
    }

    if (horizontalLeaderRef.current) {
      horizontalLeaderRef.current.geometry.setPositions([
        0,
        clampedY,
        0.15,
        h,
        clampedY,
        0.15,
      ]);
    }
  });

  return (
    <group name="profit-vertex">
      {/* Vertical Axis of Symmetry x = h */}
      <Line
        ref={verticalLeaderRef}
        points={[
          [7.76, preset.yMin, 0.15],
          [7.76, 69.69, 0.15],
        ]}
        color={WORKSHOP_TOKENS.colors.patina}
        lineWidth={1.5}
        transparent
        opacity={0.65}
      />

      {/* Horizontal Leader to Profit Axis y = kMax */}
      <Line
        ref={horizontalLeaderRef}
        points={[
          [0, 69.69, 0.15],
          [7.76, 69.69, 0.15],
        ]}
        color={WORKSHOP_TOKENS.colors.patina}
        lineWidth={1.5}
        transparent
        opacity={0.65}
      />

      {/* Patina Diamond Target at Vertex (h, kMax) */}
      <group ref={markerRef} position={[7.76, 69.69, 0.4]}>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <ringGeometry args={[0.16, 0.3, 4]} />
          <meshBasicMaterial color={WORKSHOP_TOKENS.colors.patina} />
        </mesh>
      </group>
    </group>
  );
}
