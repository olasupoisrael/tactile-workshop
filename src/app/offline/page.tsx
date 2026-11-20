// src/app/offline/page.tsx
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { APP_NAME } from "@/config/brand";

export default function OfflinePage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-chalk text-ink flex items-center justify-center p-4"
    >
      <section className="max-w-md w-full rounded-2xl border-2 border-ink border-b-4 bg-chalk p-6 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo size={40} variant="dark" className="shrink-0" />
          <span className="w-fit rounded-full border-2 border-ink bg-danfo text-ink px-3 py-1 font-mono text-xs font-bold uppercase">
            Offline Mode
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl leading-tight">
          {APP_NAME} saves everything on your device
        </h1>
        <p className="text-sm text-ink/85 leading-relaxed">
          You are offline right now and this stop has not been cached yet. Return to
          your Home Map or any stop you visited before to keep practising with zero data.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href="/"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 font-display text-sm uppercase inline-flex items-center justify-center hover:bg-ankara"
          >
            Back to Map
          </Link>
          <Link
            href="/pupil"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-mono text-xs font-bold uppercase inline-flex items-center justify-center hover:bg-danfo"
          >
            Open Pupil Studio
          </Link>
        </div>
      </section>
    </main>
  );
}
