// src/components/auth/AccountSyncBootstrap.tsx
// Global auto-sync bootstrap mounted once in RootLayout without pulling the AccountAuthModal UI chunk.
"use client";

import { useEffect } from "react";
import {
  consumeOAuthRedirectHashIfPresent,
  pullAndMergeCloudAccount,
  pushCloudAccountNow,
  readAuthSession,
} from "@/lib/supabase-auth";

/**
 * Mounted once in RootLayout:
 * 1. Pulls & merges cloud progress on app boot when signed in.
 * 2. Silently auto-syncs local progress, avatar, and family profiles 2.4s after any change.
 */
export function AccountSyncBootstrap(): null {
  useEffect(() => {
    const capturedHash = consumeOAuthRedirectHashIfPresent();
    if (!capturedHash && readAuthSession()) {
      void pullAndMergeCloudAccount();
    }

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
    };
  }, []);

  return null;
}
