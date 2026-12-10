// src/components/pwa/OfflineRetryLink.tsx
// "Try again" link on /offline, back to the page the learner was opening.
// The service worker sends them here as /offline?from=/that-page.
"use client";

import { useEffect, useState } from "react";

/** Same-site path from ?from=, or null if missing or pointing elsewhere. */
export function safeReturnPath(search: string): string | null {
  const from = new URLSearchParams(search).get("from");
  if (!from || !from.startsWith("/") || from.startsWith("//") || from.startsWith("/\\")) return null;
  if (from.startsWith("/offline")) return null;
  return from;
}

export function OfflineRetryLink({ className }: { className: string }) {
  const [from, setFrom] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off read of the URL on load
    setFrom(safeReturnPath(window.location.search));
  }, []);

  if (!from) return null;
  // A plain link (full page load), so the service worker tries the network again.
  return (
    <a href={from} className={className} data-testid="offline-try-again">
      Try again
    </a>
  );
}
