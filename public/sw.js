// public/sw.js
// Offline-first Service Worker for SabiMaths: precaches core routes + icons,
// caches static Next chunks/fonts/assets with bounded size eviction, and supports
// clean client-triggered updates.

const CACHE_VERSION = "sabimaths-v27";
// Filled on demand by the "Download for offline" button; never trimmed or wiped on upgrade.
const OFFLINE_PACK_CACHE = "sabimaths-offline-pack-v1";
const MAX_RUNTIME_ENTRIES = 240;

const PRECACHE_URLS = [
  "/",
  "/daily",
  "/pods",
  "/parent",
  "/worksheet",
  "/guide",
  "/pupil",
  "/report",
  "/diagnostic",
  "/drill",
  "/classroom",
  "/motor-park",
  "/market",
  "/football",
  "/workshop",
  "/solar-lab",
  "/tailor",
  "/clinic",
  "/exam-hall",
  "/past-questions",
  "/help",
  "/algebra-scale",
  "/offline",
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length <= maxEntries) return;
    const excess = keys.length - maxEntries;
    for (let i = 0; i < excess; i++) {
      const req = keys[i];
      if (!PRECACHE_URLS.includes(new URL(req.url).pathname)) {
        await cache.delete(req);
      }
    }
  } catch {
    // Ignore storage eviction errors.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" })).catch(() => null),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_VERSION && k !== OFFLINE_PACK_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/webpack")) return;
  if (url.pathname.startsWith("/dev/")) return;

  // Navigation requests: network-first, updating cache, falling back to cached route or /offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            caches
              .open(CACHE_VERSION)
              .then((cache) => cache.put(request, copy))
              .then(() => trimCache(CACHE_VERSION, MAX_RUNTIME_ENTRIES))
              .catch(() => null);
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request, { ignoreSearch: true });
          if (cached) return cached;
          const offlineFallback = await caches.match("/offline");
          if (offlineFallback) return offlineFallback;
          return (await caches.match("/")) || Response.error();
        }),
    );
    return;
  }

  // Static chunks, fonts, stylesheets, voice clips, and icons: cache-first with background refresh.
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/audio/voices/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/icon.svg" ||
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/opengraph-image" ||
    url.pathname === "/twitter-image";

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              const copy = response.clone();
              caches
                .open(CACHE_VERSION)
                .then((cache) => cache.put(request, copy))
                .then(() => trimCache(CACHE_VERSION, MAX_RUNTIME_ENTRIES))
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
