// src/components/avatar/parts/FaceParts.tsx
// Facial features (eyes, brows, mouth across 5 moods) and glasses.

import { v } from "@/config/palette";
import { MoodSnap, PoseGroup } from "./PoseGroup";
import {
  BROW_VAR,
  LIP_VAR,
  SKIN_VAR,
  type AvatarTransforms,
  type PartContext,
} from "./types";

export function EyesPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  if (ctx.stickerPass) return null;
  const { geo, mood } = ctx;
  const cy = geo.headCenter.y - 6;
  const lx = geo.headCenter.x - 15;
  const rx = geo.headCenter.x + 15;

  const scleraRy =
    mood === "surprised"
      ? 9.5
      : mood === "determined"
        ? 6.2
        : mood === "worried"
          ? 7.2
          : 6.5;
  const scleraRx = mood === "surprised" ? 8.6 : 7.6;
  const pupilRx =
    mood === "surprised" ? 3.5 : mood === "worried" ? 4.2 : 4.7;
  const pupilRy =
    mood === "surprised"
      ? 4.2
      : mood === "determined"
        ? 5.0
        : mood === "worried"
          ? 4.8
          : 5.5;

  const renderEye = (x: number) => (
    <g key={x}>
      <ellipse
        cx={x}
        cy={cy}
        rx={scleraRx}
        ry={scleraRy}
        fill={v("chalk")}
        stroke={v("ink")}
        strokeWidth={2.5}
      />
      <ellipse
        cx={x}
        cy={cy + (mood === "worried" ? 1 : 0)}
        rx={pupilRx}
        ry={pupilRy}
        fill={v("ink")}
      />
      <circle cx={x + 1.8} cy={cy - 1.8} r={1.6} fill={v("chalk")} />
      {mood === "determined" && (
        <path
          d={`M ${x - scleraRx} ${cy - 2.5} L ${x + scleraRx} ${cy - 2.5} L ${x + scleraRx} ${cy - scleraRy - 2} L ${x - scleraRx} ${cy - scleraRy - 2} Z`}
          fill={SKIN_VAR}
        />
      )}
      {mood === "worried" && (
        <path
          d={`M ${x - scleraRx} ${cy - 3} L ${x + scleraRx} ${cy - 6.5}`}
          stroke={v("ink")}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      )}
    </g>
  );

  return (
    <PoseGroup id="eyes" transform={transforms.head}>
      <MoodSnap mood={mood} animated={ctx.animated}>
        {renderEye(lx)}
        {renderEye(rx)}
      </MoodSnap>
    </PoseGroup>
  );
}

export function BrowsPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  if (ctx.stickerPass) return null;
  const { geo, mood } = ctx;
  const y = geo.headCenter.y - 19;
  const lx = geo.headCenter.x - 15;
  const rx = geo.headCenter.x + 15;

  const paths: Record<typeof mood, [string, string]> = {
    neutral: [
      `M ${lx - 8} ${y + 1} Q ${lx} ${y - 3} ${lx + 8} ${y + 1}`,
      `M ${rx - 8} ${y + 1} Q ${rx} ${y - 3} ${rx + 8} ${y + 1}`,
    ],
    happy: [
      `M ${lx - 8} ${y - 1} Q ${lx} ${y - 6} ${lx + 8} ${y - 1}`,
      `M ${rx - 8} ${y - 1} Q ${rx} ${y - 6} ${rx + 8} ${y - 1}`,
    ],
    surprised: [
      `M ${lx - 8} ${y - 3} Q ${lx} ${y - 9} ${lx + 8} ${y - 3}`,
      `M ${rx - 8} ${y - 3} Q ${rx} ${y - 9} ${rx + 8} ${y - 3}`,
    ],
    worried: [
      `M ${lx - 8} ${y + 2} Q ${lx} ${y - 1} ${lx + 8} ${y - 4}`,
      `M ${rx - 8} ${y - 4} Q ${rx} ${y - 1} ${rx + 8} ${y + 2}`,
    ],
    determined: [
      `M ${lx - 8} ${y - 2} L ${lx + 8} ${y + 3}`,
      `M ${rx - 8} ${y + 3} L ${rx + 8} ${y - 2}`,
    ],
  };

  const [leftPath, rightPath] = paths[mood];

  return (
    <PoseGroup
      id="brows"
      transform={transforms.head}
      fill="none"
      stroke={BROW_VAR}
      strokeWidth={4.8}
      strokeLinecap="round"
    >
      <MoodSnap mood={mood} animated={ctx.animated}>
        <path d={leftPath} />
        <path d={rightPath} />
      </MoodSnap>
    </PoseGroup>
  );
}

