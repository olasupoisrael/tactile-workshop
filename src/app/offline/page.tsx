// src/app/offline/page.tsx
// Shown when a page that was never opened before is opened with no data.
// public/sw.js redirects here as /offline?from=<page>.
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { OfflineRetryLink } from "@/components/pwa/OfflineRetryLink";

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
            No internet
          </span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl leading-tight">
          This page isn&apos;t saved on this phone yet
        </h1>
        <p className="text-sm text-ink/85 leading-relaxed">
          Pages you have opened before still work without data. Open this one once when
          you have data, and it will work offline after that.
        </p>
        <p className="text-xs text-ink/70 leading-relaxed">
          To save the main pages in one go, open Settings, then More settings, then Save for offline.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href="/"
            className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 font-display text-sm uppercase inline-flex items-center justify-center hover:bg-ankara"
          >
            Go to Home
          </Link>
          <OfflineRetryLink className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-display text-sm uppercase inline-flex items-center justify-center hover:bg-danfo" />
        </div>
      </section>
    </main>
  );
}
