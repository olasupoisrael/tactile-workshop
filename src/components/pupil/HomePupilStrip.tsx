// src/components/pupil/HomePupilStrip.tsx
// Shows the pupil's device-saved avatar badge on the home page with a link to /pupil.
"use client";

import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { useUiLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { usePupilPerson } from "@/lib/pupil-storage";
import { UI_COPY } from "@/lib/ui-copy";

export function HomePupilStrip() {
  const pupil = usePupilPerson();
  const uiLang = useUiLanguage();
  const copy = UI_COPY[uiLang];
  const motionEnabled = useMotionEnabled();

  return (
    <section className="rounded-2xl border-2 border-ink border-b-4 bg-chalk p-4 sm:p-5 flex flex-col items-start gap-4">
      <div className="flex items-center gap-4 w-full">
        <AvatarBadge
          person={pupil}
          size={64}
          ring="ink"
          bg="adire"
          mood="happy"
          still={!motionEnabled}
        />
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-mono text-xs font-bold uppercase text-ink/75">
            {copy.yourCharacter}
          </span>
          <h2 className="font-display text-xl truncate">{pupil.name}</h2>
          <p className="text-xs text-ink/80">{copy.savedOnDevice}</p>
        </div>
      </div>

      <Link
        href="/pupil"
        className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2 font-display text-sm inline-flex items-center hover:bg-danfo"
      >
        {copy.editAvatar}
      </Link>
    </section>
  );
}
