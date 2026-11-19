// src/components/avatar/parts/HairParts.tsx
// All six hairstyles (hairRim 2-unit outline) and three headwear types.

import { v } from "@/config/palette";
import { STROKE } from "../pivots";
import { PoseGroup } from "./PoseGroup";
import type { AvatarTransforms, PartContext } from "./types";

function hairStyleProps(stickerPass?: boolean) {
  if (stickerPass) {
    return {
      fill: v("chalk"),
      stroke: v("chalk"),
      strokeWidth: STROKE.stickerUnderHair,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };
  }
  return {
    fill: v("ink"),
    stroke: v("hairRim"),
    strokeWidth: STROKE.hairRim,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

function headwearStyleProps(color: string, stickerPass?: boolean) {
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
    fill: color,
    stroke: v("ink"),
    strokeWidth: STROKE.ink,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

function curvedStrandPath(
  x0: number,
  y0: number,
  xm: number,
  ym: number,
  x1: number,
  y1: number,
  rTop: number,
  rBot: number,
): string {
  // Smooth tapering braid strand from hairline down over shoulder.
  return [
    `M ${(x0 - rTop).toFixed(1)} ${y0.toFixed(1)}`,
    `Q ${(xm - rTop).toFixed(1)} ${ym.toFixed(1)} ${(x1 - rBot).toFixed(1)} ${y1.toFixed(1)}`,
    `A ${rBot.toFixed(1)} ${rBot.toFixed(1)} 0 0 0 ${(x1 + rBot).toFixed(1)} ${y1.toFixed(1)}`,
    `Q ${(xm + rTop).toFixed(1)} ${ym.toFixed(1)} ${(x0 + rTop).toFixed(1)} ${y0.toFixed(1)}`,
    "Z",
  ].join(" ");
}

export function HairBackPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { spec, geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "hair-back";
  const cx = geo.headCenter.x;
  const cy = geo.headCenter.y;
  const top = geo.headTopY;
  const rx = geo.headWidth / 2;
  const ry = geo.headHeight / 2;

  if (spec.headwear === "hijab") {
    const color = v(spec.headwearColor ?? "adire");
    const shBackW = geo.torsoWidth / 2 + 12;
    const backBot = geo.torsoTopY + (spec.size === "adult" ? 30 : 24);
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx} ${top - 11}`,
            `C ${cx + rx + 10} ${top - 9}, ${cx + rx + 13} ${cy + 6}, ${cx + shBackW} ${backBot}`,
            `Q ${cx} ${backBot + 14} ${cx - shBackW} ${backBot}`,
            `C ${cx - rx - 13} ${cy + 6}, ${cx - rx - 10} ${top - 9}, ${cx} ${top - 11}`,
            "Z",
          ].join(" ")}
          {...headwearStyleProps(color, stickerPass)}
        />
      </PoseGroup>
    );
  }

  if (spec.hair === "afro") {
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx} ${top - 22}`,
            `C ${cx + 22} ${top - 24}, ${cx + 38} ${top - 10}, ${cx + 42} ${top + 4}`,
            `C ${cx + 56} ${top + 8}, ${cx + rx + 20} ${cy - 4}, ${cx + rx + 12} ${cy + 12}`,
            `C ${cx + rx + 14} ${cy + 26}, ${cx + rx + 2} ${cy + 34}, ${cx + rx - 10} ${cy + 26}`,
            `L ${cx - rx + 10} ${cy + 26}`,
            `C ${cx - rx - 2} ${cy + 34}, ${cx - rx - 14} ${cy + 26}, ${cx - rx - 12} ${cy + 12}`,
            `C ${cx - rx - 20} ${cy - 4}, ${cx - 56} ${top + 8}, ${cx - 42} ${top + 4}`,
            `C ${cx - 38} ${top - 10}, ${cx - 22} ${top - 24}, ${cx} ${top - 22}`,
            "Z",
          ].join(" ")}
          {...hairStyleProps(stickerPass)}
        />
      </PoseGroup>
    );
  }

  if (spec.hair === "braids") {
    const endY = geo.torsoTopY + (spec.size === "adult" ? 50 : 38);
    const startY = cy - 10;
    const hs = hairStyleProps(stickerPass);
    const cuffFill = v("danfo");
    return (
      <PoseGroup id={id} transform={transforms.head}>
        {/* Natural softly curved shoulder-draping box braids (3 per side). */}
        <path
          d={curvedStrandPath(cx - rx + 6, startY, cx - rx - 14, cy + 28, cx - rx - 12, endY - 8, 5.5, 4.5)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx - rx + 2, startY + 6, cx - rx - 7, cy + 32, cx - rx - 4, endY, 5.5, 4.5)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx - rx + 12, startY + 10, cx - rx + 2, cy + 34, cx - rx + 5, endY - 6, 5, 4)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 6, startY, cx + rx + 14, cy + 28, cx + rx + 12, endY - 8, 5.5, 4.5)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 2, startY + 6, cx + rx + 7, cy + 32, cx + rx + 4, endY, 5.5, 4.5)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 12, startY + 10, cx + rx - 2, cy + 34, cx + rx - 5, endY - 6, 5, 4)}
          {...hs}
        />
        {!stickerPass && (
          <g fill={cuffFill} stroke={v("ink")} strokeWidth={1.6}>
            <rect x={cx - rx - 16} y={endY - 19} width={9} height={5} rx={2} />
            <rect x={cx - rx - 8} y={endY - 11} width={9} height={5} rx={2} />
            <rect x={cx + rx + 7} y={endY - 19} width={9} height={5} rx={2} />
            <rect x={cx + rx - 1} y={endY - 11} width={9} height={5} rx={2} />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.hair === "cornrows") {
    const hs = hairStyleProps(stickerPass);
    const tipY = cy + ry * 0.78;
    return (
      <PoseGroup id={id} transform={transforms.head}>
        {/* Short gathered cornrow plait ends peeking neatly behind jawline/neck. */}
        <path
          d={curvedStrandPath(cx - rx + 14, cy + 12, cx - rx + 8, cy + 34, cx - rx + 6, tipY + 10, 5.5, 4)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 14, cy + 12, cx + rx - 8, cy + 34, cx + rx - 6, tipY + 10, 5.5, 4)}
          {...hs}
        />
        {!stickerPass && (
          <g stroke={v("hairRim")} strokeWidth={2} strokeLinecap="round">
            <line x1={cx - rx + 2} y1={tipY + 4} x2={cx - rx + 10} y2={tipY + 4} />
            <line x1={cx + rx - 10} y1={tipY + 4} x2={cx + rx - 2} y2={tipY + 4} />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.hair === "puffs") {
    const hs = hairStyleProps(stickerPass);
    const puffY = top + 4;
    const puffDx = 30;
    const puffR = 16;
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <circle cx={cx - puffDx} cy={puffY} r={puffR} {...hs} />
        <circle cx={cx + puffDx} cy={puffY} r={puffR} {...hs} />
        {!stickerPass && (
          <g fill="none" stroke={v("hairRim")} strokeWidth={1.8} strokeLinecap="round">
            <path d={`M ${cx - puffDx - 8} ${puffY - 4} Q ${cx - puffDx} ${puffY - 11} ${cx - puffDx + 7} ${puffY - 4}`} />
            <path d={`M ${cx + puffDx - 7} ${puffY - 4} Q ${cx + puffDx} ${puffY - 11} ${cx + puffDx + 8} ${puffY - 4}`} />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.hair === "locs") {
    const endY = geo.torsoTopY + (spec.size === "adult" ? 44 : 34);
    const startY = cy - 12;
    const hs = hairStyleProps(stickerPass);
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={curvedStrandPath(cx - rx + 5, startY, cx - rx - 15, cy + 24, cx - rx - 13, endY - 10, 6.2, 5.4)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx - rx + 2, startY + 5, cx - rx - 7, cy + 29, cx - rx - 5, endY, 6.2, 5.4)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx - rx + 11, startY + 9, cx - rx + 2, cy + 32, cx - rx + 4, endY - 5, 5.8, 5)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 5, startY, cx + rx + 15, cy + 24, cx + rx + 13, endY - 10, 6.2, 5.4)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 2, startY + 5, cx + rx + 7, cy + 29, cx + rx + 5, endY, 6.2, 5.4)}
          {...hs}
        />
        <path
          d={curvedStrandPath(cx + rx - 11, startY + 9, cx + rx - 2, cy + 32, cx + rx - 4, endY - 5, 5.8, 5)}
          {...hs}
        />
        {!stickerPass && (
          <g stroke={v("hairRim")} strokeWidth={1.8} strokeLinecap="round">
            <line x1={cx - rx - 17} y1={cy + 20} x2={cx - rx - 8} y2={cy + 22} />
            <line x1={cx - rx - 11} y1={cy + 36} x2={cx - rx - 1} y2={cy + 38} />
            <line x1={cx + rx + 8} y1={cy + 22} x2={cx + rx + 17} y2={cy + 20} />
            <line x1={cx + rx + 1} y1={cy + 38} x2={cx + rx + 11} y2={cy + 36} />
          </g>
        )}
      </PoseGroup>
    );
  }

  return stickerPass ? null : <g id="hair-back" />;
}

