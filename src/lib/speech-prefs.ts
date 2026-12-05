// src/lib/speech-prefs.ts
// Device-local audio & read-aloud preference ("cast.audio.v0"), natural math speech
// formatter, Web Speech API helper (for blind & early-reader support), and gentle
// Web Audio feedback chimes (offline, zero external audio assets).
"use client";

import { readDataSaverActive } from "./data-saver";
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

export const VOICE_ACCENT_STORAGE_KEY = "cast.voice-accent.v1";
export const VOICE_ACCENTS = ["ng", "gb", "us"] as const;
export type VoiceAccent = (typeof VOICE_ACCENTS)[number];

export const VOICE_ACCENT_LABELS: Record<VoiceAccent, string> = {
  ng: "Nigerian",
  gb: "British (UK)",
  us: "American (US)",
};

const AUDIO_CHANGE_EVENT = "cast:audio-change";
const AUTO_READ_CHANGE_EVENT = "cast:autoread-change";
const VOICE_ACCENT_CHANGE_EVENT = "cast:voice-accent-change";

let cachedRaw: string | null | undefined;
let cachedPref: AudioPreference = "off";
let cachedAutoReadRaw: string | null | undefined;
let cachedAutoReadPref: AutoReadPreference = "auto";
let cachedAccentRaw: string | null | undefined;
let cachedAccent: VoiceAccent = "ng";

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
  if (typeof window === "undefined") return () => { };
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
  if (typeof window === "undefined") return () => { };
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

export function parseVoiceAccent(raw: string | null): VoiceAccent {
  if (raw === "ng" || raw === "gb" || raw === "us") return raw;
  return "ng";
}

function readAccentSnapshot(): VoiceAccent {
  if (typeof window === "undefined") return "ng";
  try {
    const raw = window.localStorage.getItem(VOICE_ACCENT_STORAGE_KEY);
    if (raw === cachedAccentRaw) return cachedAccent;
    cachedAccentRaw = raw;
    cachedAccent = parseVoiceAccent(raw);
    return cachedAccent;
  } catch {
    return cachedAccent;
  }
}

function subscribeAccent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => { };
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === VOICE_ACCENT_STORAGE_KEY) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(VOICE_ACCENT_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(VOICE_ACCENT_CHANGE_EVENT, onLocal);
  };
}

export function setVoiceAccent(accent: VoiceAccent): void {
  cachedAccentRaw = accent;
  cachedAccent = accent;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(VOICE_ACCENT_STORAGE_KEY, accent);
    } catch {
      // Ignore storage quota errors.
    }
    window.dispatchEvent(new Event(VOICE_ACCENT_CHANGE_EVENT));
  }
}

export function useVoiceAccent(): VoiceAccent {
  return useSyncExternalStore(subscribeAccent, readAccentSnapshot, () => "ng");
}

function pluralUnit(numStr: string, singular: string, plural: string): string {
  const n = Number(numStr);
  return Math.abs(n) === 1 ? `${numStr} ${singular}` : `${numStr} ${plural}`;
}

