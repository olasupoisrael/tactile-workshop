// src/components/avatar/parts/BodyParts.tsx
// Skeleton parts: shadow, legs, shoes, torso, arms, hands, neck, head, ears.

import { v } from "@/config/palette";
import { STROKE, type Outfit, type Point, type SizeGeometry } from "../pivots";
import { PoseGroup, ShadowEllipse } from "./PoseGroup";
import { SKIN_VAR, type AvatarTransforms, type PartContext } from "./types";

export function sleeveFraction(outfit: Outfit): number {
  if (outfit === "agbada") return 0.78;
  if (outfit === "lab-coat") return 0.72;
  if (outfit === "kaftan") return 0.66;
  if (outfit === "ankara-wrap") return 0.52;
  return 0.42;
}

function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function inkProps(stickerPass?: boolean, fill: string = SKIN_VAR) {
  if (stickerPass) {
    return {
      fill: v("chalk"),
      stroke: v("chalk"),
      strokeWidth: STROKE.stickerUnderInk,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };
  }
  return {
    fill,
    stroke: v("ink"),
    strokeWidth: STROKE.ink,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

/** Smooth capsule path between two joints so limbs bend without gaps. */
function limbSegmentPath(a: Point, b: Point, halfWidth: number): string {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * halfWidth;
  const ny = (dx / len) * halfWidth;
  const p1x = (a.x + nx).toFixed(1);
  const p1y = (a.y + ny).toFixed(1);
  const p2x = (b.x + nx).toFixed(1);
  const p2y = (b.y + ny).toFixed(1);
  const p3x = (b.x - nx).toFixed(1);
  const p3y = (b.y - ny).toFixed(1);
  const p4x = (a.x - nx).toFixed(1);
  const p4y = (a.y - ny).toFixed(1);
  const r = halfWidth.toFixed(1);
  // sweep-flag 0 traces the outward semicircle in SVG's Y-down coordinates.
  return `M ${p1x} ${p1y} L ${p2x} ${p2y} A ${r} ${r} 0 0 0 ${p3x} ${p3y} L ${p4x} ${p4y} A ${r} ${r} 0 0 0 ${p1x} ${p1y} Z`;
}

export function ShadowPart({ ctx }: { ctx: PartContext }) {
  if (ctx.stickerPass) return null;
  const scale = ctx.pose.torsoY < -10 ? 0.82 : 1;
  return (
    <g id="shadow">
      <ShadowEllipse
        cx={100}
        cy={381}
        scale={scale}
        fill={v("ink")}
        fillOpacity={0.15}
        animated={ctx.animated}
      />
      {ctx.pose.speedLines && (
        <g
          stroke={v("ink")}
          strokeWidth={3.5}
          strokeLinecap="round"
        >
          <line x1={18} y1={170} x2={46} y2={170} />
          <line x1={12} y1={210} x2={42} y2={210} />
          <line x1={22} y1={262} x2={52} y2={262} />
        </g>
      )}
    </g>
  );
}

export function LegPart({
  side,
  ctx,
  transforms,
}: {
  side: "L" | "R";
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, stickerPass } = ctx;
  const hip = side === "L" ? geo.hipL : geo.hipR;
  const knee = side === "L" ? geo.kneeL : geo.kneeR;
  const ankle = side === "L" ? geo.ankleL : geo.ankleR;
  const tUpper = side === "L" ? transforms.legLUpper : transforms.legRUpper;
  const tShin = side === "L" ? transforms.legLShin : transforms.legRShin;
  const r = geo.legWidth / 2;
  const rShin = r * 0.9;
  const id = stickerPass ? undefined : `leg-${side}`;

  return (
    <g id={id}>
      <PoseGroup transform={tUpper}>
        <path d={limbSegmentPath(hip, knee, r)} {...inkProps(stickerPass)} />
      </PoseGroup>
      <PoseGroup transform={tShin}>
        <path d={limbSegmentPath(knee, ankle, rShin)} {...inkProps(stickerPass)} />
        {!stickerPass && (
          <circle cx={knee.x} cy={knee.y} r={rShin - 2.6} fill={SKIN_VAR} />
        )}
      </PoseGroup>
    </g>
  );
}

export function ShoePart({
  side,
  ctx,
  transforms,
}: {
  side: "L" | "R";
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, stickerPass } = ctx;
  const ankle = side === "L" ? geo.ankleL : geo.ankleR;
  const tShin = side === "L" ? transforms.legLShin : transforms.legRShin;
  const dir = side === "L" ? -1 : 1;
  const id = stickerPass ? undefined : `shoe-${side}`;
  const bottom = geo.shoeBottomY;
  const top = ankle.y - 2;
  const heelX = ankle.x - dir * 10;
  const toeX = ankle.x + dir * 20;

  const shoePath = `M ${heelX} ${top} Q ${ankle.x} ${top - 2} ${ankle.x + dir * 8} ${top} Q ${toeX} ${top + 2} ${toeX} ${bottom - 3} L ${toeX} ${bottom} L ${heelX} ${bottom} Z`;

  return (
    <PoseGroup id={id} transform={tShin}>
      <path d={shoePath} {...inkProps(stickerPass, v("ink"))} />
      {!stickerPass && (
        <line
          x1={heelX + dir * 2.5}
          y1={bottom - 3.5}
          x2={toeX - dir * 2.5}
          y2={bottom - 3.5}
          stroke={v("chalk")}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      )}
    </PoseGroup>
  );
}

export function TorsoPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, stickerPass } = ctx;
  const half = geo.torsoWidth / 2;
  const top = geo.torsoTopY;
  const bottom = geo.torsoBottomY;
  const id = stickerPass ? undefined : "torso";

  const path = `M ${100 - 14} ${top} L ${100 + 14} ${top} Q ${100 + half} ${top + 2} ${100 + half} ${top + 12} L ${100 + half} ${bottom - 8} Q 100 ${bottom + 6} ${100 - half} ${bottom - 8} L ${100 - half} ${top + 12} Q ${100 - half} ${top + 2} ${100 - 14} ${top} Z`;

  return (
    <PoseGroup id={id} transform={transforms.torsoSquash}>
      <path d={path} {...inkProps(stickerPass)} />
    </PoseGroup>
  );
}

