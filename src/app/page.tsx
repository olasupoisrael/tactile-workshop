// src/app/page.tsx
// Cast v0 home index linking to Motor Park, the device-only pupil creator,
// and (in dev builds) the parts sheet.
import Link from "next/link";
import { Avatar } from "@/components/avatar/Avatar";
import { HomePupilStrip } from "@/components/pupil/HomePupilStrip";

export default function HomePage() {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <main className="min-h-screen bg-chalk text-ink flex flex-col">
      <header className="border-b-2 border-ink bg-danfo">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider">
              CAST V0 // WORKING BUILD
            </p>
            {/* TODO(name): working title only; game has no final name yet */}
            <h1 className="font-display text-2xl sm:text-4xl tracking-tight">
              Road Maths
            </h1>
            {/* TODO(voice): home tagline */}
            <p className="text-sm sm:text-base mt-1">
              Short stops with everyday Nigerian numbers.
            </p>
          </div>
          {isDev && (
            <Link
              href="/dev/parts"
              className="border-2 border-ink bg-chalk text-ink px-3 py-1.5 font-mono text-xs font-bold uppercase hover:bg-ink hover:text-danfo"
            >
              /dev/parts
            </Link>
          )}
        </div>
        <div className="h-2 bg-ink" />
        <div className="h-1 bg-danfo" />
        <div className="h-1 bg-ink" />
      </header>

      <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-start">
        <section className="border-2 border-ink bg-danfo p-5 flex flex-col sm:flex-row items-center gap-5">
          <Avatar who="conductor-seyi" pose="idle" mood="happy" height={220} />
          <div className="flex flex-col gap-3 items-start">
            <span className="bg-ink text-danfo px-2 py-0.5 font-mono text-xs font-bold uppercase">
              Stop 1
            </span>
            <h2 className="font-display text-2xl">
              Motor Park: guess the distance
            </h2>
            <p className="text-sm font-bold">
              Yaba, Yaba, Oshodi! Enter, enter!
            </p>
            <Link
              href="/motor-park"
              className="border-2 border-ink bg-ink text-danfo px-5 py-2.5 font-display text-base hover:bg-chalk hover:text-ink"
            >
              Open Motor Park
            </Link>
          </div>
        </section>

        <HomePupilStrip />
      </div>
    </main>
  );
}
