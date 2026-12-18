// src/components/auth/AccountSyncBootstrap.tsx
// Global auto-sync bootstrap mounted once in RootLayout without pulling the AccountAuthModal UI chunk.
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  checkAccountStillExists,
  consumeAuthRedirectHash,
  takeReturnPath,
  type AuthRedirectResult,
  pullAndMergeCloudAccount,
  pushCloudAccountNow,
  readAuthSession,
} from "@/lib/supabase-auth";

/**
 * Mounted once in RootLayout:
 * 0. Picks up a Google sign-in redirect and shows a short notice.
 * 1. Checks the account still exists (signs out a deleted one), then pulls &
 *    merges cloud progress on app boot when signed in.
 * 2. Silently auto-syncs local progress, avatar, and family profiles 2.4s after any change.
 */
export function AccountSyncBootstrap() {
  const [notice, setNotice] = useState<AuthRedirectResult | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), notice.kind === "error" ? 9000 : 5000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const redirect = consumeAuthRedirectHash();
    // Show the result of a Google sign-in redirect (signed in, or why it failed).
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of the URL hash on load
    if (redirect) setNotice(redirect);
    // Back to the page the learner signed in from (e.g. a lesson link), not the home page.
    if (redirect) {
      const back = takeReturnPath(`${window.location.pathname}${window.location.search}`);
      if (back && redirect.kind === "signed-in") router.replace(back);
    }
    if (redirect?.kind !== "signed-in" && readAuthSession()) {
      void checkAccountStillExists().then((result) => {
        if (result !== "signed-out" && readAuthSession()) void pullAndMergeCloudAccount();
      });
    }

    // The installed app is often reopened rather than reloaded: check again when
    // it comes back to the front, at most every 10 minutes.
    let lastCheck = Date.now();
    const onVisible = () => {
      if (document.visibilityState !== "visible" || !readAuthSession()) return;
      if (Date.now() - lastCheck < 10 * 60_000) return;
      lastCheck = Date.now();
      void checkAccountStillExists();
    };
    document.addEventListener("visibilitychange", onVisible);

    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const schedulePush = () => {
      if (!readAuthSession()) return;
      if (debounceTimer !== null) {
        clearTimeout(debounceTimer);
      }
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        void pushCloudAccountNow();
      }, 2400);
    };

    const onOnline = () => {
      if (readAuthSession()) {
        void pushCloudAccountNow();
      }
    };

    const events = [
      "cast:progress-change",
      "cast:pupil-change",
      "cast:profiles-change",
      "cast:role-change",
    ];
    for (const ev of events) {
      window.addEventListener(ev, schedulePush);
    }
    window.addEventListener("online", onOnline);

    return () => {
      if (debounceTimer !== null) clearTimeout(debounceTimer);
      for (const ev of events) {
        window.removeEventListener(ev, schedulePush);
      }
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router]);

  if (!notice) return null;
  return (
    <div
      role="status"
      data-testid="auth-redirect-notice"
      className="fixed inset-x-3 bottom-4 z-[80] mx-auto max-w-sm"
    >
      <div
        className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 shadow-xl ${
          notice.kind === "signed-in"
            ? "border-leaf-lip bg-leaf text-chalk"
            : "border-laterite-lip bg-laterite text-chalk"
        }`}
      >
        <p className="flex-1 text-xs font-bold leading-snug">
          {notice.kind === "signed-in"
            ? notice.email
              ? `Signed in as ${notice.email}. Your progress will sync.`
              : "Signed in. Your progress will sync."
            : notice.message}
        </p>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => setNotice(null)}
          className="min-w-[32px] min-h-[32px] rounded-full bg-chalk/20 font-display font-black text-xs cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