export function ArmPart({
  side,
  ctx,
  transforms,
}: {
  side: "L" | "R";
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, spec, stickerPass } = ctx;
  const shoulder = side === "L" ? geo.shoulderL : geo.shoulderR;
  const elbow = side === "L" ? geo.elbowL : geo.elbowR;
  const wrist = side === "L" ? geo.wristL : geo.wristR;
  const tUpper = side === "L" ? transforms.armLUpper : transforms.armRUpper;
  const tFore = side === "L" ? transforms.armLFore : transforms.armRFore;
  const r = geo.armWidth / 2;
  const rFore = r * 0.88;
  const id = stickerPass ? undefined : `arm-${side}`;

  // Upper arm starts at the sleeve cuff so the sleeve's bottom cuff stroke remains crisp.
  const cuff = lerpPoint(shoulder, elbow, sleeveFraction(spec.outfit));
  const dx = elbow.x - cuff.x;
  const dy = elbow.y - cuff.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * r;
  const ny = (dx / len) * r;
  const openTopSidePath = `M ${(cuff.x + nx).toFixed(1)} ${(cuff.y + ny).toFixed(1)} L ${(elbow.x + nx).toFixed(1)} ${(elbow.y + ny).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${(elbow.x - nx).toFixed(1)} ${(elbow.y - ny).toFixed(1)} L ${(cuff.x - nx).toFixed(1)} ${(cuff.y - ny).toFixed(1)}`;

  return (
    <g id={id}>
      <PoseGroup transform={tUpper}>
        {stickerPass ? (
          <path d={limbSegmentPath(cuff, elbow, r)} {...inkProps(true)} />
        ) : (
          <>
            <path d={`${openTopSidePath} Z`} fill={SKIN_VAR} stroke="none" />
            <path
              d={openTopSidePath}
              fill="none"
              stroke={v("ink")}
              strokeWidth={STROKE.ink}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </PoseGroup>
      <PoseGroup transform={tFore}>
        <path d={limbSegmentPath(elbow, wrist, rFore)} {...inkProps(stickerPass)} />
        {!stickerPass && (
          <circle cx={elbow.x} cy={elbow.y} r={rFore - 2.6} fill={SKIN_VAR} />
        )}
      </PoseGroup>
    </g>
  );
}

export function HandPart({
  side,
  ctx,
  transforms,
}: {
  side: "L" | "R";
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, stickerPass } = ctx;
  const wrist = side === "L" ? geo.wristL : geo.wristR;
  const tFore = side === "L" ? transforms.armLFore : transforms.armRFore;
  const dir = side === "L" ? 1 : -1;
  const r = ctx.spec.size === "adult" ? 9.5 : 8.5;
  const id = stickerPass ? undefined : `hand-${side}`;

  return (
    <PoseGroup id={id} transform={tFore}>
      {/* Mitten palm + subtle thumb, no fingers (CAST.md section 3). */}
      <circle cx={wrist.x} cy={wrist.y + 4} r={r} {...inkProps(stickerPass)} />
      {!stickerPass && (
        <circle
          cx={wrist.x + dir * (r * 0.72)}
          cy={wrist.y + 2}
          r={r * 0.42}
          fill={SKIN_VAR}
          stroke={v("ink")}
          strokeWidth={3.5}
        />
      )}
    </PoseGroup>
  );
}

export function NeckPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, stickerPass } = ctx;
  const nw = ctx.spec.size === "adult" ? 11 : 9.5;
  const id = stickerPass ? undefined : "neck";

  return (
    <PoseGroup id={id} transform={transforms.upperBody}>
      <rect
        x={100 - nw}
        y={geo.neck.y - 16}
        width={nw * 2}
        height={28}
        rx={nw}
        {...inkProps(stickerPass)}
      />
    </PoseGroup>
  );
}