/** Formats currency, units, fractions, and math glyphs into natural spoken English/Pidgin. */
export function formatSpeechText(raw: string): string {
  return raw
    // Strip thousands commas inside numbers so "4,000" reads "four thousand"
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    // Currencies: ₦4000, #4000 (no space after # so "(2 # 3)" binary op stays intact), NGN 4000
    .replace(/₦\s*(\d+(?:\.\d+)?)/g, "$1 Naira")
    .replace(/#(\d+(?:\.\d+)?)/g, "$1 Naira")
    .replace(/\bNGN\s*(\d+(?:\.\d+)?)/gi, "$1 Naira")
    .replace(/\bNGN\b/g, "Naira")
    .replace(/GH₵\s*(\d+(?:\.\d+)?)/g, "$1 Cedis")
    // Percentages & temperatures
    .replace(/(\d+(?:\.\d+)?)\s*%/g, "$1 percent")
    .replace(/(\d+(?:\.\d+)?)\s*°C\b/gi, "$1 degrees Celsius")
    .replace(/(\d+(?:\.\d+)?)\s*°/g, "$1 degrees")
    // Compound units first
    .replace(/₦\/kg(?![a-zA-Z0-9])/gi, "Naira per kilogram")
    .replace(/\bkm\/h(?![a-zA-Z0-9])/gi, "kilometres per hour")
    .replace(/\bm\/s(?:\^2|²)(?![a-zA-Z0-9])/gi, "metres per second squared")
    .replace(/\bm\/s(?![a-zA-Z0-9])/gi, "metres per second")
    .replace(/\bcm(?:\^2|²)(?![a-zA-Z0-9])/gi, "square centimetres")
    .replace(/\bcm(?:\^3|³)(?![a-zA-Z0-9])/gi, "cubic centimetres")
    .replace(/\bm(?:\^2|²)(?![a-zA-Z0-9])/gi, "square metres")
    .replace(/\bm(?:\^3|³)(?![a-zA-Z0-9])/gi, "cubic metres")
    // Ratios (e.g. "ratio 2:3" -> "ratio 2 to 3", preserving clock times like "7:30")
    .replace(/\bratio\s+(\d+)\s*:\s*(\d+)/gi, "ratio $1 to $2")
    .replace(/\b(\d+)\s*:\s*(\d+)(?!\d)/g, (match, a: string, b: string) =>
      b.length === 2 ? match : `${a} to ${b}`,
    )
    // Unicode & slash fractions
    .replace(/½/g, " one half ")
    .replace(/⅓/g, " one third ")
    .replace(/¼/g, " one quarter ")
    .replace(/¾/g, " three quarters ")
    .replace(/\b1\/2\b/g, "one half")
    .replace(/\b1\/4\b/g, "one quarter")
    .replace(/\b3\/4\b/g, "three quarters")
    .replace(/\b(\d+)\/(\d+)\b/g, "$1 over $2")
    // Number bases (e.g. 1011₂, 24₅, 19₁₀) vs variable subscripts (x₁, y₂)
    .replace(/(\d+)₁₀/g, "$1 base 10")
    .replace(/([01]{2,})₂/g, "$1 base 2")
    .replace(/(\d+)₅/g, "$1 base 5")
    .replace(/([A-Za-z])₁/g, "$1 1")
    .replace(/([A-Za-z])₂/g, "$1 2")
    // Standalone SI & time units when preceded by a number
    .replace(/(\d+(?:\.\d+)?)\s*(?:secs?|s)(?![a-zA-Z0-9/²³°_])/g, (_, n: string) =>
      pluralUnit(n, "second", "seconds"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*mins?(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "minute", "minutes"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*(?:hrs?|h)(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "hour", "hours"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*km(?![a-zA-Z0-9/²³])/g, (_, n: string) =>
      pluralUnit(n, "kilometre", "kilometres"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*cm(?![a-zA-Z0-9/²³])/g, (_, n: string) =>
      pluralUnit(n, "centimetre", "centimetres"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*mm(?![a-zA-Z0-9/²³])/g, (_, n: string) =>
      pluralUnit(n, "millimetre", "millimetres"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*m(?![a-zA-Z0-9/²³])/g, (_, n: string) =>
      pluralUnit(n, "metre", "metres"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*kg(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "kilogram", "kilograms"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*mg(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "milligram", "milligrams"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*g(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "gram", "grams"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*m[lL](?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "millilitre", "millilitres"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*L(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "litre", "litres"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*kW(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "kilowatt", "kilowatts"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*W(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "watt", "watts"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*V(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "volt", "volts"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*A(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "ampere", "amperes"),
    )
    .replace(/(\d+(?:\.\d+)?)\s*Hz(?![a-zA-Z0-9/])/g, "$1 hertz")
    .replace(/(\d+(?:\.\d+)?)\s+N(?![a-zA-Z0-9/])/g, (_, n: string) =>
      pluralUnit(n, "newton", "newtons"),
    )
    // Powers, logs, roots & math operators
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
    .replace(/(\s|^)[-−](\d)/g, "$1minus $2")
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
  const parts: string[] = [formatSpeechText(problem.prompt[lang])];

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
let pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;
// Pin active utterances in module scope so Chromium/WebKit V8 GC never collects them mid-sentence.
const activeUtterances = new Set<SpeechSynthesisUtterance>();

export function stopSpeech(): void {
  castSpeechSeq += 1;
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  activeUtterances.clear();
  stopCastVoiceClip();
  if (!isSpeechSupported()) return;
  try {
    if (
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      window.speechSynthesis.paused
    ) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore browser speech synthesis cancellation failures.
  }
}

let voicesPrewarmed = false;

function ensureVoicesPrewarmed(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  try {
    const list = window.speechSynthesis.getVoices();
    if (!voicesPrewarmed && typeof window.speechSynthesis.addEventListener === "function") {
      voicesPrewarmed = true;
      window.speechSynthesis.addEventListener("voiceschanged", () => {
        try {
          window.speechSynthesis.getVoices();
        } catch {
          // Ignore browser voice enumeration errors.
        }
      });
    }
    return list;
  } catch {
    return [];
  }
}

/**
 * Ranks available native OS / browser neural voices at $0 API cost:
 * prioritizes Natural / Online / Google / Enhanced neural voices over legacy robotic
 * SAPI5 voices, while honoring Nigerian (en-NG / dialect), British (en-GB), or American (en-US).
 */
export function pickBestSpeechVoice(
  voices: readonly SpeechSynthesisVoice[],
  uiLang: UiLanguage | undefined,
  accent: VoiceAccent,
): { voice: SpeechSynthesisVoice | null; fallbackLang: string } {
  const fallbackLang =
    uiLang === "yo" && accent === "ng"
      ? "yo-NG"
      : uiLang === "ha" && accent === "ng"
        ? "ha-NG"
        : uiLang === "ig" && accent === "ng"
          ? "ig-NG"
          : accent === "gb"
            ? "en-GB"
            : accent === "us"
              ? "en-US"
              : "en-NG";

  if (voices.length === 0) {
    return { voice: null, fallbackLang };
  }

  const dialectPrefix =
    accent === "ng"
      ? uiLang === "yo"
        ? "yo"
        : uiLang === "ha"
          ? "ha"
          : uiLang === "ig"
            ? "ig"
            : null
      : null;

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const v of voices) {
    const langTag = (v.lang || "").toLowerCase().replace("_", "-");
    const name = (v.name || "").toLowerCase();

    let regionScore = -100;
    if (dialectPrefix && langTag.startsWith(dialectPrefix)) {
      regionScore = 130;
    } else if (accent === "ng") {
      if (langTag === "en-ng") regionScore = 110;
      else if (langTag === "en-gh" || langTag === "en-ke" || langTag === "en-za") regionScore = 75;
      else if (langTag === "en-gb") regionScore = 55;
      else if (langTag.startsWith("en")) regionScore = 25;
    } else if (accent === "gb") {
      if (langTag === "en-gb") regionScore = 110;
      else if (langTag === "en-ie" || langTag === "en-au" || langTag === "en-nz") regionScore = 60;
      else if (langTag.startsWith("en")) regionScore = 25;
    } else {
      if (langTag === "en-us") regionScore = 110;
      else if (langTag === "en-ca") regionScore = 60;
      else if (langTag.startsWith("en")) regionScore = 25;
    }

    if (regionScore < 0) continue;

    let qualityScore = 0;
    if (name.includes("natural") || name.includes("neural")) qualityScore += 45;
    if (name.includes("online")) qualityScore += 25;
    if (name.includes("google") || name.includes("enhanced") || name.includes("premium")) {
      qualityScore += 30;
    }
    if (
      name.includes("abeo") ||
      name.includes("ezinne") ||
      name.includes("sonia") ||
      name.includes("ryan") ||
      name.includes("libby") ||
      name.includes("aria") ||
      name.includes("jenny") ||
      name.includes("guy") ||
      name.includes("daniel") ||
      name.includes("samantha") ||
      name.includes("moira")
    ) {
      qualityScore += 20;
    }
    if (name.includes("desktop") || name.includes("espeak")) {
      qualityScore -= 25;
    }

    const total = regionScore + qualityScore;
    if (total > bestScore) {
      bestScore = total;
      best = v;
    }
  }

  return { voice: best, fallbackLang };
}

export function speakText(
  text: string,
  options?: {
    uiLang?: UiLanguage;
    contentLang?: Language;
    accent?: VoiceAccent;
    onEnd?: () => void;
  },
): void {
  const seq = ++castSpeechSeq;
  if (pendingSpeakTimer !== null) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  stopCastVoiceClip();
  if (!isSpeechSupported() || typeof SpeechSynthesisUtterance === "undefined") {
    options?.onEnd?.();
    return;
  }

  try {
    const cleaned = formatSpeechText(text);
    if (!cleaned) {
      options?.onEnd?.();
      return;
    }

    const wasBusy =
      window.speechSynthesis.speaking ||
      window.speechSynthesis.pending ||
      window.speechSynthesis.paused;
    if (wasBusy) {
      activeUtterances.clear();
      window.speechSynthesis.cancel();
    }

    const enqueue = () => {
      if (seq !== castSpeechSeq) return;
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const activeAccent = options?.accent ?? readAccentSnapshot();
        const voiceLangHint: UiLanguage | undefined = options?.contentLang ?? options?.uiLang;
        const utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.rate = activeAccent === "ng" ? 0.94 : 0.96;
        utterance.pitch = 1;

        const voices = ensureVoicesPrewarmed();
        const { voice, fallbackLang } = pickBestSpeechVoice(voices, voiceLangHint, activeAccent);

        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = fallbackLang;
        }

        activeUtterances.add(utterance);
        const cleanup = () => {
          activeUtterances.delete(utterance);
          if (seq === castSpeechSeq) {
            options?.onEnd?.();
          }
        };
        utterance.onend = cleanup;
        utterance.onerror = cleanup;

        window.speechSynthesis.speak(utterance);
      } catch {
        if (seq === castSpeechSeq) {
          options?.onEnd?.();
        }
      }
    };

    if (wasBusy) {
      pendingSpeakTimer = setTimeout(() => {
        pendingSpeakTimer = null;
        enqueue();
      }, 45);
    } else {
      enqueue();
    }
  } catch {
    options?.onEnd?.();
  }
}

export function previewVoiceAccent(accent: VoiceAccent, uiLang: UiLanguage = "en"): void {
  const sample =
    accent === "ng"
      ? uiLang === "pcm"
        ? "How far! Three squared plus four squared na twenty-five."
        : "Hello learner! Three squared plus four squared equals twenty-five."
      : accent === "gb"
        ? "Ready to practise? Three squared plus four squared equals twenty-five."
        : "Ready to practice? Three squared plus four squared equals twenty-five.";
  speakText(sample, { uiLang, accent });
}

/**
 * Speaks a cast guide line:
 * - When accent is "ng" (default Nigerian), plays the pre-recorded native Nigerian neural MP3 clip
 *   when available, falling back cleanly to ranked OS speech for Hausa/Yoruba/Igbo or offline.
 * - When the learner explicitly selects British ("gb") or American ("us") accent for clarity,
 *   speaks directly with the ranked British/American neural voice.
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
  const activeAccent = readAccentSnapshot();
  const clipUrl =
    activeAccent === "ng" && !readDataSaverActive()
      ? getVoiceClipUrl(hostId, kind, uiLang, seed)
      : null;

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

/** Short buzz on Android phones that support it (no-op on iOS and desktop). */
export function playFeedbackHaptic(kind: "correct" | "wrong"): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(kind === "correct" ? 25 : [40, 60, 40]);
  } catch {
    // Some browsers block vibration without a user gesture.
  }
}

/** Gentle offline Web Audio chime without external sound files. */
export function playFeedbackChime(kind: "correct" | "wrong"): void {
  if (typeof window === "undefined") return;
  playFeedbackHaptic(kind);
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
