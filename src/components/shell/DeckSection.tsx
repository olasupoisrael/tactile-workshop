import type React from "react";

interface DeckSectionProps {
  code: string;
  title: string;
  badge?: string;
  badgeTone?: "brass" | "patina" | "laterite" | "cast-iron";
  children: React.ReactNode;
  testId?: string;
}

const BADGE_TONE_CLASSES: Record<
  NonNullable<DeckSectionProps["badgeTone"]>,
  string
> = {
  brass: "bg-brass/20 text-cast-iron border border-brass",
  patina: "bg-patina/20 text-cast-iron border border-patina",
  laterite: "bg-laterite text-paper",
  "cast-iron": "bg-cast-iron text-paper",
};

/**
 * Workshop Paper surface plate mounted inside the Cast Iron instrument deck,
 * complete with corner mechanical rivets and hairline borders.
 */
export function DeckSection({
  code,
  title,
  badge,
  badgeTone = "cast-iron",
  children,
  testId,
}: DeckSectionProps) {
  return (
    <section
      data-testid={testId}
      className="relative wk-paper-plate p-3.5 shadow-none"
    >
      {/* Mechanical Corner Rivets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 w-1.5 h-1.5 bg-cast-iron/35 rounded-panel"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-cast-iron/35 rounded-panel"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 w-1.5 h-1.5 bg-cast-iron/35 rounded-panel"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 w-1.5 h-1.5 bg-cast-iron/35 rounded-panel"
      />

      <header className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-cast-iron/15 pl-2 pr-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 bg-cast-iron text-paper rounded-panel tabular-nums">
            {code}
          </span>
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-cast-iron">
            {title}
          </h2>
        </div>
        {badge ? (
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-panel tabular-nums ${BADGE_TONE_CLASSES[badgeTone]}`}
          >
            {badge}
          </span>
        ) : null}
      </header>

      <div className="space-y-3">{children}</div>
    </section>
  );
}
