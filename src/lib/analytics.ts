// src/lib/analytics.ts
// Privacy-first, zero-PII learning event helper backed by Vercel Web Analytics.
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
  worksheet_printed: {
    world: string;
    band: string;
    count: number;
    with_answers: boolean;
  };
};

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
}
