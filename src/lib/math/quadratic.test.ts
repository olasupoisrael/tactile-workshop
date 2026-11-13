import { describe, expect, it } from "vitest";
import {
  computeDiscriminant,
  computeRoots,
  computeVertex,
  evaluateQuadratic,
  sampleParabolaIntoBuffer,
} from "./quadratic";
import {
  computeMarketTelemetry,
  deriveMarketCoefficients,
} from "@/components/modules/mathematics/market-quadratics/market.model";
import { MARKET_PRESETS } from "@/components/modules/mathematics/market-quadratics/market.presets";

describe("Quadratic Engine & Street Market Optimization Model", () => {
  const tomatoes = MARKET_PRESETS.tomatoes;

  it("matches Oracle Case A (Tomatoes default: s = 0.15, T = 20)", () => {
    const coeffs = deriveMarketCoefficients(tomatoes, 0.15, 20);
    expect(coeffs.a).toBeCloseTo(5, 4);
    expect(coeffs.b).toBeCloseTo(77.647, 2);
    expect(coeffs.c).toBeCloseTo(231.765, 2);

    const vertex = computeVertex(coeffs);
    const roots = computeRoots(coeffs);

    expect(vertex.h).toBeCloseTo(7.765, 2);
    expect(vertex.kMax).toBeCloseTo(69.69, 2);
    expect(computeDiscriminant(coeffs)).toBeCloseTo(1393.8, 1);
    expect(roots.discriminant).toBeCloseTo(1393.8, 1);
    expect(roots.regime).toBe("two-roots");
    expect(roots.x1).not.toBeNull();
    expect(roots.x2).not.toBeNull();
    expect(roots.x1!).toBeCloseTo(4.031, 2);
    expect(roots.x2!).toBeCloseTo(11.498, 2);
  });

  it("matches Oracle Case B (Transport increase: s = 0.15, T = 60) and preserves vertex h invariant", () => {
    const caseA = computeMarketTelemetry(tomatoes, 7.75, 0.15, 20);
    const caseB = computeMarketTelemetry(tomatoes, 7.75, 0.15, 60);

    // Invariant: Changing T shifts the parabola vertically without moving best price h
    expect(caseB.vertex.h).toBeCloseTo(caseA.vertex.h, 5);
    expect(caseB.vertex.h).toBeCloseTo(7.765, 2);

    // Max profit drops by exactly delta T = 40
    expect(caseA.vertex.kMax - caseB.vertex.kMax).toBeCloseTo(40, 4);
    expect(caseB.vertex.kMax).toBeCloseTo(29.69, 2);

    expect(caseB.roots.discriminant).toBeCloseTo(593.8, 1);
    expect(caseB.roots.x1!).toBeCloseTo(5.328, 2);
    expect(caseB.roots.x2!).toBeCloseTo(10.202, 2);
  });

  it("matches Oracle Case C (High spoilage + transport: s = 0.55, T = 40 -> Delta < 0, no break-even)", () => {
    const caseC = computeMarketTelemetry(tomatoes, 7.75, 0.55, 40);

    expect(caseC.vertex.h).toBeCloseTo(9.333, 2);
    expect(caseC.vertex.kMax).toBeCloseTo(-4.44, 2);
    expect(caseC.roots.discriminant).toBeCloseTo(-88.9, 1);
    expect(caseC.roots.regime).toBe("no-roots");
    expect(caseC.roots.x1).toBeNull();
    expect(caseC.roots.x2).toBeNull();
    expect(caseC.crates.counts.sold).toBe(0);
  });

  it("shifts vertex right and down when spoilage rate s increases", () => {
    const lowSpoilage = computeMarketTelemetry(tomatoes, 7.75, 0.1, 20);
    const highSpoilage = computeMarketTelemetry(tomatoes, 7.75, 0.35, 20);

    expect(highSpoilage.vertex.h).toBeGreaterThan(lowSpoilage.vertex.h);
    expect(highSpoilage.vertex.kMax).toBeLessThan(lowSpoilage.vertex.kMax);
  });

  it("leaves parabola coefficients, roots, and vertex invariant when sweeping price x", () => {
    const tLow = computeMarketTelemetry(tomatoes, 4.0, 0.15, 20);
    const tOpt = computeMarketTelemetry(tomatoes, 7.75, 0.15, 20);
    const tHigh = computeMarketTelemetry(tomatoes, 11.5, 0.15, 20);

    expect(tLow.vertex.h).toBeCloseTo(tOpt.vertex.h, 6);
    expect(tHigh.vertex.kMax).toBeCloseTo(tOpt.vertex.kMax, 6);
    expect(tLow.roots.x1).toBeCloseTo(tHigh.roots.x1!, 6);

    expect(tLow.currentProfit).toBeCloseTo(
      evaluateQuadratic(tOpt.coeffs, 4.0),
      5,
    );
    expect(tOpt.currentProfit).toBeCloseTo(
      evaluateQuadratic(tOpt.coeffs, 7.75),
      5,
    );
    expect(tHigh.currentProfit).toBeCloseTo(
      evaluateQuadratic(tOpt.coeffs, 11.5),
      5,
    );
  });

  it("populates 24 crate states and samples parabola into pre-allocated Float32Array without reallocation", () => {
    const telemetry = computeMarketTelemetry(tomatoes, 7.75, 0.15, 20);
    expect(telemetry.crates.crateStates).toHaveLength(24);
    expect(telemetry.crates.counts.sold).toBeGreaterThan(0);
    expect(telemetry.crates.counts.breakeven).toBeGreaterThan(0);
    expect(telemetry.crates.counts.spoiled).toBeGreaterThan(0);

    const buffer = new Float32Array(256 * 3);
    sampleParabolaIntoBuffer(telemetry.coeffs, 0, 12, -60, 90, buffer);
    expect(buffer[0]).toBeCloseTo(0, 5);
    expect(buffer[(256 - 1) * 3]).toBeCloseTo(12, 5);
  });
});
