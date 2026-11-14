// src/components/pupil/HomePupilStrip.tsx
// Shows the pupil's device-saved avatar on the home page with a link to /pupil.
"use client";

import Link from "next/link";
import { Avatar } from "@/components/avatar/Avatar";
import { usePupilPerson } from "@/lib/pupil-storage";

export function HomePupilStrip() {
  const pupil = usePupilPerson();

  return (
    <section className="border-2 border-ink bg-chalk p-5 flex flex-col items-start gap-4">
      <div className="flex items-center gap-4 w-full">
        <div className="border-2 border-ink bg-adire px-3 py-2 shrink-0">
          <Avatar person={pupil} pose="idle" mood="happy" height={120} />
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-mono text-xs font-bold uppercase">Your character</span>
          <h2 className="font-display text-xl truncate">{pupil.name}</h2>
          {/* TODO(voice): home pupil note */}
          <p className="text-xs">Saved on this phone only.</p>
        </div>
      </div>

      <Link
        href="/pupil"
        className="border-2 border-ink bg-chalk text-ink px-4 py-2 font-display text-sm hover:bg-danfo"
      >
        Edit pupil
      </Link>
    </section>
  );
}
