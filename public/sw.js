// public/sw.js
// Offline-first Service Worker for SabiMaths.
//
// Every page a learner opens is saved together with the code files it needs,
// so it opens again with no data. Pages reached by tapping a link inside the
// app (no full page load) are saved when the app reports the visit with a
// PAGE_VISITED message. A page that was never opened falls back to /offline.
//
// Caches:
//   CACHE_VERSION      page HTML, icons, voice clips (replaced on SW updates)
//   STATIC_CACHE       content-hashed Next.js files (kept across SW updates,
//                      so an update does not cost the learner data again)
//   OFFLINE_PACK_CACHE Settings > Save for offline (never trimmed here)

const CACHE_VERSION = "sabimaths-v33";
const STATIC_CACHE = "sabimaths-static-v1";
const OFFLINE_PACK_CACHE = "sabimaths-offline-pack-v1";
const MAX_PAGE_ENTRIES = 160;
const MAX_STATIC_ENTRIES = 700;
// On a slow connection, show the saved page instead of waiting (it is
// refreshed in the background, so the next open has the newest copy).
const SLOW_NETWORK_MS = 2500;
// A saved page is re-downloaded at most once a week when visited by in-app
// links (full page loads always refresh it), to keep data use low.
const PAGE_REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
// Background saving waits until the app has made no request for this long, so
// it never competes with a page the learner just tapped (iOS runs every
// Cache Storage call one after another, so a busy save made taps look dead).
const QUIET_MS = 1500;
// A saved code file that takes longer than this to read is fetched instead.
const CACHE_READ_TIMEOUT_MS = 1200;
// Trimming lists every saved file, which is slow on phones: at most once a minute.
const TRIM_GAP_MS = 60 * 1000;
// Must match CACHED_AT_HEADER in src/lib/offline-cache.ts.
const CACHED_AT_HEADER = "x-sabimaths-cached-at";
// Must match ASSET_PATTERN in src/lib/offline-cache.ts.
const ASSET_PATTERN =
  "/_next/static/[A-Za-z0-9_\\-./~%@]+\\.(?:js|css|woff2?|ttf|otf|png|jpe?g|svg|webp|avif|gif|ico)(?:\\?[A-Za-z0-9_\\-=.%]+)?";
// Must match LAZY_CHUNK_PATTERN in src/lib/offline-cache.ts: code a page loads
// later (a diagram, a class's questions), listed inside its script files.
const LAZY_CHUNK_PATTERN = '"(static/chunks/[A-Za-z0-9_\\-./~%@]+\\.js)"';

const PRECACHE_URLS = [
  "/",
  "/offline",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
];

function assetUrlsInHtml(html) {
  const found = new Set();
  for (const match of html.matchAll(new RegExp(ASSET_PATTERN, "g"))) {
    found.add(match[0]);
  }
  return [...found];
}

function isCacheableHtml(response) {
  return Boolean(
    response &&
      response.ok &&
      response.type === "basic" &&
      !response.redirected &&
      (response.headers.get("content-type") || "").includes("text/html"),
  );
}

function isCacheableAsset(response) {
  return Boolean(response && response.ok && response.type === "basic" && !response.redirected);
}

async function stamped(response) {
  const body = await response.blob();
  const headers = new Headers(response.headers);
  headers.set(CACHED_AT_HEADER, String(Date.now()));
  return new Response(body, { status: response.status, statusText: response.statusText, headers });
}

function savedAt(response) {
  return Number(response.headers.get(CACHED_AT_HEADER) || 0);
}

const lastTrim = new Map();

async function trimCache(cacheName, maxEntries) {
  const now = Date.now();
  if (now - (lastTrim.get(cacheName) || 0) < TRIM_GAP_MS) return;
  lastTrim.set(cacheName, now);
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    let excess = keys.length - maxEntries;
    for (const req of keys) {
      if (excess <= 0) break;
      if (PRECACHE_URLS.includes(new URL(req.url).pathname)) continue;
      await cache.delete(req);
      excess -= 1;
    }
  } catch {
    // Ignore storage eviction errors.
  }
}

