// src/lib/voice-clips.ts
// Offline-first manifest and HTML5 audio player for native Nigerian neural voice clips
// (en-NG-AbeoNeural & en-NG-EzinneNeural) stored under /audio/voices/*.mp3.

import type { NamedPersonId } from "@/components/avatar/people";
import type { CastLineKind } from "@/lib/cast-voice";
import type { UiLanguage } from "@/lib/language-prefs";

export type NigerianNeuralVoice = "en-NG-AbeoNeural" | "en-NG-EzinneNeural";

export type HostVoiceProfile = {
  readonly voice: NigerianNeuralVoice;
  readonly accentLabel: string;
  readonly personaTag: string;
  readonly rate: string;
  readonly pitch: string;
};

export const HOST_VOICE_PROFILES: Record<NamedPersonId, HostVoiceProfile> = {
  "conductor-seyi": {
    voice: "en-NG-AbeoNeural",
    accentLabel: "Nigerian English · Male",
    personaTag: "Energetic Lagos conductor",
    rate: "+8%",
    pitch: "+3Hz",
  },
  "mama-ngozi": {
    voice: "en-NG-EzinneNeural",
    accentLabel: "Nigerian English · Female",
    personaTag: "Warm market auntie",
    rate: "-3%",
    pitch: "-2Hz",
  },
  "coach-musa": {
    voice: "en-NG-AbeoNeural",
    accentLabel: "Nigerian English · Male",
    personaTag: "Steady pitch coach",
    rate: "+4%",
    pitch: "-2Hz",
  },
  "mr-bello": {
    voice: "en-NG-AbeoNeural",
    accentLabel: "Nigerian English · Male",
    personaTag: "Measured exam invigilator",
    rate: "-6%",
    pitch: "-5Hz",
  },
  "engr-ada": {
    voice: "en-NG-EzinneNeural",
    accentLabel: "Nigerian English · Female",
    personaTag: "Crisp site engineer",
    rate: "+3%",
    pitch: "+2Hz",
  },
  "tech-amina": {
    voice: "en-NG-EzinneNeural",
    accentLabel: "Nigerian English · Female",
    personaTag: "Bright solar lab mentor",
    rate: "+1%",
    pitch: "+4Hz",
  },
  "aunty-shade": {
    voice: "en-NG-EzinneNeural",
    accentLabel: "Nigerian English · Female",
    personaTag: "Expressive master tailor",
    rate: "-1%",
    pitch: "+1Hz",
  },
  "nurse-funke": {
    voice: "en-NG-EzinneNeural",
    accentLabel: "Nigerian English · Female",
    personaTag: "Calm community clinic nurse",
    rate: "-5%",
    pitch: "-1Hz",
  },
};

export const RECORDED_VOICE_LANGS = ["en", "pcm"] as const;
export type RecordedVoiceLang = (typeof RECORDED_VOICE_LANGS)[number];

export const RECORDED_CLIP_KEYS = [
  "greeting",
  "right-0",
  "right-1",
  "right-2",
  "wrong-0",
  "wrong-1",
  "wrong-2",
  "streak",
  "sessionDone",
] as const;

export type RecordedClipKey = (typeof RECORDED_CLIP_KEYS)[number];

export function isRecordedVoiceLang(lang: UiLanguage): lang is RecordedVoiceLang {
  return lang === "en" || lang === "pcm";
}

export function getVoiceClipKey(kind: CastLineKind, seed = 0): RecordedClipKey {
  if (kind === "right" || kind === "wrong") {
    const idx = Number.isFinite(seed) ? Math.abs(Math.trunc(seed)) % 3 : 0;
    return `${kind}-${idx}` as RecordedClipKey;
  }
  return kind;
}

export function resolveVoiceHostId(
  hostId: NamedPersonId | (string & {}),
): NamedPersonId {
  return hostId in HOST_VOICE_PROFILES
    ? (hostId as NamedPersonId)
    : "conductor-seyi";
}

/**
 * Returns the static /audio/voices/*.mp3 URL for a recorded native Nigerian clip,
 * or null when the active UI language has no pre-recorded audio pack yet.
 */
export function getVoiceClipUrl(
  hostId: NamedPersonId | (string & {}),
  kind: CastLineKind,
  uiLang: UiLanguage = "en",
  seed = 0,
): string | null {
  if (!isRecordedVoiceLang(uiLang)) return null;
  const resolvedHost = resolveVoiceHostId(hostId);
  const clipKey = getVoiceClipKey(kind, seed);
  return `/audio/voices/${resolvedHost}-${uiLang}-${clipKey}.mp3`;
}

export const ALL_VOICE_CLIP_FILENAMES: readonly string[] = (
  Object.keys(HOST_VOICE_PROFILES) as NamedPersonId[]
).flatMap((hostId) =>
  RECORDED_VOICE_LANGS.flatMap((lang) =>
    RECORDED_CLIP_KEYS.map((clipKey) => `${hostId}-${lang}-${clipKey}.mp3`),
  ),
);

let activeAudio: HTMLAudioElement | null = null;
let activeCleanup: (() => void) | null = null;

export function stopCastVoiceClip(): void {
  const prevCleanup = activeCleanup;
  activeCleanup = null;
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore media element stop failures in restricted browsers.
    }
    activeAudio = null;
  }
  prevCleanup?.();
}

/**
 * Plays a pre-recorded native Nigerian MP3 clip. Resolves `true` if playback
 * started cleanly, or `false` if unavailable/blocked so callers can fall back
 * to Web Speech synthesis.
 */
export async function playCastVoiceClip(
  url: string,
  options?: { onEnd?: () => void },
): Promise<boolean> {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return false;
  }

  stopCastVoiceClip();

  let settledEnd = false;
  const notifyEnd = () => {
    if (settledEnd) return;
    settledEnd = true;
    options?.onEnd?.();
  };

  try {
    const audio = new Audio(url);
    audio.preload = "auto";
    activeAudio = audio;
    activeCleanup = () => {
      notifyEnd();
    };

    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeCleanup = null;
      }
      notifyEnd();
    };

    audio.onerror = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeCleanup = null;
      }
      notifyEnd();
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      await playPromise;
    }
    return true;
  } catch {
    if (activeAudio) {
      activeAudio = null;
    }
    activeCleanup = null;
    return false;
  }
}
