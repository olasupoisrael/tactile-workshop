import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ASSET_PATTERN, CACHED_AT_HEADER, LAZY_CHUNK_PATTERN, assetUrlsInHtml, lazyChunkUrls } from "./offline-cache";
import { OFFLINE_PACK_ROUTES, getOfflinePackUrls } from "./data-saver";
import { safeReturnPath } from "@/components/pwa/OfflineRetryLink";

const SW_SOURCE = readFileSync(path.join(process.cwd(), "public", "sw.js"), "utf8");

describe("offline page saving", () => {
  it("finds every build file a page needs, once each", () => {
    const html = [
      '<link rel="stylesheet" href="/_next/static/chunks/0abc.css" data-precedence="next"/>',
      '<link rel="preload" href="/_next/static/media/nunito-latin.0a1b.woff2" as="font" crossorigin=""/>',
      '<script src="/_next/static/chunks/turbopack-077h.js" async=""></script>',
      '<script src="/_next/static/chunks/0_ik_gul9.js?dpl=dpl_7Xy" async=""></script>',
      // Chunk lists inside the inline page data use escaped quotes.
      '<script>self.__next_f.push([1,"3:I[1234,[\\"/_next/static/chunks/1elud.js\\",\\"/_next/static/chunks/turbopack-077h.js\\"],\\"default\\"]"])</script>',
      '<img src="/icons/icon-192.png"/>',
    ].join("\n");
    expect(assetUrlsInHtml(html).sort()).toEqual(
      [
        "/_next/static/chunks/0abc.css",
        "/_next/static/chunks/0_ik_gul9.js?dpl=dpl_7Xy",
        "/_next/static/chunks/1elud.js",
        "/_next/static/chunks/turbopack-077h.js",
        "/_next/static/media/nunito-latin.0a1b.woff2",
      ].sort(),
    );
  });

  it("finds the code a script loads later (diagrams, a class's questions)", () => {
    const script =
      'e.v(l=>Promise.all(["static/chunks/0iby79y5o9i-v.js"].map(l=>s.l(l))).then(()=>l(13596))),' +
      '37127,s=>{s.v(l=>Promise.all(["static/chunks/4291fzvi23ol5.js","static/chunks/0iby79y5o9i-v.js"].map(l=>s.l(l)))';
    expect(lazyChunkUrls(script)).toEqual([
      "/_next/static/chunks/0iby79y5o9i-v.js",
      "/_next/static/chunks/4291fzvi23ol5.js",
    ]);
  });

  it("service worker uses the same file patterns and saved-at header as the app", () => {
    expect(SW_SOURCE).toContain(`const CACHED_AT_HEADER = "${CACHED_AT_HEADER}";`);
    const swPattern = SW_SOURCE.match(/const ASSET_PATTERN =\s*"((?:[^"\\]|\\.)*)";/);
    expect(swPattern).not.toBeNull();
    expect(JSON.parse(`"${swPattern![1]}"`)).toBe(ASSET_PATTERN);
    const swLazy = SW_SOURCE.match(/const LAZY_CHUNK_PATTERN = '((?:[^'\\]|\\.)*)';/);
    expect(swLazy).not.toBeNull();
    expect(swLazy![1].replace(/\\\\/g, "\\")).toBe(LAZY_CHUNK_PATTERN);
  });

  it("service worker saves pages opened by in-app links and sends unsaved pages to /offline", () => {
    expect(SW_SOURCE).toContain('data.type === "PAGE_VISITED"');
    expect(SW_SOURCE).toContain("/offline?from=");
    // Content-hashed build files are never re-downloaded once saved.
    expect(SW_SOURCE).toMatch(/startsWith\("\/_next\/static\/"\)\) \{\s*event\.respondWith\(serveStaticFile\(event, request\)\)/);
    expect(SW_SOURCE).toMatch(/cached = await Promise\.race\(\[\s*matchStatic\(request\)/);
  });

  it("background saving never competes with a page the learner just tapped", () => {
    // Every request the app makes marks it busy; saving waits for a quiet spell.
    expect(SW_SOURCE).toMatch(/if \(url\.pathname\.startsWith\("\/dev\/"\)\) return;\s*markForeground\(\);/);
    expect(SW_SOURCE).toMatch(/await waitForQuiet\(\);\s*await savePageForOffline\(pathname, withLazy\)/);
    expect(SW_SOURCE).toMatch(/inBackground\(\(\) => ensureAssets\(html, false\)\)/);
    // Listing every saved file is slow on phones: at most once a minute.
    expect(SW_SOURCE).toMatch(/if \(now - \(lastTrim\.get\(cacheName\) \|\| 0\) < TRIM_GAP_MS\) return;/);
  });

  it("offline pack covers the main tabs, Question Bank and Study Pods", () => {
    for (const route of ["/", "/daily", "/pods", "/exam-hall", "/report", "/past-questions", "/offline"]) {
      expect(OFFLINE_PACK_ROUTES).toContain(route);
    }
    expect(getOfflinePackUrls(false)).toEqual([...OFFLINE_PACK_ROUTES]);
  });

  it("Try again only returns to a page on this site", () => {
    expect(safeReturnPath("?from=%2Fdaily")).toBe("/daily");
    expect(safeReturnPath("?from=%2Fpast-questions%3Fmode%3Dclass")).toBe("/past-questions?mode=class");
    expect(safeReturnPath("?from=https%3A%2F%2Fevil.example")).toBeNull();
    expect(safeReturnPath("?from=%2F%2Fevil.example")).toBeNull();
    expect(safeReturnPath("?from=%2F%5Cevil.example")).toBeNull();
    expect(safeReturnPath("?from=%2Foffline")).toBeNull();
    expect(safeReturnPath("")).toBeNull();
  });
});
