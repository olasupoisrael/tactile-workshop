import {
  computeRoots,
  computeVertex,
  evaluateQuadratic,
  type QuadraticCoeffs,
  type QuadraticRoots,
  type QuadraticVertex,
} from "@/lib/math/quadratic";
import type { MarketPreset } from "./market.presets";

export type CrateStatus = "sold" | "breakeven" | "spoiled" | "unsold";

export interface CrateBreakdown {
  /** Customer demand q(x) = max(0, D0 - k*x) in physical baskets */
  demandBaskets: number;
  /** Gross baskets procured q(x) / (1 - s) to satisfy demand after rot */
  grossStockBaskets: number;
  /** Baskets lost to daily rot */
  spoiledBaskets: number;
  /** Baskets sold that cover wholesale + transport cost (Break-Even Brass) */
  breakEvenBaskets: number;
  /** Baskets sold beyond break-even that generate net profit (Patina Copper) */
  netProfitSoldBaskets: number;
  /** Discrete crate states for the 24-crate SVG telemetry strip */
  crateStates: CrateStatus[];
  /** Counts of discrete crates in the strip */
  counts: {
    sold: number;
    breakeven: number;
    spoiled: number;
    unsold: number;
  };
}

export interface MarketTelemetry {
  coeffs: QuadraticCoeffs;
  vertex: QuadraticVertex;
  roots: QuadraticRoots;
  /** Profit P(x) at the currently selected unit selling price x */
  currentProfit: number;
  /** Effective unit procurement cost u / (1 - s) */
  effectiveUnitCost: number;
  /** Daily gross revenue x * q(x) */
  dailyRevenue: number;
  /** Daily total cost (u / (1 - s)) * q(x) + T */
  dailyTotalCost: number;
  /** Physical basket & crate breakdown */
  crates: CrateBreakdown;
}

/**
 * Maps local street-market variables (preset demand D0, k, wholesale cost u,
 * daily spoilage rate s, and transport cost T) to standard textbook quadratic
 * coefficients P(x) = -a*x^2 + b*x - c:
 *
 *   a = k
 *   b = D0 + (k * u) / (1 - s)
 *   c = (D0 * u) / (1 - s) + T
 */
export function deriveMarketCoefficients(
  preset: MarketPreset,
  spoilageRate: number,
  transportCost: number,
): QuadraticCoeffs {
  const clampedSpoilage = Math.max(0, Math.min(0.95, spoilageRate));
  const oneMinusS = Math.max(0.05, 1 - clampedSpoilage);

  const a = preset.k;
  const b = preset.D0 + (preset.k * preset.u) / oneMinusS;
  const c = (preset.D0 * preset.u) / oneMinusS + transportCost;

  return { a, b, c };
}

/**
 * Computes complete mathematical and physical stall telemetry for a given
 * preset and slider combination (price x, spoilage s, transport T).
 */
export function computeMarketTelemetry(
  preset: MarketPreset,
  price: number,
  spoilageRate: number,
  transportCost: number,
): MarketTelemetry {
  const clampedSpoilage = Math.max(0, Math.min(0.95, spoilageRate));
  const oneMinusS = Math.max(0.05, 1 - clampedSpoilage);
  const effectiveUnitCost = preset.u / oneMinusS;

  const coeffs = deriveMarketCoefficients(preset, clampedSpoilage, transportCost);
  const vertex = computeVertex(coeffs);
  const roots = computeRoots(coeffs);
  const currentProfit = evaluateQuadratic(coeffs, price);

  const demandBaskets = Math.max(0, Math.min(preset.D0, preset.D0 - preset.k * price));
  const rawGrossStock = demandBaskets / oneMinusS;
  const spoiledBaskets = rawGrossStock * clampedSpoilage;

  const dailyRevenue = price * demandBaskets;
  const dailyTotalCost = effectiveUnitCost * demandBaskets + transportCost;

  // How many sold baskets go strictly toward recovering total daily cost vs net profit:
  let breakEvenBaskets = demandBaskets;
  let netProfitSoldBaskets = 0;

  if (price > 0.01 && currentProfit > 0) {
    const costRecoveryUnits = Math.min(demandBaskets, dailyTotalCost / price);
    breakEvenBaskets = Math.max(0, costRecoveryUnits);
    netProfitSoldBaskets = Math.max(0, demandBaskets - breakEvenBaskets);
  }

  // Normalize to the discrete 24-crate telemetry strip capacity
  const totalCapacity = preset.crateCapacity;
  const maxReferenceBaskets = preset.D0 / Math.max(0.4, oneMinusS);
  const scale = totalCapacity / Math.max(preset.D0, Math.min(preset.D0 * 1.6, maxReferenceBaskets));

  let soldCount = Math.round(netProfitSoldBaskets * scale);
  let breakEvenCount = Math.round(breakEvenBaskets * scale);
  let spoiledCount = Math.round(spoiledBaskets * scale);

  // Guarantee at least 1 visible crate when non-zero
  if (netProfitSoldBaskets > 0.5 && soldCount === 0) soldCount = 1;
  if (breakEvenBaskets > 0.5 && breakEvenCount === 0) breakEvenCount = 1;
  if (spoiledBaskets > 0.5 && spoiledCount === 0) spoiledCount = 1;

  // Clamp sum to totalCapacity
  while (soldCount + breakEvenCount + spoiledCount > totalCapacity) {
    if (breakEvenCount >= soldCount && breakEvenCount >= spoiledCount && breakEvenCount > 1) {
      breakEvenCount--;
    } else if (spoiledCount >= soldCount && spoiledCount > 1) {
      spoiledCount--;
    } else if (soldCount > 1) {
      soldCount--;
    } else {
      break;
    }
  }

  const unsoldCount = Math.max(
    0,
    totalCapacity - (soldCount + breakEvenCount + spoiledCount),
  );

  const crateStates: CrateStatus[] = [];
  for (let i = 0; i < soldCount; i++) crateStates.push("sold");
  for (let i = 0; i < breakEvenCount; i++) crateStates.push("breakeven");
  for (let i = 0; i < spoiledCount; i++) crateStates.push("spoiled");
  while (crateStates.length < totalCapacity) {
    crateStates.push("unsold");
  }

  return {
    coeffs,
    vertex,
    roots,
    currentProfit,
    effectiveUnitCost,
    dailyRevenue,
    dailyTotalCost,
    crates: {
      demandBaskets,
      grossStockBaskets: rawGrossStock,
      spoiledBaskets,
      breakEvenBaskets,
      netProfitSoldBaskets,
      crateStates,
      counts: {
        sold: soldCount,
        breakeven: breakEvenCount,
        spoiled: spoiledCount,
        unsold: unsoldCount,
      },
    },
  };
}
