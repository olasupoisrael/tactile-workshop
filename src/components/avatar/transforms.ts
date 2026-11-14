// src/components/avatar/transforms.ts
// Shared 2D affine transform math so static SSR and Motion-sprung live avatars
// apply the exact same joint hierarchy around pivots.ts coordinates.

import type { SizeGeometry } from "./pivots";
import type { PoseTransform } from "./poses";

export type Mat2D = readonly [number, number, number, number, number, number];

export type NumericPose = Pick<
  PoseTransform,
  | "neckDeg"
  | "headY"
  | "torsoDeg"
  | "torsoY"
  | "torsoScaleX"
  | "torsoScaleY"
  | "armLDeg"
  | "elbowLDeg"
  | "armRDeg"
  | "elbowRDeg"
  | "legLDeg"
  | "kneeLDeg"
  | "legRDeg"
  | "kneeRDeg"
>;

export function mulMat(m1: Mat2D, m2: Mat2D): Mat2D {
  const [a1, b1, c1, d1, e1, f1] = m1;
  const [a2, b2, c2, d2, e2, f2] = m2;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
}

export function rotateAround(deg: number, cx: number, cy: number): Mat2D {
  if (deg === 0) return [1, 0, 0, 1, 0, 0];
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return [
    cos,
    sin,
    -sin,
    cos,
    cx - cx * cos + cy * sin,
    cy - cx * sin - cy * cos,
  ];
}

export function scaleAround(sx: number, sy: number, cx: number, cy: number): Mat2D {
  if (sx === 1 && sy === 1) return [1, 0, 0, 1, 0, 0];
  return [sx, 0, 0, sy, cx * (1 - sx), cy * (1 - sy)];
}

export function applyMat(m: Mat2D, x: number, y: number): { x: number; y: number } {
  return {
    x: m[0] * x + m[2] * y + m[4],
    y: m[1] * x + m[3] * y + m[5],
  };
}

export function matToCss(m: Mat2D): string {
  return `matrix(${m[0].toFixed(4)}, ${m[1].toFixed(4)}, ${m[2].toFixed(4)}, ${m[3].toFixed(4)}, ${m[4].toFixed(4)}, ${m[5].toFixed(4)})`;
}

export function computePoseMatrices(geo: SizeGeometry, p: NumericPose) {
  const hipY = (geo.hipL.y + geo.hipR.y) / 2;
  const upperBody = mulMat([1, 0, 0, 1, 0, p.torsoY], rotateAround(p.torsoDeg, 100, hipY));
  const torsoSquash = mulMat(upperBody, scaleAround(p.torsoScaleX, p.torsoScaleY, 100, hipY));
  const head = mulMat(
    mulMat(upperBody, [1, 0, 0, 1, 0, p.headY]),
    rotateAround(p.neckDeg, geo.neck.x, geo.neck.y),
  );

  const armLUpper = mulMat(upperBody, rotateAround(p.armLDeg, geo.shoulderL.x, geo.shoulderL.y));
  const armLFore = mulMat(armLUpper, rotateAround(p.elbowLDeg, geo.elbowL.x, geo.elbowL.y));
  const armRUpper = mulMat(upperBody, rotateAround(p.armRDeg, geo.shoulderR.x, geo.shoulderR.y));
  const armRFore = mulMat(armRUpper, rotateAround(p.elbowRDeg, geo.elbowR.x, geo.elbowR.y));

  const legLUpper = mulMat([1, 0, 0, 1, 0, p.torsoY], rotateAround(p.legLDeg, geo.hipL.x, geo.hipL.y));
  const legLShin = mulMat(legLUpper, rotateAround(p.kneeLDeg, geo.kneeL.x, geo.kneeL.y));
  const legRUpper = mulMat([1, 0, 0, 1, 0, p.torsoY], rotateAround(p.legRDeg, geo.hipR.x, geo.hipR.y));
  const legRShin = mulMat(legRUpper, rotateAround(p.kneeRDeg, geo.kneeR.x, geo.kneeR.y));

  return {
    upperBody,
    torsoSquash,
    head,
    armLUpper,
    armLFore,
    armRUpper,
    armRFore,
    legLUpper,
    legLShin,
    legRUpper,
    legRShin,
  };
}