export function HairFrontPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { spec, geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "hair-front";

  // Hijab covers the hair completely.
  if (spec.headwear === "hijab" || spec.hair === "bald") {
    return stickerPass ? null : <g id="hair-front" />;
  }

  const cx = geo.headCenter.x;
  const top = geo.headTopY;
  const rx = geo.headWidth / 2;
  const cy = geo.headCenter.y;
  const hs = hairStyleProps(stickerPass);

  if (spec.hair === "low-cut") {
    // Crisp Nigerian low-cut fade: clean temple shape-up and short sideburns.
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 1} ${cy - 1}`,
            `L ${cx - rx - 1} ${top + 24}`,
            `C ${cx - rx - 1} ${top - 5}, ${cx + rx + 1} ${top - 5}, ${cx + rx + 1} ${top + 24}`,
            `L ${cx + rx - 1} ${cy - 1}`,
            `L ${cx + rx - 5} ${cy - 1}`,
            `L ${cx + rx - 7} ${top + 17}`,
            `Q ${cx} ${top + 15} ${cx - rx + 7} ${top + 17}`,
            `L ${cx - rx + 5} ${cy - 1}`,
            "Z",
          ].join(" ")}
          {...hs}
        />
      </PoseGroup>
    );
  }

  if (spec.hair === "short-natural") {
    // Cohesive coiled crown with subtle organic curl scallops & crisp tapered temples.
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 1} ${cy - 2}`,
            `L ${cx - rx - 3} ${top + 22}`,
            `Q ${cx - rx - 5} ${top + 5} ${cx - 24} ${top - 6}`,
            `Q ${cx - 12} ${top - 15} ${cx} ${top - 11}`,
            `Q ${cx + 12} ${top - 15} ${cx + 24} ${top - 6}`,
            `Q ${cx + rx + 5} ${top + 5} ${cx + rx + 3} ${top + 22}`,
            `L ${cx + rx - 1} ${cy - 2}`,
            `L ${cx + rx - 5} ${cy - 4}`,
            `Q ${cx + rx - 7} ${top + 18} ${cx + 18} ${top + 15}`,
            `Q ${cx} ${top + 18} ${cx - 18} ${top + 15}`,
            `Q ${cx - rx + 7} ${top + 18} ${cx - rx + 5} ${cy - 4}`,
            "Z",
          ].join(" ")}
          {...hs}
        />
      </PoseGroup>
    );
  }

  if (spec.hair === "afro") {
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 2} ${cy - 6}`,
            `Q ${cx - rx * 0.55} ${top + 14} ${cx} ${top + 12}`,
            `Q ${cx + rx * 0.55} ${top + 14} ${cx + rx - 2} ${cy - 6}`,
            `C ${cx + rx + 8} ${cy - 22}, ${cx + rx * 0.7} ${top - 10}, ${cx} ${top - 10}`,
            `C ${cx - rx * 0.7} ${top - 10}, ${cx - rx - 8} ${cy - 22}, ${cx - rx + 2} ${cy - 6}`,
            "Z",
          ].join(" ")}
          {...hs}
        />
      </PoseGroup>
    );
  }

  if (spec.hair === "cornrows") {
    // Scalloped braided ridges along crown + clear radial part lines.
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 2} ${cy - 6}`,
            `C ${cx - rx - 1} ${top + 12}, ${cx - rx + 4} ${top - 2}, ${cx - 18} ${top - 5}`,
            `Q ${cx - 9} ${top - 10} ${cx} ${top - 7}`,
            `Q ${cx + 9} ${top - 10} ${cx + 18} ${top - 5}`,
            `C ${cx + rx - 4} ${top - 2}, ${cx + rx + 1} ${top + 12}, ${cx + rx - 2} ${cy - 6}`,
            `Q ${cx} ${top + 19} ${cx - rx + 2} ${cy - 6}`,
            "Z",
          ].join(" ")}
          {...hs}
        />
        {!stickerPass && (
          <g fill="none" stroke={v("hairRim")} strokeWidth={1.8} strokeLinecap="round">
            <path d={`M ${cx - 25} ${top + 22} Q ${cx - 21} ${top + 4} ${cx - 14} ${top - 4}`} />
            <path d={`M ${cx - 13} ${top + 19} Q ${cx - 11} ${top + 2} ${cx - 7} ${top - 6}`} />
            <path d={`M ${cx} ${top + 18} L ${cx} ${top - 7}`} />
            <path d={`M ${cx + 13} ${top + 19} Q ${cx + 11} ${top + 2} ${cx + 7} ${top - 6}`} />
            <path d={`M ${cx + 25} ${top + 22} Q ${cx + 21} ${top + 4} ${cx + 14} ${top - 4}`} />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.hair === "puffs") {
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 2} ${cy - 6}`,
            `C ${cx - rx - 1} ${top - 5}, ${cx - 6} ${top - 7}, ${cx} ${top - 4}`,
            `C ${cx + 6} ${top - 7}, ${cx + rx + 1} ${top - 5}, ${cx + rx - 2} ${cy - 6}`,
            `Q ${cx + 12} ${top + 17} ${cx} ${top + 14}`,
            `Q ${cx - 12} ${top + 17} ${cx - rx + 2} ${cy - 6}`,
            "Z",
          ].join(" ")}
          {...hs}
        />
        {!stickerPass && (
          <g>
            <line x1={cx} y1={top - 4} x2={cx} y2={top + 14} stroke={v("hairRim")} strokeWidth={1.9} strokeLinecap="round" />
            <rect
              x={cx - 28}
              y={top + 4}
              width={11}
              height={5.5}
              rx={2.5}
              transform={`rotate(-32, ${cx - 22}, ${top + 7})`}
              fill={v("danfo")}
              stroke={v("ink")}
              strokeWidth={1.8}
            />
            <rect
              x={cx + 17}
              y={top + 4}
              width={11}
              height={5.5}
              rx={2.5}
              transform={`rotate(32, ${cx + 22}, ${top + 7})`}
              fill={v("danfo")}
              stroke={v("ink")}
              strokeWidth={1.8}
            />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.hair === "locs") {
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 1} ${cy - 5}`,
            `C ${cx - rx - 3} ${top - 7}, ${cx - 8} ${top - 9}, ${cx} ${top - 7}`,
            `C ${cx + 8} ${top - 9}, ${cx + rx + 3} ${top - 7}, ${cx + rx - 1} ${cy - 5}`,
            `Q ${cx + 14} ${top + 18} ${cx} ${top + 16}`,
            `Q ${cx - 14} ${top + 18} ${cx - rx + 1} ${cy - 5}`,
            "Z",
          ].join(" ")}
          {...hs}
        />
        {!stickerPass && (
          <g fill="none" stroke={v("hairRim")} strokeWidth={2} strokeLinecap="round">
            <path d={`M ${cx - 16} ${top - 5} Q ${cx - 18} ${top + 6} ${cx - 14} ${top + 16}`} />
            <path d={`M ${cx} ${top - 7} L ${cx} ${top + 16}`} />
            <path d={`M ${cx + 16} ${top - 5} Q ${cx + 18} ${top + 6} ${cx + 14} ${top + 16}`} />
          </g>
        )}
      </PoseGroup>
    );
  }

  // braids: center-parted hairline feeding smoothly to the side strands.
  return (
    <PoseGroup id={id} transform={transforms.head}>
      <path
        d={[
          `M ${cx - rx + 1} ${cy - 6}`,
          `C ${cx - rx - 2} ${top - 6}, ${cx - 6} ${top - 7}, ${cx} ${top - 5}`,
          `C ${cx + 6} ${top - 7}, ${cx + rx + 2} ${top - 6}, ${cx + rx - 1} ${cy - 6}`,
          `Q ${cx + 12} ${top + 17} ${cx} ${top + 14}`,
          `Q ${cx - 12} ${top + 17} ${cx - rx + 1} ${cy - 6}`,
          "Z",
        ].join(" ")}
        {...hs}
      />
      {!stickerPass && (
        <g fill="none" stroke={v("hairRim")} strokeWidth={1.9} strokeLinecap="round">
          <line x1={cx} y1={top - 5} x2={cx} y2={top + 14} />
          <path d={`M ${cx - 6} ${top} Q ${cx - 20} ${top + 3} ${cx - rx + 4} ${cy - 6}`} />
          <path d={`M ${cx + 6} ${top} Q ${cx + 20} ${top + 3} ${cx + rx - 4} ${cy - 6}`} />
        </g>
      )}
    </PoseGroup>
  );
}

