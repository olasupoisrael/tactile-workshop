"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Group, Mesh } from "three";
import type { Line2 } from "three-stdlib";
import type { MotionValue } from "motion/react";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import { computeRoots } from "@/lib/math/quadratic";
import { deriveMarketCoefficients } from "../market.model";
import type { MarketPreset } from "../market.presets";

interface BreakEvenRootsProps {
  preset: MarketPreset;
  sprungSpoilage: MotionValue<number>;
  sprungTransport: MotionValue<number>;
}

/**
 * Highlights Break-Even Roots (x1, x2) and the profitable caliper span
 * (sqrt(Delta) / a) in Caliper Brass (#E09F3E).
 */
export function BreakEvenRoots({
  preset,
  sprungSpoilage,
  sprungTransport,
}: BreakEvenRootsProps) {
  const groupRef = useRef<Group | null>(null);
  const root1Ref = useRef<Mesh | null>(null);
  const root2Ref = useRef<Mesh | null>(null);
  const spanLineRef = useRef<Line2 | null>(null);

  useFrame(() => {
    const coeffs = deriveMarketCoefficients(
      preset,
      sprungSpoilage.get(),
      sprungTransport.get(),
    );
    const roots = computeRoots(coeffs);

    if (!groupRef.current) return;

    if (roots.regime === "no-roots" || roots.x1 === null || roots.x2 === null) {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;
    const x1 = Math.max(0, Math.min(preset.priceMax, roots.x1));
    const x2 = Math.max(0, Math.min(preset.priceMax, roots.x2));

    if (root1Ref.current) {
      root1Ref.current.position.set(x1, 0, 0.35);
    }
    if (root2Ref.current) {
      root2Ref.current.position.set(x2, 0, 0.35);
    }
    if (spanLineRef.current) {
      spanLineRef.current.geometry.setPositions([
        x1,
        -4,
        0.3,
        x1,
        0,
        0.3,
        x2,
        0,
        0.3,
        x2,
        -4,
        0.3,
      ]);
    }
  });

  return (
    <group ref={groupRef} name="break-even-roots">
      <mesh ref={root1Ref} position={[4.03, 0, 0.35]}>
        <ringGeometry args={[0.12, 0.24, 24]} />
        <meshBasicMaterial color={WORKSHOP_TOKENS.colors.brass} />
      </mesh>

      <mesh ref={root2Ref} position={[11.5, 0, 0.35]}>
        <ringGeometry args={[0.12, 0.24, 24]} />
        <meshBasicMaterial color={WORKSHOP_TOKENS.colors.brass} />
      </mesh>

      <Line
        ref={spanLineRef}
        points={[
          [4.03, -4, 0.3],
          [4.03, 0, 0.3],
          [11.5, 0, 0.3],
          [11.5, -4, 0.3],
        ]}
        color={WORKSHOP_TOKENS.colors.brass}
        lineWidth={2.2}
      />
    </group>
  );
}
