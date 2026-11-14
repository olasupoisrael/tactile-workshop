// src/components/avatar/parts/types.ts
import type { MotionValue } from "motion/react";
import type { PersonSpec, SizeGeometry, Mood } from "../pivots";
import type { PoseTransform } from "../poses";

export type SlotTransform = string | MotionValue<string>;

export type PartContext = {
  readonly spec: PersonSpec;
  readonly geo: SizeGeometry;
  readonly pose: PoseTransform;
  readonly mood: Mood;
  /** True when mounted in live spring mode (false on static /dev/parts swatches). */
  readonly animated?: boolean;
  /** True during the 3-unit chalk sticker silhouette under-pass. */
  readonly stickerPass?: boolean;
};

export type AvatarTransforms = {
  readonly upperBody: SlotTransform;
  readonly torsoSquash: SlotTransform;
  readonly head: SlotTransform;
  readonly armLUpper: SlotTransform;
  readonly armLFore: SlotTransform;
  readonly armRUpper: SlotTransform;
  readonly armRFore: SlotTransform;
  readonly legLUpper: SlotTransform;
  readonly legLShin: SlotTransform;
  readonly legRUpper: SlotTransform;
  readonly legRShin: SlotTransform;
};

export const SKIN_VAR = "var(--avatar-skin)" as const;
export const BROW_VAR = "var(--avatar-brow)" as const;
export const LIP_VAR = "var(--avatar-lip)" as const;
