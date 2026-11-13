"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group } from "three";
import type { Line2 } from "three-stdlib";
import type { MotionValue } from "motion/react";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import { evaluateQuadratic } from "@/lib/math/quadratic";
import { deriveMarketCoefficients } from "../market.model";
import type { MarketPreset } from "../market.presets";

interface PriceCaliperProps {
  preset: MarketPreset;
  sprungPrice: MotionValue<number>;
  sprungSpoilage: MotionValue<number>;
  sprungTransport: MotionValue<number>;
}

/**
 * Student-controlled Vernier Caliper jaw at (x, P(x)) rendered in
 * Laterite Orange (#D95D39). Moves instantaneously along the curve as the
 * Unit Selling Price slider is manipulated.
 */
export function PriceCaliper({
  preset,
  sprungPrice,
  sprungSpoilage,
  sprungTransport,
}: PriceCaliperProps) {
  const headRef = useRef<Group | null>(null);
  const stemRef = useRef<Line2 | null>(null);

  useFrame(() => {
    const x = sprungPrice.get();
    const coeffs = deriveMarketCoefficients(
      preset,
      sprungSpoilage.get(),
      sprungTransport.get(),
    );
    const rawY = evaluateQuadratic(coeffs, x);
    const y = Math.max(preset.yMin - 8, Math.min(preset.yMax + 12, rawY));

    if (headRef.current) {
      headRef.current.position.set(x, y, 0.5);
    }

    if (stemRef.current) {
      stemRef.current.geometry.setPositions([x, 0, 0.35, x, y, 0.35]);
    }
  });

  return (
    <group name="price-caliper">
      {/* Vertical Vernier Stem from Break-Even Axis to P(x) */}
      <Line
        ref={stemRef}
        points={[
          [7.75, 0, 0.35],
          [7.75, 69.68, 0.35],
        ]}
        color={WORKSHOP_TOKENS.colors.laterite}
        lineWidth={2.5}
      />

      {/* Laterite Caliper Crosshair Jaw at (x, P(x)) */}
      <group ref={headRef} position={[7.75, 69.68, 0.5]}>
        <mesh>
          <ringGeometry args={[0.14, 0.28, 24]} />
          <meshBasicMaterial color={WORKSHOP_TOKENS.colors.laterite} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.07, 16]} />
          <meshBasicMaterial color={WORKSHOP_TOKENS.colors.paper} />
        </mesh>
      </group>
    </group>
  );
}
