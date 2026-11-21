// src/components/avatar/AvatarBadge.tsx
// Circular bust portrait wrapper around <Avatar crop="bust" /> so heads, hair,
// and headwear sit centred inside circular chips without clipping.
"use client";

import type { JSX } from "react";
import type { Token } from "@/config/palette";
import { Avatar } from "./Avatar";
import type { NamedPersonId } from "./people";
import type { Mood, PersonSpec, Pose } from "./pivots";

export type AvatarBadgeProps = (
  | { who: NamedPersonId | (string & {}); person?: never }
  | { person: PersonSpec; who?: never }
) & {
  size: number;
  ring?: Token;
  bg?: Token;
  mood?: Mood;
  pose?: Pose;
  still?: boolean;
  className?: string;
};

const BG_CLASSES: Record<Token, string> = {
  ink: "bg-ink",
  chalk: "bg-chalk",
  danfo: "bg-danfo",
  adire: "bg-adire",
  ankara: "bg-ankara",
  laterite: "bg-laterite",
  leaf: "bg-leaf",
};

const RING_CLASSES: Record<Token, string> = {
  ink: "border-ink",
  chalk: "border-chalk",
  danfo: "border-danfo",
  adire: "border-adire",
  ankara: "border-ankara",
  laterite: "border-laterite",
  leaf: "border-leaf",
};

const SAFE_BADGE_POSES = new Set<Pose>(["idle", "think"]);

export function AvatarBadge(props: AvatarBadgeProps): JSX.Element {
  const {
    size,
    ring = "ink",
    bg = "chalk",
    mood = "happy",
    pose = "idle",
    className = "",
  } = props;

  // Badges never render raised-arm or wide poses that would clip at the rim,
  // and render as static SVG busts (zero infinite RAF loops on multi-badge pages).
  const safePose: Pose = SAFE_BADGE_POSES.has(pose) ? pose : "idle";
  const frameClass = `inline-flex shrink-0 items-center justify-center rounded-full overflow-hidden border-2 ${RING_CLASSES[ring]} ${BG_CLASSES[bg]} ${className}`.trim();
  const innerSize = Math.max(16, size - 4);

  if (props.person !== undefined) {
    return (
      <span
        data-testid="avatar-badge"
        className={frameClass}
        style={{ width: size, height: size }}
      >
        <Avatar
          person={props.person}
          crop="bust"
          pose={safePose}
          mood={mood}
          height={innerSize}
          still
          className="h-full w-full block"
        />
      </span>
    );
  }

  return (
    <span
      data-testid="avatar-badge"
      className={frameClass}
      style={{ width: size, height: size }}
    >
      <Avatar
        who={props.who}
        crop="bust"
        pose={safePose}
        mood={mood}
        height={innerSize}
        still
        className="h-full w-full block"
      />
    </span>
  );
}
