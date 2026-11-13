// Pure, subject-agnostic quadratic mathematics engine for P(x) = -a*x^2 + b*x - c (with a > 0)

export interface QuadraticCoeffs {
  /** Downward curvature magnitude a > 0 in P(x) = -a*x^2 + b*x - c */
  a: number;
  /** Linear slope coefficient b in P(x) = -a*x^2 + b*x - c */
  b: number;
  /** Fixed intercept magnitude c in P(x) = -a*x^2 + b*x - c */
  c: number;
}

export type RootRegime = "two-roots" | "tangent" | "no-roots";

export interface QuadraticVertex {
  /** Optimal input x = b / (2a) */
  h: number;
  /** Maximum value P(h) = b^2 / (4a) - c */
  kMax: number;
}

export interface QuadraticRoots {
  regime: RootRegime;
  /** Lower break-even root (b - sqrt(Delta)) / (2a), or null when Delta < 0 */
  x1: number | null;
  /** Upper break-even root (b + sqrt(Delta)) / (2a), or null when Delta < 0 */
  x2: number | null;
  /** Width of positive region x2 - x1 = sqrt(Delta) / a */
  profitableSpan: number;
  /** Discriminant Delta = b^2 - 4ac */
  discriminant: number;
}

const EPSILON = 1e-6;

/**
 * Evaluates P(x) = -a*x^2 + b*x - c at a given x.
 */
export function evaluateQuadratic(coeffs: QuadraticCoeffs, x: number): number {
  const { a, b, c } = coeffs;
  return -a * x * x + b * x - c;
}

/**
 * Computes the discriminant Delta = b^2 - 4ac for P(x) = -a*x^2 + b*x - c.
 */
export function computeDiscriminant(coeffs: QuadraticCoeffs): number {
  const { a, b, c } = coeffs;
  return b * b - 4 * a * c;
}

/**
 * Computes the vertex (h, kMax) where h = b / (2a) and kMax = b^2 / (4a) - c.
 */
export function computeVertex(coeffs: QuadraticCoeffs): QuadraticVertex {
  const { a, b, c } = coeffs;
  const safeA = Math.max(EPSILON, a);
  const h = b / (2 * safeA);
  const kMax = (b * b) / (4 * safeA) - c;
  return { h, kMax };
}

/**
 * Computes the real break-even roots x1, x2 and root regime from coeffs.
 */
export function computeRoots(coeffs: QuadraticCoeffs): QuadraticRoots {
  const { a, b } = coeffs;
  const safeA = Math.max(EPSILON, a);
  const discriminant = computeDiscriminant(coeffs);

  if (discriminant > EPSILON) {
    const sqrtDelta = Math.sqrt(discriminant);
    const x1 = (b - sqrtDelta) / (2 * safeA);
    const x2 = (b + sqrtDelta) / (2 * safeA);
    const profitableSpan = sqrtDelta / safeA;
    return {
      regime: "two-roots",
      x1,
      x2,
      profitableSpan,
      discriminant,
    };
  }

  if (Math.abs(discriminant) <= EPSILON) {
    const h = b / (2 * safeA);
    return {
      regime: "tangent",
      x1: h,
      x2: h,
      profitableSpan: 0,
      discriminant: 0,
    };
  }

  return {
    regime: "no-roots",
    x1: null,
    x2: null,
    profitableSpan: 0,
    discriminant,
  };
}

/**
 * Samples P(x) across [xMin, xMax] into a pre-allocated XYZ Float32Array buffer
 * in-place to avoid garbage collection during 60fps spring animations.
 */
export function sampleParabolaIntoBuffer(
  coeffs: QuadraticCoeffs,
  xMin: number,
  xMax: number,
  yFloor: number,
  yCeiling: number,
  outPositions: Float32Array,
  zOffset = 0,
): void {
  const totalPoints = Math.floor(outPositions.length / 3);
  if (totalPoints < 2) return;

  const span = xMax - xMin;
  for (let i = 0; i < totalPoints; i++) {
    const t = i / (totalPoints - 1);
    const x = xMin + t * span;
    const rawY = evaluateQuadratic(coeffs, x);
    const clampedY = Math.max(yFloor, Math.min(yCeiling, rawY));
    const idx = i * 3;
    outPositions[idx] = x;
    outPositions[idx + 1] = clampedY;
    outPositions[idx + 2] = zOffset;
  }
}