export function HeadwearPart({
  ctx,
  transforms,
}: {
  ctx: PartContext;
  transforms: AvatarTransforms;
}) {
  const { spec, geo, stickerPass } = ctx;
  const id = stickerPass ? undefined : "headwear";
  if (!spec.headwear) {
    return stickerPass ? null : <g id="headwear" />;
  }

  const cx = geo.headCenter.x;
  const cy = geo.headCenter.y;
  const top = geo.headTopY;
  const rx = geo.headWidth / 2;
  const ry = geo.headHeight / 2;
  const color = v(spec.headwearColor ?? "danfo");
  const hw = headwearStyleProps(color, stickerPass);

  if (spec.headwear === "cap") {
    // Classic 6-panel baseball cap: paneled dome hugging crown + angled front/side peak.
    const inkStroke = spec.headwearColor === "ink" ? v("chalk") : v("ink");
    return (
      <PoseGroup id={id} transform={transforms.head}>
        {/* Crown */}
        <path
          d={`M ${cx - rx - 1} ${top + 22} C ${cx - rx} ${top - 10}, ${cx + rx} ${top - 10}, ${cx + rx + 1} ${top + 22} Q ${cx} ${top + 16} ${cx - rx - 1} ${top + 22} Z`}
          {...hw}
        />
        {!stickerPass && (
          <g fill="none" stroke={inkStroke} strokeWidth={2.2} strokeLinecap="round">
            <path d={`M ${cx} ${top - 6} Q ${cx - 14} ${top + 6} ${cx - 15} ${top + 18}`} />
            <path d={`M ${cx} ${top - 6} Q ${cx + 14} ${top + 6} ${cx + 15} ${top + 18}`} />
            <circle cx={cx} cy={top - 6} r={3} fill={inkStroke} stroke="none" />
          </g>
        )}
        {/* Curved curved-peak visor + dark under-brim */}
        <path
          d={`M ${cx - rx + 10} ${top + 21} Q ${cx + 12} ${top + 11} ${cx + rx + 16} ${top + 23} Q ${cx + 12} ${top + 30} ${cx - rx + 10} ${top + 21} Z`}
          {...hw}
        />
        {!stickerPass && (
          <path
            d={`M ${cx - rx + 14} ${top + 23} Q ${cx + 12} ${top + 28} ${cx + rx + 10} ${top + 23}`}
            fill="none"
            stroke={inkStroke}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        )}
      </PoseGroup>
    );
  }

  if (spec.headwear === "headtie") {
    // Sculptural tiered Nigerian gele wrap with asymmetric side fold/knot (mamaput.png ref).
    return (
      <PoseGroup id={id} transform={transforms.head}>
        {/* Asymmetric tucked knot/rosette peeking on left temple */}
        <path
          d={`M ${cx - rx - 6} ${top + 24} C ${cx - rx - 20} ${top + 18}, ${cx - rx - 20} ${top - 2}, ${cx - rx - 4} ${top - 4} Z`}
          {...hw}
        />
        {/* Main sculpted gele crown */}
        <path
          d={`M ${cx - rx - 10} ${top + 26} C ${cx - rx - 16} ${top - 10}, ${cx - 10} ${top - 20}, ${cx + 8} ${top - 13} C ${cx + rx + 12} ${top - 16}, ${cx + rx + 12} ${top + 8}, ${cx + rx + 3} ${top + 26} Q ${cx} ${top + 15} ${cx - rx - 10} ${top + 26} Z`}
          {...hw}
        />
        {!stickerPass && (
          <g fill="none" stroke={v("ink")} strokeWidth={2.6} strokeLinecap="round">
            <path d={`M ${cx - rx - 7} ${top + 17} Q ${cx} ${top + 4} ${cx + rx + 3} ${top + 16}`} />
            <path d={`M ${cx - rx - 5} ${top + 6} Q ${cx} ${top - 5} ${cx + rx + 1} ${top + 4}`} />
            <path d={`M ${cx - rx + 4} ${top - 4} Q ${cx - 2} ${top - 13} ${cx + 14} ${top - 7}`} />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.headwear === "hard-hat") {
    // Safety engineer helmet: domed shell, central ridge & stiff curved brim.
    const ridgeStroke = spec.headwearColor === "ink" ? v("chalk") : v("ink");
    return (
      <PoseGroup id={id} transform={transforms.head}>
        {/* Safety shell */}
        <path
          d={`M ${cx - rx - 4} ${top + 20} C ${cx - rx - 5} ${top - 14}, ${cx + rx + 5} ${top - 14}, ${cx + rx + 4} ${top + 20} Z`}
          {...hw}
        />
        {!stickerPass && (
          <path
            d={`M ${cx - 6} ${top + 16} L ${cx - 4} ${top - 10} Q ${cx} ${top - 14} ${cx + 4} ${top - 10} L ${cx + 6} ${top + 16}`}
            fill="none"
            stroke={ridgeStroke}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {/* Stiff protective front/side brim */}
        <path
          d={`M ${cx - rx - 8} ${top + 20} Q ${cx + 6} ${top + 12} ${cx + rx + 18} ${top + 21} Q ${cx + 6} ${top + 27} ${cx - rx - 8} ${top + 20} Z`}
          {...hw}
        />
      </PoseGroup>
    );
  }

  if (spec.headwear === "fila") {
    // Classic Nigerian folded Yoruba Fila cap leaning gracefully toward one temple.
    const trimStroke = spec.headwearColor === "danfo" ? v("ink") : v("danfo");
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx - 2} ${top + 22}`,
            `L ${cx - rx + 2} ${top - 4}`,
            `Q ${cx + 4} ${top - 14} ${cx + rx + 6} ${top - 8}`,
            `L ${cx + rx + 2} ${top + 22}`,
            `Q ${cx} ${top + 15} ${cx - rx - 2} ${top + 22}`,
            "Z",
          ].join(" ")}
          {...hw}
        />
        {!stickerPass && (
          <g fill="none" strokeLinecap="round">
            <path
              d={`M ${cx - rx} ${top + 13} Q ${cx + 2} ${top + 5} ${cx + rx + 2} ${top + 13}`}
              stroke={trimStroke}
              strokeWidth={3.2}
            />
            <path
              d={`M ${cx - rx + 4} ${top + 4} Q ${cx + 6} ${top - 4} ${cx + rx + 3} ${top + 2}`}
              stroke={v("ink")}
              strokeWidth={2.2}
            />
          </g>
        )}
      </PoseGroup>
    );
  }

  if (spec.headwear === "nurse-cap") {
    // Crisp peaked clinic nurse cap in Chalk with emerald Leaf or accent cross badge.
    const badgeColor = spec.headwearColor === "chalk" ? v("leaf") : color;
    return (
      <PoseGroup id={id} transform={transforms.head}>
        <path
          d={[
            `M ${cx - rx + 4} ${top + 16}`,
            `L ${cx - rx + 10} ${top - 10}`,
            `Q ${cx} ${top - 16} ${cx + rx - 10} ${top - 10}`,
            `L ${cx + rx - 4} ${top + 16}`,
            `Q ${cx} ${top + 11} ${cx - rx + 4} ${top + 16}`,
            "Z",
          ].join(" ")}
          {...headwearStyleProps(v("chalk"), stickerPass)}
        />
        {!stickerPass && (
          <g>
            <path
              d={`M ${cx - rx + 6} ${top + 11} Q ${cx} ${top + 6} ${cx + rx - 6} ${top + 11}`}
              fill="none"
              stroke={badgeColor}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
            <rect x={cx - 2.5} y={top - 7} width={5} height={13} rx={1} fill={badgeColor} />
            <rect x={cx - 6.5} y={top - 3} width={13} height={5} rx={1} fill={badgeColor} />
          </g>
        )}
      </PoseGroup>
    );
  }

  // hijab: authentic draped headscarf fitting snugly under the chin & flowing over shoulders/chest.
  const chinY = cy + ry * 0.91;
  const jawY = cy + ry * 0.64;
  const shW = geo.torsoWidth / 2 + 12;
  const shoulderY = geo.torsoTopY + 18;
  const chestDrop = geo.torsoTopY + (spec.size === "adult" ? 50 : 38);

  const outerHijab = [
    `M ${cx} ${top - 11}`,
    `C ${cx + rx + 10} ${top - 9}, ${cx + rx + 11} ${cy - 4}, ${cx + rx + 5} ${jawY}`,
    `C ${cx + rx + 8} ${chinY - 6}, ${cx + shW} ${geo.torsoTopY + 2}, ${cx + shW} ${shoulderY}`,
    `Q ${cx + shW * 0.56} ${chestDrop - 2} ${cx} ${chestDrop + 6}`,
    `Q ${cx - shW * 0.56} ${chestDrop - 2} ${cx - shW} ${shoulderY}`,
    `C ${cx - shW} ${geo.torsoTopY + 2}, ${cx - rx - 8} ${chinY - 6}, ${cx - rx - 5} ${jawY}`,
    `C ${cx - rx - 11} ${cy - 4}, ${cx - rx - 10} ${top - 9}, ${cx} ${top - 11}`,
    "Z",
  ].join(" ");

  const innerFaceOpening = [
    `M ${cx} ${top + 16}`,
    `Q ${cx + rx * 0.58} ${top + 16} ${cx + rx - 6} ${cy - 10}`,
    `C ${cx + rx - 4} ${cy + 10}, ${cx + rx * 0.78} ${jawY - 2}, ${cx} ${chinY}`,
    `C ${cx - rx * 0.78} ${jawY - 2}, ${cx - rx + 4} ${cy + 10}, ${cx - rx + 6} ${cy - 10}`,
    `Q ${cx - rx * 0.58} ${top + 16} ${cx} ${top + 16}`,
    "Z",
  ].join(" ");

  const seamStroke = spec.headwearColor === "ink" ? v("chalk") : v("ink");

  return (
    <PoseGroup id={id} transform={transforms.head}>
      <path d={`${outerHijab} ${innerFaceOpening}`} fillRule="evenodd" {...hw} />
      {!stickerPass && (
        <g fill="none" stroke={seamStroke} strokeLinecap="round">
          {/* Crown wrap seam */}
          <path
            d={`M ${cx - rx - 4} ${top + 9} Q ${cx - 6} ${top + 1} ${cx + rx - 8} ${top + 11}`}
            strokeWidth={2.4}
          />
          {/* Classic pinned/wrapped diagonal front drape across chin toward shoulder */}
          <path
            d={`M ${cx - 12} ${chinY + 2} Q ${cx + 10} ${geo.torsoTopY + 18} ${cx + shW - 5} ${shoulderY + 4}`}
            strokeWidth={2.6}
          />
          {/* Gentle lower cloth fold */}
          <path
            d={`M ${cx - shW + 14} ${chestDrop - 12} Q ${cx - 4} ${chestDrop - 1} ${cx + 18} ${chestDrop - 7}`}
            strokeWidth={2.2}
          />
        </g>
      )}
    </PoseGroup>
  );
}
