import Script from "next/script";

/**
 * Simple Analytics: cookie-free page and event counts, no personal data.
 * Loaded only on the live production site (see layout.tsx), so previews and
 * local runs never add to the numbers. The service worker ignores other
 * origins, so this script and its beacons never touch offline mode.
 */
export const SIMPLE_ANALYTICS_SCRIPT = "https://scripts.simpleanalyticscdn.com/latest.js";

export function SimpleAnalytics() {
  return <Script src={SIMPLE_ANALYTICS_SCRIPT} strategy="afterInteractive" />;
}
