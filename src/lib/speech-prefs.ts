// src/lib/speech-prefs.ts
// Device-local audio & read-aloud preference ("cast.audio.v0"), natural math speech
// formatter, Web Speech API helper (for blind & early-reader support), and gentle
// Web Audio feedback chimes (offline, zero external audio assets).
"use client";

import { useSyncExternalStore } from "react";
import type { NamedPersonId } from "@/components/avatar/people";
import { trackLearningEvent } from "@/lib/analytics";
import { getCastLine, type CastLineKind } from "@/lib/cast-voice";
import { describeVisualDiagram } from "@/lib/diagram-a11y";
import type { GeneratedProblem } from "@/lib/curriculum/types";
import type { Language, UiLanguage } from "@/lib/language-prefs";
import {
  getVoiceClipUrl,
  playCastVoiceClip,
  stopCastVoiceClip,
} from "@/lib/voice-clips";

export const AUDIO_STORAGE_KEY = "cast.audio.v0";
export type AudioPreference = "on" | "off";

export const AUTO_READ_STORAGE_KEY = "cast.autoread.v0";
export type AutoReadPreference = "auto" | "on" | "off";

const AUDIO_CHANGE_EVENT = "cast:audio-change";
const AUTO_READ_CHANGE_EVENT = "cast:autoread-change";

let cachedRaw: string | null | undefined;
let cachedPref: AudioPreference = "off";
let cachedAutoReadRaw: string | null | undefined;
let cachedAutoReadPref: AutoReadPreference = "auto";

export function parseAudioPreference(raw: string | null): AudioPreference {
  return raw === "on" ? "on" : "off";
}

export function parseAutoReadPreference(raw: string | null): AutoReadPreference {
  if (raw === "on" || raw === "off" || raw === "auto") return raw;
  return "auto";
}

export function shouldAutoReadProblem(
  pref: AutoReadPreference,
  audioEnabled: boolean,
  band: string,
): boolean {
  if (!audioEnabled) return false;
  if (pref === "on") return true;
  if (pref === "off") return false;
  return band === "p1_3";
}

function readSnapshot(): AudioPreference {
  if (typeof window === "undefined") return "off";
  try {
    const raw = window.localStorage.getItem(AUDIO_STORAGE_KEY);
    if (raw === cachedRaw) return cachedPref;
    cachedRaw = raw;
    cachedPref = parseAudioPreference(raw);
    return cachedPref;
  } catch {
    return cachedPref;
  }
}

function getServerSnapshot(): AudioPreference {
  return "off";
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === AUDIO_STORAGE_KEY) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUDIO_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUDIO_CHANGE_EVENT, onLocal);
  };
}

export function setAudioPreference(pref: AudioPreference): void {
  cachedRaw = pref;
  cachedPref = pref;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AUDIO_STORAGE_KEY, pref);
    } catch {
      // Ignore private-browsing / storage quota failures.
    }
    window.dispatchEvent(new Event(AUDIO_CHANGE_EVENT));
  }
}

export function useAudioPreference(): AudioPreference {
  return useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);
}

export function useAudioEnabled(): boolean {
  return useAudioPreference() === "on";
}

function readAutoReadSnapshot(): AutoReadPreference {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = window.localStorage.getItem(AUTO_READ_STORAGE_KEY);
    if (raw === cachedAutoReadRaw) return cachedAutoReadPref;
    cachedAutoReadRaw = raw;
    cachedAutoReadPref = parseAutoReadPreference(raw);
    return cachedAutoReadPref;
  } catch {
    return cachedAutoReadPref;
  }
}

function getAutoReadServerSnapshot(): AutoReadPreference {
  return "auto";
}

function subscribeAutoRead(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === AUTO_READ_STORAGE_KEY) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUTO_READ_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUTO_READ_CHANGE_EVENT, onLocal);
  };
}

export function setAutoReadPreference(pref: AutoReadPreference): void {
  cachedAutoReadRaw = pref;
  cachedAutoReadPref = pref;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(AUTO_READ_STORAGE_KEY, pref);
    } catch {
      // Ignore storage quota errors in private browsing.
    }
    window.dispatchEvent(new Event(AUTO_READ_CHANGE_EVENT));
  }
}

export function useAutoReadPreference(): AutoReadPreference {
  return useSyncExternalStore(
    subscribeAutoRead,
    readAutoReadSnapshot,
    getAutoReadServerSnapshot,
  );
}

