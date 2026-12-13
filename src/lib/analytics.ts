// src/lib/analytics.ts
// Privacy-first, zero-PII learning event helper backed by Vercel Web Analytics
// and Simple Analytics (cookie-free; its script only loads on the live site).
// Never sends student names, nicknames, PINs, classroom codes, or sync codes —
// only anonymous curriculum telemetry (world, class band, language, score bucket).
"use client";

import { track } from "@vercel/analytics";

export type AnalyticsEventMap = {
  world_session_completed: {
    world: string;
    band: string;
    score: number;
    total: number;
    lang: string;
  };
  diagnostic_completed: {
    recommended_band: string;
    portal: string;
  };
  school_portal_switched: {
    portal: string;
    band: string;
  };
  language_changed: {
    lang: string;
  };
  homework_drill_created: {
    world: string;
    band: string;
    count: number;
  };
  voice_clip_played: {
    host: string;
    lang: string;
    kind: string;
  };
  daily_challenge_completed: {
    track: string;
    score: number;
    total: number;
    streak: number;
  };
  class_picked: {
    class_level: string;
    track: string;
    role: string;
  };
  chapter_picked: {
    class_level: string;
    track: string;
    term: string;
    chapter: string;
    role: string;
  };
  worksheet_printed: {
    world: string;
    band: string;
    count: number;
    with_answers: boolean;
  };
};

type EventProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    sa_event?: (event: string, metadata?: EventProps) => void;
  }
}

/** Simple Analytics event names: lowercase letters, digits and underscores. */
export function simpleAnalyticsName(event: string): string {
  return event.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 200);
}

export function trackLearningEvent<K extends keyof AnalyticsEventMap>(
  event: K,
  props: AnalyticsEventMap[K],
): void {
  if (typeof window === "undefined") return;
  try {
    track(event, props);
  } catch {
    // Offline or blocked analytics must never interrupt learning.
  }
  try {
    // Missing until the script loads, and always missing off the live site or
    // behind an ad blocker: then the event is simply not counted.
    window.sa_event?.(simpleAnalyticsName(event), props as EventProps);
  } catch {
    // Same rule: never interrupt learning.
  }
}
