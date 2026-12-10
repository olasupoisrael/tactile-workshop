// src/lib/offline-cache.ts
// Shared rules for saving pages so they open with no data. public/sw.js keeps
// its own copy of ASSET_PATTERN and CACHED_AT_HEADER (a service worker cannot
// import app code); offline-cache.test.ts checks the two stay the same.

/** Header the service worker adds to a saved page, holding when it was saved (ms). */
export const CACHED_AT_HEADER = "x-sabimaths-cached-at";

/**
 * Matches every Next.js build file a page's HTML points to: scripts, styles
 * and fonts, including the ones listed inside the inline page data.
 */
export const ASSET_PATTERN =
  "/_next/static/[A-Za-z0-9_\\-./~%@]+\\.(?:js|css|woff2?|ttf|otf|png|jpe?g|svg|webp|avif|gif|ico)(?:\\?[A-Za-z0-9_\\-=.%]+)?";

/** The build files a page needs, each listed once. */
export function assetUrlsInHtml(html: string): string[] {
  const found = new Set<string>();
  for (const match of html.matchAll(new RegExp(ASSET_PATTERN, "g"))) {
    found.add(match[0]);
  }
  return [...found];
}

/**
 * Matches the code files a script loads later on (a diagram, one class's
 * questions). Turbopack lists them inside the script as "static/chunks/….js".
 */
export const LAZY_CHUNK_PATTERN = '"(static/chunks/[A-Za-z0-9_\\-./~%@]+\\.js)"';

/** The code files a script loads later on, as site paths. */
export function lazyChunkUrls(script: string): string[] {
  const found = new Set<string>();
  for (const match of script.matchAll(new RegExp(LAZY_CHUNK_PATTERN, "g"))) {
    found.add(`/_next/${match[1]}`);
  }
  return [...found];
}
