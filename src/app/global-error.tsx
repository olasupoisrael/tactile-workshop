"use client";
// src/app/global-error.tsx
// Last-resort screen when the app itself crashes. Sends the crash to Sentry
// (src/lib/error-reporting.ts, personal data scrubbed) and offers a way back.
// It replaces the root layout, so it brings its own <html>, <body> and styles.
import { useEffect } from "react";
import { Andika, Nunito } from "next/font/google";
import { reportError } from "@/lib/error-reporting";
import "./globals.css";

// Same fonts as the root layout, which this screen replaces.
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["700", "800", "900"], display: "swap" });
const andika = Andika({ variable: "--font-andika", subsets: ["latin"], weight: ["400", "700"], display: "swap" });

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    reportError(error, "global-error");
  }, [error]);

  return (
    <html lang="en-NG" className={`${nunito.variable} ${andika.variable} h-full antialiased`}>
      <body className="min-h-full bg-canvas text-ink font-sans">
        <main className="min-h-screen bg-chalk text-ink flex items-center justify-center p-4">
          <section className="max-w-md w-full rounded-2xl border-2 border-ink border-b-4 bg-chalk p-6 flex flex-col gap-4">
            <h1 className="font-display text-2xl sm:text-3xl leading-tight">Something went wrong</h1>
            <p className="text-sm text-ink/85 leading-relaxed">
              Sorry, this page stopped working. Your progress is saved on this phone. Try again,
              or go back to Home.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => retry()}
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-danfo text-ink px-4 py-2.5 font-display text-sm uppercase inline-flex items-center justify-center hover:bg-ankara"
              >
                Try again
              </button>
              {/* A plain link, not next/link: the app's router may be the thing that broke. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                className="min-h-[44px] rounded-xl border-2 border-ink border-b-4 bg-chalk text-ink px-4 py-2.5 font-display text-sm uppercase inline-flex items-center justify-center hover:bg-danfo"
              >
                Go to Home
              </a>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
