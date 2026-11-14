// src/components/avatar/poses.ts
// Joint angles and squash-and-stretch offsets for each CAST.md section 4 pose.
// Positive degree values rotate clockwise in SVG's Y-down coordinate system.

import type { Pose } from "./pivots";

export type PoseTransform = {
  readonly neckDeg: number;
  readonly headY: number;
  readonly torsoDeg: number;
  readonly torsoY: number;
  readonly torsoScaleX: number;
  readonly torsoScaleY: number;
  readonly armLDeg: number;
  readonly elbowLDeg: number;
  readonly armRDeg: number;
  readonly elbowRDeg: number;
  readonly legLDeg: number;
  readonly kneeLDeg: number;
  readonly legRDeg: number;
  readonly kneeRDeg: number;
  readonly speedLines?: boolean;
  /** Draws right forearm + hand above the head layer so `think` reaches the chin. */
  readonly handsAboveHead?: boolean;
};

export const POSES_TABLE: Record<Pose, PoseTransform> = {
  idle: {
    neckDeg: 0,
    headY: 0,
    torsoDeg: 0,
    torsoY: 0,
    torsoScaleX: 1,
    torsoScaleY: 1,
    armLDeg: 4,
    elbowLDeg: -4,
    armRDeg: -4,
    elbowRDeg: 4,
    legLDeg: 2,
    kneeLDeg: 0,
    legRDeg: -2,
    kneeRDeg: 0,
  },
  run: {
    neckDeg: -6,
    headY: 2,
    torsoDeg: 10,
    torsoY: -4,
    torsoScaleX: 0.98,
    torsoScaleY: 1.02,
    armLDeg: 38,
    elbowLDeg: -75,
    armRDeg: -44,
    elbowRDeg: 85,
    legLDeg: 30,
    kneeLDeg: -42,
    legRDeg: -16,
    kneeRDeg: -32,
    speedLines: true,
  },
  jump: {
    neckDeg: -4,
    headY: -2,
    torsoDeg: 4,
    torsoY: -14,
    torsoScaleX: 0.95,
    torsoScaleY: 1.06,
    armLDeg: 142,
    elbowLDeg: -18,
    armRDeg: -142,
    elbowRDeg: 18,
    legLDeg: 38,
    kneeLDeg: -54,
    legRDeg: -26,
    kneeRDeg: -36,
  },
  cheer: {
    neckDeg: -3,
    headY: -2,
    torsoDeg: 0,
    torsoY: -8,
    torsoScaleX: 0.97,
    torsoScaleY: 1.04,
    armLDeg: 150,
    elbowLDeg: -12,
    armRDeg: -150,
    elbowRDeg: 12,
    legLDeg: 8,
    kneeLDeg: 0,
    legRDeg: -8,
    kneeRDeg: 0,
  },
  oops: {
    neckDeg: 5,
    headY: 3,
    torsoDeg: -5,
    torsoY: 4,
    torsoScaleX: 1.05,
    torsoScaleY: 0.95,
    armLDeg: 66,
    elbowLDeg: -68,
    armRDeg: -66,
    elbowRDeg: 68,
    legLDeg: 10,
    kneeLDeg: -12,
    legRDeg: -10,
    kneeRDeg: 12,
  },
  think: {
    neckDeg: 6,
    headY: 1,
    torsoDeg: -2,
    torsoY: 0,
    torsoScaleX: 1,
    torsoScaleY: 1,
    armLDeg: 8,
    elbowLDeg: -10,
    armRDeg: 64,
    elbowRDeg: 148,
    legLDeg: 3,
    kneeLDeg: 0,
    legRDeg: -4,
    kneeRDeg: 0,
    handsAboveHead: true,
  },
};
