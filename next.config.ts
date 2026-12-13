import path from "node:path";
import type { NextConfig } from "next";
import { oldDomainRedirects, oldDomainRewrites } from "./src/config/domain-move";

const isProd = process.env.NODE_ENV === "production";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  isProd
    ? "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://scripts.simpleanalyticscdn.com"
    : "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://scripts.simpleanalyticscdn.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://queue.simpleanalyticscdn.com",
  "media-src 'self'",
  "font-src 'self' data:",
  "connect-src 'self' https://nqwdzqagqoainjnlison.supabase.co https://vitals.vercel-insights.com https://queue.simpleanalyticscdn.com",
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
    return oldDomainRedirects();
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

export default nextConfig;
