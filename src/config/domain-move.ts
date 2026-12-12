// src/config/domain-move.ts
// Moving from sabimaths.vercel.app to sabimaths.app.
//
// A browser keeps saved progress, profiles and the sign-in per address, so a
// plain redirect would leave every guest's progress behind on the old address.
// On the old host only:
//   - Page visits get public/move-out.html, which packs this phone's SabiMaths
//     data into the link and opens public/move-in.html on the new domain. That
//     page saves it and opens the page the learner asked for.
//   - /sw.js becomes public/sw-retire.js, which clears the old offline copies
//     and removes itself, so installed apps stop opening the old saved pages.
//   - Search engines and everything else (files, data requests) get a
//     permanent 308 redirect to the same path on the new domain.
// Preview deploys (other *.vercel.app hosts) and the new domain are untouched.

import type { Redirect, Rewrite } from "next/dist/lib/load-custom-routes";

export const NEW_SITE_ORIGIN = "https://sabimaths.app";
export const OLD_SITE_HOST = "sabimaths.vercel.app";

const OLD_HOST = [{ type: "host" as const, value: OLD_SITE_HOST }];
const PAGE_VISIT = { type: "header" as const, key: "accept", value: ".*text/html.*" };
const SEARCH_BOT = {
  type: "header" as const,
  key: "user-agent",
  value:
    ".*(?:[Bb]ot|[Cc]rawler|[Ss]pider|[Ss]lurp|facebookexternalhit|WhatsApp|Twitterbot|LinkedInBot|TelegramBot|Discordbot|Google-InspectionTool|Lighthouse).*",
};

export function oldDomainRedirects(): Redirect[] {
  return [
    // Search engines and link previews go straight to the new address.
    {
      source: "/:path*",
      has: [...OLD_HOST, SEARCH_BOT],
      destination: `${NEW_SITE_ORIGIN}/:path*`,
      permanent: true,
    },
    // Anything that is not a page visit (files, data, robots.txt, sitemap),
    // except /sw.js, which must answer from the same address to retire itself.
    {
      source: "/:path((?!sw\\.js$|sw-retire\\.js$|move-out\\.html$).*)",
      has: OLD_HOST,
      missing: [PAGE_VISIT],
      destination: `${NEW_SITE_ORIGIN}/:path`,
      permanent: true,
    },
  ];
}

export function oldDomainRewrites(): Rewrite[] {
  return [
    { source: "/sw.js", has: OLD_HOST, destination: "/sw-retire.js" },
    // Rewrites chain, so the catch-all must skip the worker file above.
    { source: "/:path((?!sw\\.js|sw-retire\\.js).*)", has: OLD_HOST, destination: "/move-out.html" },
  ];
}
