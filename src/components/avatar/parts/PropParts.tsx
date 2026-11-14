// src/components/avatar/parts/PropParts.tsx
// All five v0 props anchored to the right hand or torso.

import { v } from "@/config/palette";
import { STROKE } from "../pivots";
import { PoseGroup } from "./PoseGroup";
import type { AvatarTransforms, PartContext } from "./types";

function propStyle(fill: string, stickerPass?: boolean) {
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
    strokeWidth: STROKE.ink * 0.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

export function PropPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { spec, geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "prop";
  if (!spec.prop) {
    return stickerPass ? null : <g id="prop" />;
  }

  const wr = geo.wristR;
  const hx = wr.x + 2;
  const hy = wr.y + 6;

  if (spec.prop === "naira-notes") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(-18, ${hx}, ${hy})`}>
          <rect x={hx - 6} y={hy - 22} width={16} height={24} rx={2} {...propStyle(v("laterite"), stickerPass)} />
          <rect
            x={hx - 1}
            y={hy - 26}
            width={16}
            height={24}
            rx={2}
            transform={`rotate(14, ${hx}, ${hy})`}
            {...propStyle(v("leaf"), stickerPass)}
          />
          {!stickerPass && (
            <circle cx={hx + 9} cy={hy - 13} r={3} fill={v("chalk")} />
          )}
        </g>
      </PoseGroup>
    );
  }

  if (spec.prop === "ladle") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(26, ${hx}, ${hy})`}>
          <rect x={hx - 3} y={hy - 60} width={6} height={66} rx={3} {...propStyle(v("hairRim"), stickerPass)} />
          <ellipse cx={hx} cy={hy - 64} rx={12} ry={8} {...propStyle(v("hairRim"), stickerPass)} />
          {!stickerPass && <ellipse cx={hx} cy={hy - 64} rx={7} ry={4} fill={v("laterite")} />}
        </g>
      </PoseGroup>
    );
  }

  if (spec.prop === "whistle") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        {!stickerPass && (
          <path
            d={`M ${hx - 6} ${hy + 2} Q ${hx - 14} ${hy + 16} ${hx - 4} ${hy + 22}`}
            fill="none"
            stroke={v("ankara")}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        )}
        <path
          d={`M ${hx - 9} ${hy - 13} L ${hx + 12} ${hy - 13} L ${hx + 12} ${hy - 4} A 9 9 0 1 1 ${hx - 5} ${hy - 4} Z`}
          {...propStyle(v("chalk"), stickerPass)}
        />
        {!stickerPass && (
          <>
            <circle cx={hx + 2} cy={hy - 4} r={3.2} fill={v("danfo")} />
            <rect x={hx + 8} y={hy - 11} width={4} height={5} fill={v("ink")} />
          </>
        )}
      </PoseGroup>
    );
  }

  if (spec.prop === "pen") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(18, ${hx}, ${hy})`}>
          <rect x={hx - 3.5} y={hy - 36} width={7} height={38} rx={2} {...propStyle(v("danfo"), stickerPass)} />
          <polygon points={`${hx - 3.5},${hy - 36} ${hx + 3.5},${hy - 36} ${hx},${hy - 46}`} {...propStyle(v("chalk"), stickerPass)} />
          {!stickerPass && (
            <>
              <circle cx={hx} cy={hy - 46} r={1.8} fill={v("adire")} />
              <rect x={hx - 3.5} y={hy - 12} width={7} height={5} fill={v("ink")} />
              <line x1={hx + 4} y1={hy - 18} x2={hx + 4} y2={hy - 4} stroke={v("ink")} strokeWidth={2.2} strokeLinecap="round" />
            </>
          )}
        </g>
      </PoseGroup>
    );
  }

  // school-bag: natural curved backpack shoulder straps (hugging shoulder edges) + pack peeking cleanly on left side.
  const hw = geo.torsoWidth / 2;
  const top = geo.torsoTopY;
  const bot = geo.torsoBottomY;

  return (
    <PoseGroup id={id} transform={transforms.torsoSquash}>
      {/* Backpack pack body peeking neatly past left hip & shoulder */}
      <rect
        x={100 - hw - 14}
        y={top + 18}
        width={18}
        height={bot - top - 16}
        rx={7}
        {...propStyle(v("ankara"), stickerPass)}
      />
      {!stickerPass && (
        <g>
          {/* Left & right curved shoulder-pack straps hugging underarms (no vertical overalls) */}
          <path
            d={`M ${100 - hw + 6} ${top + 4} Q ${100 - hw + 13} ${top + 22} ${100 - hw + 2} ${top + 38}`}
            fill="none"
            stroke={v("ink")}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${100 - hw + 6} ${top + 4} Q ${100 - hw + 13} ${top + 22} ${100 - hw + 2} ${top + 38}`}
            fill="none"
            stroke={v("ankara")}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${100 + hw - 6} ${top + 4} Q ${100 + hw - 13} ${top + 22} ${100 + hw - 2} ${top + 38}`}
            fill="none"
            stroke={v("ink")}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${100 + hw - 6} ${top + 4} Q ${100 + hw - 13} ${top + 22} ${100 + hw - 2} ${top + 38}`}
            fill="none"
            stroke={v("ankara")}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          {/* Flap & buckle on side pocket */}
          <path
            d={`M ${100 - hw - 13} ${top + 34} L ${100 - hw + 3} ${top + 34}`}
            stroke={v("ink")}
            strokeWidth={2.5}
          />
          <rect
            x={100 - hw - 11}
            y={top + 42}
            width={11}
            height={9}
            rx={2}
            fill={v("danfo")}
            stroke={v("ink")}
            strokeWidth={2}
          />
        </g>
      )}
    </PoseGroup>
  );
}