/** Newest saved copy of a page: this version's cache first, then the offline pack. */
async function matchPage(pathname) {
  const pages = await caches.open(CACHE_VERSION);
  const fresh = await pages.match(pathname, { ignoreSearch: true });
  if (fresh) return fresh;
  const pack = await caches.open(OFFLINE_PACK_CACHE);
  return (await pack.match(pathname, { ignoreSearch: true })) || null;
}

async function storePage(pathname, response) {
  const cache = await caches.open(CACHE_VERSION);
  await cache.put(pathname, await stamped(response));
  await trimCache(CACHE_VERSION, MAX_PAGE_ENTRIES);
}

/** A saved code file: from the code-file cache, else from the offline pack. */
async function matchStatic(request) {
  const statics = await caches.open(STATIC_CACHE);
  const hit = await statics.match(request);
  if (hit) return hit;
  const pack = await caches.open(OFFLINE_PACK_CACHE);
  return (await pack.match(request)) || null;
}

let lastForegroundAt = 0;

function markForeground() {
  lastForegroundAt = Date.now();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Resolves once the app has been quiet (no page or file requests) for QUIET_MS. */
async function waitForQuiet() {
  for (;;) {
    const wait = lastForegroundAt + QUIET_MS - Date.now();
    if (wait <= 0) return;
    await sleep(wait);
  }
}

// Background saving runs one job at a time, so it never piles up.
let backgroundQueue = Promise.resolve();

function inBackground(job) {
  const run = backgroundQueue.then(() => job()).catch(() => null);
  backgroundQueue = run;
  return run;
}

/** Saves each file that is not saved yet. Returns how many the server no longer has. */
async function saveFiles(urls) {
  const cache = await caches.open(STATIC_CACHE);
  let gone = 0;
  let next = 0;
  const worker = async () => {
    while (next < urls.length) {
      const url = urls[next++];
      try {
        if (await matchStatic(url)) continue;
        await waitForQuiet();
        // Default cache mode: files the browser has just downloaded come from
        // its HTTP cache, so this costs no extra data.
        const res = await fetch(url);
        if (isCacheableAsset(res)) {
          await cache.put(url, res);
        } else if (res && res.status === 404) {
          gone += 1;
        }
      } catch {
        // Offline or flaky: try again on the next visit.
      }
    }
  };
  await Promise.all([worker(), worker()]);
  return gone;
}

const scannedScripts = new Set();

/** Code files that the given saved scripts load later on. */
async function lazyChunksOf(urls) {
  const found = new Set();
  for (const url of urls) {
    if (!/\.js(?:\?|$)/.test(url) || scannedScripts.has(url)) continue;
    await waitForQuiet();
    const res = await matchStatic(url);
    if (!res) continue;
    scannedScripts.add(url);
    const text = await res.text();
    for (const match of text.matchAll(new RegExp(LAZY_CHUNK_PATTERN, "g"))) {
      found.add(`/_next/${match[1]}`);
    }
  }
  return [...found];
}

/**
 * Makes sure every code file a page needs is saved: the ones its HTML points
 * to and, unless Data Saver is on, the ones it loads later (diagrams, other
 * classes' questions). Returns how many files the server no longer has (an
 * outdated page).
 */
async function ensureAssets(html, withLazy) {
  const urls = assetUrlsInHtml(html);
  const gone = await saveFiles(urls);
  if (withLazy) {
    const seen = new Set(urls);
    let frontier = urls;
    for (let depth = 0; depth < 3 && frontier.length > 0; depth++) {
      const fresh = (await lazyChunksOf(frontier)).filter((u) => !seen.has(u));
      fresh.forEach((u) => seen.add(u));
      await saveFiles(fresh);
      frontier = fresh;
    }
  }
  await trimCache(STATIC_CACHE, MAX_STATIC_ENTRIES);
  return gone;
}

async function downloadPage(pathname) {
  try {
    const res = await fetch(pathname, { credentials: "same-origin" });
    if (!isCacheableHtml(res)) return null;
    const html = await res.clone().text();
    await storePage(pathname, res);
    return html;
  } catch {
    return null;
  }
}

/** Saves a page and its code files, re-using a recent saved copy when there is one. */
async function savePageForOffline(pathname, withLazy) {
  const cached = await matchPage(pathname);
  if (cached && Date.now() - savedAt(cached) < PAGE_REFRESH_MS) {
    const gone = await ensureAssets(await cached.clone().text(), withLazy);
    if (gone === 0) return;
  }
  const html = await downloadPage(pathname);
  if (html) {
    await ensureAssets(html, withLazy);
  } else if (cached) {
    await ensureAssets(await cached.clone().text(), withLazy);
  }
}

const recentlySaved = new Map();
// Full page loads that are still being saved, so a PAGE_VISITED message for the
// same page waits for them instead of downloading the page a second time.
const pendingPageSaves = new Map();
const RESAVE_GAP_MS = 10 * 60 * 1000;

function cleanPath(raw) {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) return null;
  const pathname = new URL(raw, self.location.origin).pathname;
  if (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/dev/") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/auth/")
  ) {
    return null;
  }
  return pathname;
}

