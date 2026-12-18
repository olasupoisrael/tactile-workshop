// src/components/profiles/BoyGirlPicker.tsx
// Two big tiles, "Boy" and "Girl", each showing the learner's own avatar in
// that look. Used by the welcome setup and the one-time ask on Home.
"use client";

import type { JSX } from "react";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import type { PupilGender } from "@/components/avatar/pivots";
import { buildPersonSpec, withChosenGender, type PupilDraft } from "@/lib/pupil-storage";

export function BoyGirlPicker({
  draft,
  onPick,
}: {
  draft: PupilDraft;
  onPick: (gender: PupilGender) => void;
}): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3" role="group" aria-label="Boy or girl">
      {(["boy", "girl"] as const).map((g) => (
        <button
          key={g}
          type="button"
          data-testid={`pick-gender-${g}`}
          onClick={() => onPick(g)}
          className="min-h-[132px] rounded-2xl border-2 border-b-4 border-line border-b-line-strong bg-surface p-3 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-danfo-lip hover:bg-danfo/15"
        >
          <AvatarBadge
            person={buildPersonSpec(withChosenGender(draft, g))}
            size={72}
            ring="ink"
            bg={g === "girl" ? "ankara" : "adire"}
            mood="happy"
            still
          />
          <span className="font-display font-black text-lg text-ink">{g === "girl" ? "Girl" : "Boy"}</span>
        </button>
      ))}
    </div>
  );
}
