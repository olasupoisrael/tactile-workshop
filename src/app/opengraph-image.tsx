// src/app/opengraph-image.tsx
// Generates the static social share card (WhatsApp / X / OpenGraph) featuring the
// official SabiMaths "Sabi Slash" emblem in canonical CAST palette tokens.
import { ImageResponse } from "next/og";
import { SABI_SLASH_PATHS } from "@/components/brand/BrandLogo";
import { APP_EDITION_LABEL, APP_NAME, APP_TAGLINE } from "@/config/brand";
import { PALETTE } from "@/config/palette";

export const alt = `${APP_NAME} — ${APP_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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

        {/* Center Sabi Slash Emblem + Title */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 44,
          }}
        >
          <div
            style={{
              width: 240,
              height: 240,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: PALETTE.ink,
              border: `6px solid ${PALETTE.ink}`,
              borderRadius: 48,
              boxShadow: `0 12px 0 ${PALETTE.danfo}`,
            }}
          >
            <svg width="212" height="212" viewBox="0 0 128 128">
              <path d={SABI_SLASH_PATHS.upperS} fill={PALETTE.chalk} />
              <path d={SABI_SLASH_PATHS.lowerS} fill={PALETTE.chalk} />
              <path d={SABI_SLASH_PATHS.slash} fill={PALETTE.danfo} />
            </svg>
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