/** Formats currency, units, fractions, and math glyphs into natural spoken Nigerian English. */
export function formatSpeechText(raw: string): string {
  return raw
    .replace(/₦\s*([0-9][0-9,]*(?:\.[0-9]+)?)/g, "$1 Naira")
    .replace(/GH₵\s*([0-9][0-9,]*(?:\.[0-9]+)?)/g, "$1 Cedis")
    .replace(/\bNGN\b/g, "Naira")
    .replace(/\bkm\/h(?![a-zA-Z0-9])/gi, "kilometres per hour")
    .replace(/\bm\/s²(?![a-zA-Z0-9])/gi, "metres per second squared")
    .replace(/\bm\/s(?![a-zA-Z0-9])/gi, "metres per second")
    .replace(/\bcm²(?![a-zA-Z0-9])/gi, "square centimetres")
    .replace(/\bcm³(?![a-zA-Z0-9])/gi, "cubic centimetres")
    .replace(/\b1\/2\b/g, "one half")
    .replace(/\b1\/4\b/g, "one quarter")
    .replace(/\b3\/4\b/g, "three quarters")
    .replace(/\b(\d+)\/(\d+)\b/g, "$1 over $2")
    .replace(/(\d+(?:\.\d+)?)\s*°/g, "$1 degrees")
    .replace(/\^2\b|²/g, " squared")
    .replace(/\^3\b|³/g, " cubed")
    .replace(/\^[({]([^(){}]+)[)}]/g, " to the power of $1")
    .replace(/\^([-−]?\w+)/g, " to the power of $1")
    .replace(/\blog_(\w+)/g, "log base $1 of")
    .replace(/\b([A-Za-z])_(\d+)\b/g, "$1 $2")
    .replace(/√\s*([0-9a-zA-Z]+)/g, "square root of $1")
    .replace(/π/g, " pi ")
    .replace(/≥/g, " greater than or equal to ")
    .replace(/≤/g, " less than or equal to ")
    .replace(/≠/g, " not equal to ")
    .replace(/±/g, " plus or minus ")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/−/g, " minus ")
    .replace(/\s·\s/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildProblemSpeechScript(
  problem: GeneratedProblem,
  lang: Language,
  options?: { includeHint?: boolean },
): string {
  const parts: string[] = [
    `${formatSpeechText(problem.topicLabel[lang])}.`,
    formatSpeechText(problem.prompt[lang]),
  ];

  if (problem.diagram) {
    parts.push(formatSpeechText(describeVisualDiagram(problem.diagram, lang)));
  }

  if (problem.interaction.kind === "choice") {
    const opts = problem.interaction.options
      .map((opt, idx) => `Option ${String.fromCharCode(65 + idx)}: ${formatSpeechText(opt.text[lang])}`)
      .join(". ");
    parts.push(`${opts}.`);
  }

  if (options?.includeHint) {
    parts.push(`Hint: ${formatSpeechText(problem.hint[lang])}`);
  }

  return parts.join(" ");
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let castSpeechSeq = 0;

export function stopSpeech(): void {
  castSpeechSeq += 1;
  stopCastVoiceClip();
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech synthesis cancellation failures.
  }
}

export function speakText(
  text: string,
  options?: { uiLang?: UiLanguage; onEnd?: () => void },
): void {
  stopCastVoiceClip();
  if (!isSpeechSupported() || typeof SpeechSynthesisUtterance === "undefined") {
    options?.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const cleaned = formatSpeechText(text);
    if (!cleaned) {
      options?.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.rate = 0.94;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const targetPrefix = options?.uiLang === "ha" ? "ha" : options?.uiLang === "yo" ? "yo" : options?.uiLang === "ig" ? "ig" : "en";
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === "en-ng") ??
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) ??
      voices.find((v) => v.lang.toLowerCase().startsWith("en"));

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = "en-NG";
    }

    if (options?.onEnd) {
      utterance.onend = () => options.onEnd?.();
      utterance.onerror = () => options.onEnd?.();
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    options?.onEnd?.();
  }
}

/**
 * Speaks a cast guide line using the pre-recorded native Nigerian neural MP3 clip
 * when available (en / pcm), falling back cleanly to Web Speech synthesis for
 * Hausa/Yoruba/Igbo or uncached offline playback. Optionally chains `extraText`
 * (e.g., worked solution steps) right after the host voice clip finishes.
 */
export function speakCastLine(
  hostId: NamedPersonId | (string & {}),
  kind: CastLineKind,
  uiLang: UiLanguage = "en",
  seed = 0,
  options?: {
    extraText?: string;
    onEnd?: () => void;
  },
): void {
  stopSpeech();
  const token = ++castSpeechSeq;
  const line = getCastLine(hostId, kind, uiLang, seed);
  const extra = options?.extraText?.trim() ?? "";
  const clipUrl = getVoiceClipUrl(hostId, kind, uiLang, seed);

  const finishIfCurrent = () => {
    if (token !== castSpeechSeq) return;
    options?.onEnd?.();
  };

  if (!clipUrl) {
    const full = extra ? `${line} ${extra}` : line;
    speakText(full, { uiLang, onEnd: finishIfCurrent });
    return;
  }

  void playCastVoiceClip(clipUrl, {
    onEnd: () => {
      if (token !== castSpeechSeq) return;
      if (extra) {
        speakText(extra, { uiLang, onEnd: finishIfCurrent });
      } else {
        options?.onEnd?.();
      }
    },
  }).then((started) => {
    if (started) {
      trackLearningEvent("voice_clip_played", {
        host: String(hostId),
        lang: uiLang,
        kind,
      });
      return;
    }
    if (token !== castSpeechSeq) return;
    const full = extra ? `${line} ${extra}` : line;
    speakText(full, { uiLang, onEnd: finishIfCurrent });
  });
}

let sharedAudioCtx: AudioContext | null = null;

/** Gentle offline Web Audio chime without external sound files. */
export function playFeedbackChime(kind: "correct" | "wrong"): void {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes = kind === "correct" ? [523.25, 659.25] : [220, 174.61];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.17);
    });
  } catch {
    // Ignore blocked Web Audio contexts silently.
  }
}
