// src/components/avatar/pivots.ts
// Shared avatar types, CAST.md section 4 option lists, layer order, and
// standing skeleton coordinates for child and adult sizes.

import type { Skin, Token } from "@/config/palette";

export type Size = "child" | "adult";
export type PupilGender = "boy" | "girl";
export type Hair =
  | "low-cut"
  | "short-natural"
  | "afro"
  | "puffs"
  | "cornrows"
  | "braids"
  | "locs"
  | "bald";
export type Headwear =
  | "cap"
  | "headtie"
  | "hijab"
  | "hard-hat"
  | "fila"
  | "nurse-cap";
export type Face = "glasses";
export type Outfit =
  | "school-uniform"
  | "football-jersey"
  | "ankara-wrap"
  | "kaftan"
  | "agbada"
  | "lab-coat"
  | "tee-and-jeans";
export type Prop =
  | "naira-notes"
  | "ladle"
  | "whistle"
  | "pen"
  | "school-bag"
  | "set-square"
  | "tablet"
  | "tape-measure"
  | "stethoscope";
export type Pose = "idle" | "run" | "jump" | "cheer" | "oops" | "think";
export type Mood = "neutral" | "happy" | "surprised" | "worried" | "determined";

export type PersonSpec = {
  id: string;
  name: string;
  size: Size;
  gender?: PupilGender;
  skin: Skin;
  hair: Hair;
  headwear?: Headwear;
  headwearColor?: Token;
  face?: Face;
  outfit: Outfit;
  outfitColor?: Token;
  prop?: Prop;
};

export const SIZES: readonly Size[] = ["child", "adult"];
export const PUPIL_GENDERS: readonly PupilGender[] = ["boy", "girl"];
export const HAIRS: readonly Hair[] = [
  "low-cut",
  "short-natural",
  "afro",
  "puffs",
  "cornrows",
  "braids",
  "locs",
  "bald",
];
export const HEADWEARS: readonly Headwear[] = [
  "cap",
  "headtie",
  "hijab",
  "hard-hat",
  "fila",
  "nurse-cap",
];
export const FACES: readonly Face[] = ["glasses"];
export const OUTFITS: readonly Outfit[] = [
  "school-uniform",
  "football-jersey",
  "ankara-wrap",
  "kaftan",
  "agbada",
  "lab-coat",
  "tee-and-jeans",
];
export const PROPS: readonly Prop[] = [
  "naira-notes",
  "ladle",
  "whistle",
  "pen",
  "school-bag",
  "set-square",
  "tablet",
  "tape-measure",
  "stethoscope",
];
export const POSES: readonly Pose[] = [
  "idle",
  "run",
  "jump",
  "cheer",
  "oops",
  "think",
];
export const MOODS: readonly Mood[] = [
  "neutral",
  "happy",
  "surprised",
  "worried",
  "determined",
];

/** Layer ids in exact back-to-front order (CAST.md section 4). */
export const LAYER_IDS = [
  "shadow",
  "hair-back",
  "leg-L",
  "leg-R",
  "shoe-L",
  "shoe-R",
  "torso",
  "outfit-bottom",
  "outfit-top",
  "arm-L",
  "arm-R",
  "hand-L",
  "hand-R",
  "neck",
  "head",
  "ears",
  "eyes",
  "brows",
  "mouth",
  "hair-front",
  "headwear",
  "face",
  "prop",
] as const;

export type LayerId = (typeof LAYER_IDS)[number];

export const VIEWBOX = "0 0 200 400" as const;
export const VIEWBOX_WIDTH = 200;
export const VIEWBOX_HEIGHT = 400;

/** Character stroke constants from CAST.md section 3. */
export const STROKE = {
  ink: 5,
  hairRim: 2,
  sticker: 3,
  /** Under-stroke width to produce a 3-unit chalk border outside a 5-unit ink stroke. */
  stickerUnderInk: 11,
  /** Under-stroke width to produce a 3-unit chalk border outside a 2-unit hairRim stroke. */
  stickerUnderHair: 8,
} as const;

export type Point = { readonly x: number; readonly y: number };

export type SizeGeometry = {
  readonly headTopY: number;
  readonly headHeight: number;
  readonly headWidth: number;
  readonly headCenter: Point;
  readonly neck: Point;
  readonly torsoTopY: number;
  readonly torsoBottomY: number;
  readonly torsoWidth: number;
  readonly hipL: Point;
  readonly hipR: Point;
  readonly kneeL: Point;
  readonly kneeR: Point;
  readonly ankleL: Point;
  readonly ankleR: Point;
  readonly shoeBottomY: number;
  readonly shoulderL: Point;
  readonly shoulderR: Point;
  readonly elbowL: Point;
  readonly elbowR: Point;
  readonly wristL: Point;
  readonly wristR: Point;
  readonly armWidth: number;
  readonly legWidth: number;
  readonly totalHeight: number;
  readonly headRatio: number;
};

export const GEOMETRY: Record<Size, SizeGeometry> = {
  adult: {
    headTopY: 38,
    headHeight: 96,
    headWidth: 76,
    headCenter: { x: 100, y: 86 },
    neck: { x: 100, y: 136 },
    torsoTopY: 142,
    torsoBottomY: 252,
    torsoWidth: 64,
    hipL: { x: 82, y: 250 },
    hipR: { x: 118, y: 250 },
    kneeL: { x: 82, y: 312 },
    kneeR: { x: 118, y: 312 },
    ankleL: { x: 82, y: 368 },
    ankleR: { x: 118, y: 368 },
    shoeBottomY: 378,
    shoulderL: { x: 66, y: 152 },
    shoulderR: { x: 134, y: 152 },
    elbowL: { x: 58, y: 206 },
    elbowR: { x: 142, y: 206 },
    wristL: { x: 56, y: 254 },
    wristR: { x: 144, y: 254 },
    armWidth: 16,
    legWidth: 20,
    totalHeight: 340,
    headRatio: 96 / 340,
  },
  child: {
    headTopY: 110,
    headHeight: 102,
    headWidth: 82,
    headCenter: { x: 100, y: 161 },
    neck: { x: 100, y: 212 },
    torsoTopY: 216,
    torsoBottomY: 292,
    torsoWidth: 54,
    hipL: { x: 85, y: 290 },
    hipR: { x: 115, y: 290 },
    kneeL: { x: 85, y: 332 },
    kneeR: { x: 115, y: 332 },
    ankleL: { x: 85, y: 368 },
    ankleR: { x: 115, y: 368 },
    shoeBottomY: 378,
    shoulderL: { x: 71, y: 224 },
    shoulderR: { x: 129, y: 224 },
    elbowL: { x: 64, y: 262 },
    elbowR: { x: 136, y: 262 },
    wristL: { x: 62, y: 296 },
    wristR: { x: 138, y: 296 },
    armWidth: 14,
    legWidth: 17,
    totalHeight: 268,
    headRatio: 102 / 268,
  },
};
