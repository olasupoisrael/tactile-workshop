// public/sw-retire.js
// Served as /sw.js on the old address (sabimaths.vercel.app) only; see
// src/config/domain-move.ts. It replaces the offline service worker there,
// deletes the old saved pages and removes itself, then reloads open tabs so
// they reach public/move-out.html and move to sabimaths.app.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(names.map((name) => caches.delete(name)));
      } catch {
        // Nothing saved, or storage already cleared.
      }
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: "window" });
      for (const tab of tabs) {
        tab.navigate(tab.url).catch(() => {});
      }
    })(),
  );
});