export function HeadShapePath(geo: SizeGeometry): string {
  const cx = geo.headCenter.x;
  const cy = geo.headCenter.y;
  const rx = geo.headWidth / 2;
  const ry = geo.headHeight / 2;
  // Slightly wider cranium, gently tapered confident jawline.
  return [
    `M ${cx} ${cy - ry}`,
    `C ${cx + rx * 1.05} ${cy - ry}, ${cx + rx * 1.02} ${cy + ry * 0.2}, ${cx + rx * 0.78} ${cy + ry * 0.68}`,
    `Q ${cx} ${cy + ry * 1.12} ${cx - rx * 0.78} ${cy + ry * 0.68}`,
    `C ${cx - rx * 1.02} ${cy + ry * 0.2}, ${cx - rx * 1.05} ${cy - ry}, ${cx} ${cy - ry}`,
    "Z",
  ].join(" ");
}

export function HeadPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "head";
  const cx = geo.headCenter.x;
  const cy = geo.headCenter.y;

  return (
    <PoseGroup id={id} transform={transforms.head}>
      <path d={HeadShapePath(geo)} {...inkProps(stickerPass)} />
      {/* Short curved nose (CAST.md section 3). */}
      {!stickerPass && (
        <path
          d={`M ${cx - 2} ${cy + 1} Q ${cx + 5} ${cy + 8} ${cx - 2} ${cy + 13}`}
          fill="none"
          stroke={v("ink")}
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
    </PoseGroup>
  );
}

export function EarsPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { geo, spec, stickerPass } = ctx;
  if (spec.headwear === "hijab") {
    return stickerPass ? null : <g id="ears" />;
  }
  const id = stickerPass ? undefined : "ears";
  const rx = geo.headWidth / 2;
  const cy = geo.headCenter.y + 4;
  const earR = spec.size === "adult" ? 8.5 : 8;

  return (
    <PoseGroup id={id} transform={transforms.head}>
      <ellipse cx={100 - rx - 1} cy={cy} rx={earR * 0.8} ry={earR * 1.15} {...inkProps(stickerPass)} />
      <ellipse cx={100 + rx + 1} cy={cy} rx={earR * 0.8} ry={earR * 1.15} {...inkProps(stickerPass)} />
    </PoseGroup>
  );
}
