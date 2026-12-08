"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PRODUCTION_SITE_URL } from "@/config/site";

const noopSubscribe = () => () => {};

/**
 * The site origin for share links, safe to use during render.
 *
 * Reading `window.location.origin` straight in render gives a relative link on
 * the server and a full link in the browser. React keeps the server value on
 * hydration, so share buttons ended up sending "/drill?..." with no domain.
 */
export function useSiteOrigin(): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => DEFAULT_PRODUCTION_SITE_URL,
  );
}