async function onPageVisited(rawPath, withLazy) {
  const pathname = cleanPath(rawPath);
  if (!pathname) return;
  const now = Date.now();
  const last = recentlySaved.get(pathname) || 0;
  if (now - last < RESAVE_GAP_MS) return;
  recentlySaved.set(pathname, now);
  const pending = pendingPageSaves.get(pathname);
  if (pending) await pending;
  await inBackground(async () => {
    await waitForQuiet();
    await savePageForOffline(pathname, withLazy);
    // The fallback page must work offline too.
    if (!recentlySaved.has("/offline")) {
      recentlySaved.set("/offline", now);
      await savePageForOffline("/offline", false);
    }
  });
}

async function offlineFallback(fromPath) {
  const offline = await matchPage("/offline");
  if (offline && fromPath !== "/offline") {
    return Response.redirect(
      new URL(`/offline?from=${encodeURIComponent(fromPath)}`, self.location.origin).href,
      302,
    );
  }
  if (offline) return offline;
  return (await matchPage("/")) || Response.error();
}

function handleNavigation(event, url) {
  const pathname = url.pathname;
  const networkPromise = fetch(event.request);

  // Save the fresh page and its files in the background.
  const saving = networkPromise
    .then(async (res) => {
      if (!isCacheableHtml(res)) return;
      const forStore = res.clone();
      const forParse = res.clone();
      const html = await forParse.text();
      await storePage(pathname, forStore);
      // Files loaded later are added when the app reports the visit.
      await inBackground(() => ensureAssets(html, false));
    })
    .catch(() => null)
    .finally(() => {
      if (pendingPageSaves.get(pathname) === saving) pendingPageSaves.delete(pathname);
    });
  pendingPageSaves.set(pathname, saving);
  event.waitUntil(saving);

  return (async () => {
    const cached = await matchPage(pathname);
    if (cached) {
      return Promise.race([
        networkPromise.then(
          (res) => res,
          () => cached,
        ),
        new Promise((resolve) => setTimeout(() => resolve(cached), SLOW_NETWORK_MS)),
      ]);
    }
    try {
      return await networkPromise;
    } catch {
      return offlineFallback(`${pathname}${url.search}`);
    }
  })();
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map(async (url) => {
            const res = await fetch(new Request(url, { cache: "reload" }));
            if (res && res.ok) await cache.put(url, await stamped(res));
          }),
        ),
      )
      // Home and the "not saved yet" page must open offline from day one, so
      // save the code files they need too (mostly already in the browser's
      // HTTP cache from this visit).
      .then(() =>
        Promise.allSettled(
          ["/", "/offline"].map(async (pathname) => {
            const page = await caches.match(pathname);
            if (page) await ensureAssets(await page.text(), false);
          }),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

/** Moves saved pages and code files from older caches so an update keeps offline working. */
async function migrateOldCaches(oldNames) {
  const pages = await caches.open(CACHE_VERSION);
  const statics = await caches.open(STATIC_CACHE);
  for (const name of oldNames) {
    try {
      const old = await caches.open(name);
      for (const req of await old.keys()) {
        const url = new URL(req.url);
        if (url.origin !== self.location.origin) continue;
        const res = await old.match(req);
        if (!res) continue;
        if (url.pathname.startsWith("/_next/static/")) {
          if (!(await statics.match(req))) await statics.put(req, res);
        } else if (isCacheableHtml(res) && !(await pages.match(url.pathname))) {
          // Keep it, marked as old so it is refreshed when online.
          await pages.put(url.pathname, res);
        }
      }
    } catch {
      // Ignore; the cache is deleted below either way.
    }
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then(async (keys) => {
        const old = keys.filter(
          (k) => k !== CACHE_VERSION && k !== STATIC_CACHE && k !== OFFLINE_PACK_CACHE,
        );
        await migrateOldCaches(old.filter((k) => k.startsWith("sabimaths-")));
        await Promise.all(old.map((k) => caches.delete(k)));
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data) return;
  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  if (data.type === "PAGE_VISITED") {
    event.waitUntil(onPageVisited(data.path, data.withLazy !== false).catch(() => null));
  }
});

/** Saved copy if it can be read quickly, otherwise (or if not saved) the network. */
async function serveStaticFile(event, request) {
  const fromNetwork = () =>
    fetch(request).then((response) => {
      if (isCacheableAsset(response)) {
        const copy = response.clone();
        event.waitUntil(
          caches
            .open(STATIC_CACHE)
            .then((cache) => cache.put(request, copy))
            .catch(() => null),
        );
      }
      return response;
    });
  let cached = null;
  try {
    cached = await Promise.race([
      matchStatic(request),
      sleep(CACHE_READ_TIMEOUT_MS).then(() => null),
    ]);
  } catch {
    cached = null;
  }
  if (cached) return cached;
  try {
    return await fromNetwork();
  } catch (err) {
    // Offline and the quick read timed out: wait for the saved copy after all.
    const slow = await caches.match(request);
    if (slow) return slow;
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/webpack")) return;
  if (url.pathname.startsWith("/dev/")) return;
  markForeground();

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event, url));
    return;
  }

  // Content-hashed Next.js files never change: saved copy first, no re-download.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(serveStaticFile(event, request));
    return;
  }

  // Voice clips, icons and share images: saved copy first, refreshed in the background.
  const isRefreshableAsset =
    url.pathname.startsWith("/audio/voices/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/opengraph-image" ||
    url.pathname === "/twitter-image";

  if (isRefreshableAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkPromise = fetch(request)
          .then((response) => {
            if (isCacheableAsset(response)) {
              const copy = response.clone();
              caches
                .open(CACHE_VERSION)
                .then((cache) => cache.put(request, copy))
                .then(() => trimCache(CACHE_VERSION, MAX_PAGE_ENTRIES))
                .catch(() => null);
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkPromise;
      }),
    );
  }
});

// ---------------------------------------------------------------------------
// Practice reminder (Parent Hub → Practice reminder). One a day at most; the
// server (supabase/functions/send-reminders) decides when.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = typeof data.title === "string" ? data.title : "Ready for a quick round?";
  const body = typeof data.body === "string" ? data.body : "Your next Swipe Maths round is ready.";
  const url = typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/swipe";
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: "practice-reminder",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/swipe";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if ("focus" in w) {
          w.navigate(url).catch(() => null);
          return w.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