export function MouthPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  if (ctx.stickerPass) return null;
  const { geo, mood } = ctx;
  const cx = geo.headCenter.x;
  const my = geo.headCenter.y + 24;

  const neutralPath = `M ${cx - 10} ${my} Q ${cx} ${my + 5} ${cx + 10} ${my}`;
  const worriedPath = `M ${cx - 11} ${my + 4} Q ${cx - 4} ${my - 2} ${cx} ${my + 2} Q ${cx + 4} ${my + 6} ${cx + 11} ${my + 2}`;
  const determinedPath = `M ${cx - 11} ${my + 2} L ${cx + 6} ${my + 1} Q ${cx + 10} ${my} ${cx + 12} ${my - 2}`;

  const outlinedLipStroke = (d: string) => (
    <g>
      <path d={d} fill="none" stroke={v("ink")} strokeWidth={7} strokeLinecap="round" />
      <path d={d} fill="none" stroke={LIP_VAR} strokeWidth={3.8} strokeLinecap="round" />
    </g>
  );

  return (
    <PoseGroup id="mouth" transform={transforms.head}>
      <MoodSnap mood={mood} animated={ctx.animated}>
        {mood === "neutral" && outlinedLipStroke(neutralPath)}
        {mood === "happy" && (
          <g>
            <path
              d={`M ${cx - 14} ${my - 2} Q ${cx} ${my + 16} ${cx + 14} ${my - 2} Z`}
              fill={LIP_VAR}
              stroke={v("ink")}
              strokeWidth={2.8}
              strokeLinejoin="round"
            />
            <path
              d={`M ${cx - 10} ${my} L ${cx + 10} ${my} Q ${cx} ${my + 5} ${cx - 10} ${my} Z`}
              fill={v("chalk")}
            />
          </g>
        )}
        {mood === "surprised" && (
          <g>
            <ellipse cx={cx} cy={my + 2} rx={8.5} ry={10} fill={v("ink")} />
            <ellipse
              cx={cx}
              cy={my + 2}
              rx={6.5}
              ry={8}
              fill={v("ink")}
              stroke={LIP_VAR}
              strokeWidth={3.5}
            />
          </g>
        )}
        {mood === "worried" && outlinedLipStroke(worriedPath)}
        {mood === "determined" && outlinedLipStroke(determinedPath)}
      </MoodSnap>
    </PoseGroup>
  );
}

export function FacePart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  if (ctx.stickerPass) return null;
  if (ctx.spec.face !== "glasses") {
    return <g id="face" />;
  }
  const { geo } = ctx;
  const cy = geo.headCenter.y - 6;
  const lx = geo.headCenter.x - 16;
  const rx = geo.headCenter.x + 16;

  return (
    <PoseGroup
      id="face"
      transform={transforms.head}
      fill="none"
      stroke={v("ink")}
      strokeWidth={3.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x={lx - 13} y={cy - 11} width={25} height={20} rx={5} />
      <rect x={rx - 12} y={cy - 11} width={25} height={20} rx={5} />
      <path d={`M ${lx + 12} ${cy - 2} Q ${geo.headCenter.x} ${cy - 5} ${rx - 12} ${cy - 2}`} />
      <line x1={lx - 13} y1={cy - 3} x2={geo.headCenter.x - geo.headWidth / 2} y2={cy - 1} />
      <line x1={rx + 13} y1={cy - 3} x2={geo.headCenter.x + geo.headWidth / 2} y2={cy - 1} />
      {/* Tiny crisp chalk lens glint (flat stroke, no transparency). */}
      <line x1={lx - 9} y1={cy - 6} x2={lx - 4} y2={cy - 8} stroke={v("chalk")} strokeWidth={2} />
      <line x1={rx - 8} y1={cy - 6} x2={rx - 3} y2={cy - 8} stroke={v("chalk")} strokeWidth={2} />
    </PoseGroup>
  );
}
