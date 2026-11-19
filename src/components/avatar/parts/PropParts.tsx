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

  if (spec.prop === "set-square") {
    const outer = `M ${hx - 6} ${hy + 4} L ${hx + 34} ${hy + 4} L ${hx - 6} ${hy - 44} Z`;
    const inner = `M ${hx + 1} ${hy - 3} L ${hx + 18} ${hy - 3} L ${hx + 1} ${hy - 24} Z`;
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(-14, ${hx}, ${hy})`}>
          <path d={`${outer} ${inner}`} fillRule="evenodd" {...propStyle(v("chalk"), stickerPass)} />
          {!stickerPass && (
            <g stroke={v("ink")} strokeWidth={2} strokeLinecap="round">
              <line x1={hx - 6} y1={hy - 12} x2={hx - 1} y2={hy - 12} />
              <line x1={hx - 6} y1={hy - 22} x2={hx - 1} y2={hy - 22} />
              <line x1={hx - 6} y1={hy - 32} x2={hx - 1} y2={hy - 32} />
              <line x1={hx + 6} y1={hy + 4} x2={hx + 6} y2={hy - 1} />
              <line x1={hx + 16} y1={hy + 4} x2={hx + 16} y2={hy - 1} />
            </g>
          )}
        </g>
      </PoseGroup>
    );
  }

  if (spec.prop === "tape-measure") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(-12, ${hx}, ${hy})`}>
          {/* Tailor's coiled golden tape measure with crisp metric hash marks */}
          <path
            d={`M ${hx - 4} ${hy - 28} C ${hx + 16} ${hy - 30}, ${hx + 22} ${hy - 6}, ${hx + 8} ${hy + 12}`}
            fill="none"
            stroke={v("ink")}
            strokeWidth={stickerPass ? STROKE.stickerUnderInk : 11}
            strokeLinecap="round"
          />
          {!stickerPass && (
            <>
              <path
                d={`M ${hx - 4} ${hy - 28} C ${hx + 16} ${hy - 30}, ${hx + 22} ${hy - 6}, ${hx + 8} ${hy + 12}`}
                fill="none"
                stroke={v("danfo")}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <circle cx={hx - 2} cy={hy - 12} r={11} {...propStyle(v("danfo"), false)} />
              <circle cx={hx - 2} cy={hy - 12} r={4.5} fill={v("chalk")} stroke={v("ink")} strokeWidth={2} />
              <g stroke={v("ink")} strokeWidth={1.8} strokeLinecap="round">
                <line x1={hx + 10} y1={hy - 18} x2={hx + 15} y2={hy - 18} />
                <line x1={hx + 12} y1={hy - 8} x2={hx + 17} y2={hy - 8} />
                <line x1={hx + 9} y1={hy + 2} x2={hx + 14} y2={hy + 2} />
              </g>
            </>
          )}
        </g>
      </PoseGroup>
    );
  }

  if (spec.prop === "stethoscope") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(-8, ${hx}, ${hy})`}>
          {/* Medical stethoscope U-tube + diaphragm chestpiece */}
          <path
            d={`M ${hx - 10} ${hy - 36} C ${hx - 12} ${hy - 10}, ${hx + 14} ${hy - 10}, ${hx + 12} ${hy - 36}`}
            fill="none"
            stroke={stickerPass ? v("chalk") : v("ink")}
            strokeWidth={stickerPass ? STROKE.stickerUnderInk : 5}
            strokeLinecap="round"
          />
          <path
            d={`M ${hx + 1} ${hy - 16} Q ${hx + 4} ${hy + 2} ${hx + 14} ${hy + 8}`}
            fill="none"
            stroke={stickerPass ? v("chalk") : v("ink")}
            strokeWidth={stickerPass ? STROKE.stickerUnderInk : 4.5}
            strokeLinecap="round"
          />
          <circle cx={hx + 16} cy={hy + 10} r={8.5} {...propStyle(v("chalk"), stickerPass)} />
          {!stickerPass && (
            <>
              <circle cx={hx + 16} cy={hy + 10} r={4} fill={v("leaf")} />
              <circle cx={hx - 10} cy={hy - 38} r={3.2} fill={v("chalk")} stroke={v("ink")} strokeWidth={2} />
              <circle cx={hx + 12} cy={hy - 38} r={3.2} fill={v("chalk")} stroke={v("ink")} strokeWidth={2} />
            </>
          )}
        </g>
      </PoseGroup>
    );
  }

  if (spec.prop === "tablet") {
    return (
      <PoseGroup id={id} transform={transforms.armRFore}>
        <g transform={`rotate(-12, ${hx}, ${hy})`}>
          <rect
            x={hx - 8}
            y={hy - 40}
            width={26}
            height={36}
            rx={3}
            {...propStyle(v("chalk"), stickerPass)}
          />
          {!stickerPass && (
            <>
              <rect x={hx - 5} y={hy - 36} width={20} height={26} rx={1.5} fill={v("adire")} />
              <rect x={hx - 2} y={hy - 31} width={14} height={4} fill={v("danfo")} />
              <rect x={hx - 2} y={hy - 24} width={9} height={4} fill={v("leaf")} />
              <rect x={hx - 2} y={hy - 17} width={12} height={3} fill={v("chalk")} />
              <circle cx={hx + 5} cy={hy - 7} r={1.7} fill={v("ink")} />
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
