// src/app/opengraph-image.tsx
// Generates the static social share card (WhatsApp / OpenGraph) in CAST palette tokens.
import { ImageResponse } from "next/og";
import { APP_EDITION_LABEL, APP_NAME, APP_TAGLINE } from "@/config/brand";
import { PALETTE } from "@/config/palette";

export const alt = `${APP_NAME} — ${APP_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TOP_ROW_TILES: ReadonlyArray<{ kind: "plus" | "times"; bg: string; fg: string }> = [
  { kind: "plus", bg: PALETTE.adire, fg: PALETTE.chalk },
  { kind: "times", bg: PALETTE.leaf, fg: PALETTE.chalk },
];

const BOTTOM_ROW_TILES: ReadonlyArray<{ kind: "equals" | "diamond"; bg: string; fg: string }> = [
  { kind: "equals", bg: PALETTE.ankara, fg: PALETTE.ink },
  { kind: "diamond", bg: PALETTE.danfo, fg: PALETTE.ink },
];

function TileMark({ kind, fg }: { kind: "plus" | "times" | "equals" | "diamond"; fg: string }) {
  if (kind === "plus") {
    return (
      <svg width="44" height="44" viewBox="0 0 44 44">
        <path d="M22 8V36M8 22H36" stroke={fg} strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "times") {
    return (
      <svg width="44" height="44" viewBox="0 0 44 44">
        <path d="M11 11L33 33M33 11L11 33" stroke={fg} strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "equals") {
    return (
      <svg width="44" height="44" viewBox="0 0 44 44">
        <path d="M10 16H34M10 28H34" stroke={fg} strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="44" height="44" viewBox="0 0 44 44">
      <polygon points="22,6 38,22 22,38 6,22" fill={fg} />
    </svg>
  );
}

const BADGES: ReadonlyArray<{ label: string; bg: string; fg: string }> = [
  { label: "8 NIGERIAN WORLDS", bg: PALETTE.danfo, fg: PALETTE.ink },
  { label: "P1–6 & JSS–SSS", bg: PALETTE.adire, fg: PALETTE.chalk },
  { label: "5 LANGUAGES + VOICE", bg: PALETTE.leaf, fg: PALETTE.chalk },
  { label: "OFFLINE PWA", bg: PALETTE.chalk, fg: PALETTE.ink },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: PALETTE.chalk,
          border: `12px solid ${PALETTE.ink}`,
          color: PALETTE.ink,
          padding: 48,
        }}
      >
        {/* Top Danfo Accent Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: PALETTE.danfo,
            border: `4px solid ${PALETTE.ink}`,
            borderRadius: 20,
            padding: "14px 24px",
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 1.5,
            }}
          >
            {APP_EDITION_LABEL}
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              backgroundColor: PALETTE.ink,
              color: PALETTE.danfo,
              padding: "6px 16px",
              borderRadius: 12,
            }}
          >
            PLAY OFFLINE · ZERO ACCOUNTS
          </span>
        </div>

        {/* Center Brand Emblem + Title */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 44,
          }}
        >
          {/* 2x2 Tactile Emblem Tile (explicit 2-row flex for Satori) */}
          <div
            style={{
              width: 240,
              height: 240,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 14,
              padding: 20,
              backgroundColor: PALETTE.chalk,
              border: `6px solid ${PALETTE.ink}`,
              borderRadius: 32,
              boxShadow: `0 10px 0 ${PALETTE.ink}`,
            }}
          >
            {[TOP_ROW_TILES, BOTTOM_ROW_TILES].map((row, rowIdx) => (
              <div key={rowIdx} style={{ display: "flex", flexDirection: "row", gap: 14 }}>
                {row.map((tile) => (
                  <div
                    key={tile.kind}
                    style={{
                      width: 88,
                      height: 88,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: tile.bg,
                      border: `4px solid ${PALETTE.ink}`,
                      borderRadius: 16,
                    }}
                  >
                    <TileMark kind={tile.kind} fg={tile.fg} />
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              maxWidth: 780,
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 82,
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: -1.5,
              }}
            >
              {APP_NAME}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 32,
                fontWeight: 700,
                color: PALETTE.adire,
              }}
            >
              {APP_TAGLINE}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 24,
                lineHeight: 1.35,
              }}
            >
              Primary road stops to WAEC Core & Further Maths — native Nigerian voices, hands-on tools, and offline study.
            </div>
          </div>
        </div>

        {/* Bottom Feature Pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {BADGES.map((badge) => (
            <div
              key={badge.label}
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: badge.bg,
                color: badge.fg,
                border: `4px solid ${PALETTE.ink}`,
                borderRadius: 14,
                padding: "10px 20px",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {badge.label}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
