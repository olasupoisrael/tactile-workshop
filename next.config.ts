import path from "node:path";
import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";
import { oldDomainRedirects, oldDomainRewrites } from "./src/config/domain-move";

const isProd = process.env.NODE_ENV === "production";

/**
 * Crash reports go straight from the phone to Sentry's ingest host, which is
 * read from the DSN so the CSP allows exactly that host and nothing wider.
 * Empty when NEXT_PUBLIC_SENTRY_DSN is not set (crash reporting is then off).
 */
function sentryIngestOrigin(): string {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return "";
  try {
    return new URL(dsn).origin;
  } catch {
    return "";
  }
}
const SENTRY_ORIGIN = sentryIngestOrigin();

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  isProd
    ? "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://scripts.simpleanalyticscdn.com"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://scripts.simpleanalyticscdn.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://queue.simpleanalyticscdn.com",
  "media-src 'self'",
  "font-src 'self' data:",
  `connect-src 'self' https://nqwdzqagqoainjnlison.supabase.co https://vitals.vercel-insights.com https://queue.simpleanalyticscdn.com${SENTRY_ORIGIN ? ` ${SENTRY_ORIGIN}` : ""}`,
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    // The How to Use tour was removed (Dec 2026); old links open Home.
    return [...oldDomainRedirects(), { source: "/guide", destination: "/", permanent: true }];
  },
  async rewrites() {
    return { beforeFiles: oldDomainRewrites(), afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: SECURITY_HEADERS,
      },
      {
        source: "/:file(sw-retire\\.js|move-out\\.html|move-in\\.html)",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
  turbopack: {
    root: typeof __dirname !== "undefined" ? path.resolve(__dirname) : process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

/**
 * Sentry's build step only uploads source maps (so crash reports show real
 * file names and lines) and then deletes them so they are never served. It
 * does nothing unless SENTRY_AUTH_TOKEN is set in Vercel (Production only is
 * enough; preview builds then skip it quietly). The app itself uses
 * @sentry/browser, loaded lazily (src/lib/error-reporting.ts).
 */
const SENTRY_AUTH_TOKEN = process.env.SENTRY_AUTH_TOKEN;
const HAS_SENTRY_TOKEN = Boolean(SENTRY_AUTH_TOKEN);

// Sentry runs only in the browser on purpose (no server SDK), so there is no
// src/instrumentation.ts. This turns off the build warning asking for one.
process.env.SENTRY_SUPPRESS_INSTRUMENTATION_FILE_WARNING = "1";

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  telemetry: false,
  sourcemaps: {
    disable: !HAS_SENTRY_TOKEN,
    deleteSourcemapsAfterUpload: true,
  },
  // Without a token there is nothing to send, so skip every release step
  // (otherwise the build prints "No auth token provided").
  release: {
    name: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA,
    create: HAS_SENTRY_TOKEN,
    finalize: HAS_SENTRY_TOKEN,
    ...(HAS_SENTRY_TOKEN ? {} : { setCommits: false as const, deploy: false as const }),
    // Keep the release name out of shared code files so a new deploy doesn't
    // make returning learners download them again.
    inject: false,
  },
  // No Sentry code runs on the server; nothing to instrument there.
  buildTimeInstrumentation: false,
  // Errors only: page-change timing (onRouterTransitionStart) is deliberately
  // not collected, so the "ACTION REQUIRED" hint about it does not apply.
  suppressOnRouterTransitionStartWarning: true,
  widenClientFileUpload: true,
});
