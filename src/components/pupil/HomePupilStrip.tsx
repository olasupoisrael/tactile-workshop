// src/components/pupil/HomePupilStrip.tsx
// Shows the pupil's device-saved avatar badge on the home page with a link to /pupil.
"use client";

import Link from "next/link";
import { AvatarBadge } from "@/components/avatar/AvatarBadge";
import { useLanguage } from "@/lib/language-prefs";
import { useMotionEnabled } from "@/lib/motion-prefs";
import { usePupilPerson } from "@/lib/pupil-storage";

export function HomePupilStrip() {
  const pupil = usePupilPerson();
  const lang = useLanguage();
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
            {lang === "pcm" ? "Your person" : "Your character"}
          </span>
          <h2 className="font-display text-xl truncate">{pupil.name}</h2>
          {/* TODO(voice): home pupil note */}
          <p className="text-xs text-ink/80">
            {lang === "pcm"
              ? "E save for dis phone only."
              : "Saved on this device only."}
          </p>
        </div>
      </div>

      <Link
        href="/pupil"
        className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2 font-display text-sm inline-flex items-center hover:bg-danfo"
      >
        {lang === "pcm" ? "Change pupil" : "Edit pupil"}
      </Link>
    </section>
  );
}
