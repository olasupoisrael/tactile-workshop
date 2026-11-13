"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import type { Line2 } from "three-stdlib";
import type { MotionValue } from "motion/react";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import {
  computeRoots,
  evaluateQuadratic,
  sampleParabolaIntoBuffer,
} from "@/lib/math/quadratic";
import { deriveMarketCoefficients } from "../market.model";
import type { MarketPreset } from "../market.presets";

const SAMPLE_COUNT = 256;
const PROFITABLE_SAMPLE_COUNT = 128;

interface ProfitCurveProps {
  preset: MarketPreset;
  sprungSpoilage: MotionValue<number>;
  sprungTransport: MotionValue<number>;
}

/**
 * High-precision 256-sample quadratic parabola rendered via Line2.
 * Updates its Float32Array vertex positions in-place inside useFrame so zero
 * React re-renders or buffer allocations occur during 60fps spring transitions.
 */
export function ProfitCurve({
  preset,
  sprungSpoilage,
  sprungTransport,
}: ProfitCurveProps) {
  const fullCurveRef = useRef<Line2 | null>(null);
  const profitArchRef = useRef<Line2 | null>(null);

  const fullBufferRef = useRef<Float32Array>(
    new Float32Array(SAMPLE_COUNT * 3),
  );
  const profitBufferRef = useRef<Float32Array>(
    new Float32Array(PROFITABLE_SAMPLE_COUNT * 3),
  );

  const initialPoints = useMemo(() => {
    const tempBuffer = new Float32Array(SAMPLE_COUNT * 3);
    const coeffs = deriveMarketCoefficients(
      preset,
      preset.defaultSpoilage,
      preset.defaultTransport,
    );
    sampleParabolaIntoBuffer(
      coeffs,
      0,
      preset.priceMax,
      preset.yMin - 10,
      preset.yMax + 15,
      tempBuffer,
      0.2,
    );
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < SAMPLE_COUNT; i++) {
      pts.push([
        tempBuffer[i * 3],
        tempBuffer[i * 3 + 1],
        tempBuffer[i * 3 + 2],
      ]);
    }
    return pts;
  }, [preset]);

  const initialProfitPoints = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < PROFITABLE_SAMPLE_COUNT; i++) {
      pts.push([0, 0, 0.25]);
    }
    return pts;
  }, []);

  useFrame(() => {
    const s = sprungSpoilage.get();
    const t = sprungTransport.get();
    const coeffs = deriveMarketCoefficients(preset, s, t);
    const fullBuffer = fullBufferRef.current;
    const profitBuffer = profitBufferRef.current;

    sampleParabolaIntoBuffer(
      coeffs,
      0,
      preset.priceMax,
      preset.yMin - 10,
      preset.yMax + 15,
      fullBuffer,
      0.2,
    );

    if (fullCurveRef.current) {
      fullCurveRef.current.geometry.setPositions(fullBuffer);
    }

    const roots = computeRoots(coeffs);
    if (
      profitArchRef.current &&
      roots.regime === "two-roots" &&
      roots.x1 !== null &&
      roots.x2 !== null
    ) {
      const xStart = Math.max(0, roots.x1);
      const xEnd = Math.min(preset.priceMax, roots.x2);
      const span = Math.max(0, xEnd - xStart);

      for (let i = 0; i < PROFITABLE_SAMPLE_COUNT; i++) {
        const ratio = i / (PROFITABLE_SAMPLE_COUNT - 1);
        const x = xStart + ratio * span;
        const y = Math.max(0, evaluateQuadratic(coeffs, x));
        profitBuffer[i * 3] = x;
        profitBuffer[i * 3 + 1] = y;
        profitBuffer[i * 3 + 2] = 0.28;
      }
      profitArchRef.current.geometry.setPositions(profitBuffer);
      profitArchRef.current.visible = span > 0.01;
    } else if (profitArchRef.current) {
      profitArchRef.current.visible = false;
    }
  });

  return (
    <group name="profit-parabola">
      {/* Full Parabola Trajectory in Workshop Paper */}
      <Line
        ref={fullCurveRef}
        points={initialPoints}
        color={WORKSHOP_TOKENS.colors.paper}
        lineWidth={2.5}
        transparent
        opacity={0.85}
      />

      {/* Profitable Zone Arch in Patina Copper */}
      <Line
        ref={profitArchRef}
        points={initialProfitPoints}
        color={WORKSHOP_TOKENS.colors.patina}
        lineWidth={4}
      />
    </group>
  );
}
