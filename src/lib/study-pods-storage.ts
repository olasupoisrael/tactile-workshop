// src/lib/study-pods-storage.ts
// Lightweight device-local saved Study Pods store & pod code helpers.
// Kept separate from src/lib/study-pods.ts so Home never pulls question banks.

import { useSyncExternalStore } from "react";
import type { ClassBand } from "@/lib/progress-storage";

export const SAVED_PODS_KEY = "cast.study-pods.v1";
const POD_CODE_RE = /^POD-[A-Z0-9]{6}$/;

export type SavedStudyPod = {
  podCode: string;
  podName: string;
  classBand: ClassBand;
  lastOpenedAt: string;
};

export function normalizePodCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

export function isValidPodCode(code: string): boolean {
  return POD_CODE_RE.test(normalizePodCode(code));
}

export function sanitizePodName(raw: string): string {
  return raw.replace(/[\r\n\t<>]+/g, " ").trim().slice(0, 40);
}

const EMPTY_PODS: readonly SavedStudyPod[] = [];
let cachedPodsRaw: string | null | undefined = undefined;
let cachedPodsSnapshot: readonly SavedStudyPod[] = EMPTY_PODS;

export function getSavedStudyPods(): readonly SavedStudyPod[] {
  if (typeof window === "undefined") return EMPTY_PODS;
  try {
    const raw = window.localStorage.getItem(SAVED_PODS_KEY);
    if (raw === cachedPodsRaw) return cachedPodsSnapshot;
    cachedPodsRaw = raw;
    if (!raw) {
      cachedPodsSnapshot = EMPTY_PODS;
      return cachedPodsSnapshot;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedPodsSnapshot = EMPTY_PODS;
      return cachedPodsSnapshot;
    }
    const valid = parsed.filter(
      (item): item is SavedStudyPod =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof item.podCode === "string" &&
        isValidPodCode(item.podCode) &&
        typeof item.podName === "string" &&
        typeof item.classBand === "string",
    );
    cachedPodsSnapshot = valid.slice(0, 12);
    return cachedPodsSnapshot;
  } catch {
    return EMPTY_PODS;
  }
}

export function saveStudyPodLocally(pod: {
  podCode: string;
  podName: string;
  classBand: ClassBand;
}): void {
  if (typeof window === "undefined") return;
  const code = normalizePodCode(pod.podCode);
  if (!isValidPodCode(code)) return;
  const existing = getSavedStudyPods().filter((p) => p.podCode !== code);
  const next: SavedStudyPod[] = [
    {
      podCode: code,
      podName: sanitizePodName(pod.podName) || code,
      classBand: pod.classBand,
      lastOpenedAt: new Date().toISOString(),
    },
    ...existing,
  ].slice(0, 12);
  try {
    const json = JSON.stringify(next);
    cachedPodsRaw = json;
    cachedPodsSnapshot = next;
    window.localStorage.setItem(SAVED_PODS_KEY, json);
    window.dispatchEvent(new Event("cast:study-pods"));
  } catch {
    // Ignore private-mode storage failures.
  }
}

export function removeSavedStudyPod(podCode: string): void {
  if (typeof window === "undefined") return;
  const code = normalizePodCode(podCode);
  const next = getSavedStudyPods().filter((p) => p.podCode !== code);
  try {
    const json = JSON.stringify(next);
    cachedPodsRaw = json;
    cachedPodsSnapshot = next;
    window.localStorage.setItem(SAVED_PODS_KEY, json);
    window.dispatchEvent(new Event("cast:study-pods"));
  } catch {
    // Ignore storage failures.
  }
}

function subscribeSavedPods(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (ev: StorageEvent) => {
    if (ev.key === null || ev.key === SAVED_PODS_KEY) {
      cachedPodsRaw = undefined;
      cb();
    }
  };
  const onCustom = () => {
    cachedPodsRaw = undefined;
    cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("cast:study-pods", onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("cast:study-pods", onCustom);
  };
}

export function useSavedStudyPods(): readonly SavedStudyPod[] {
  return useSyncExternalStore(subscribeSavedPods, getSavedStudyPods, () => EMPTY_PODS);
}

// ---------------------------------------------------------------------------
// Owner keys: the phone that creates a Pod keeps a secret that lets it delete
// the Pod for everyone. Kept apart from the saved list so "Remove" never
// throws the key away by accident.
// ---------------------------------------------------------------------------
export const POD_OWNER_KEYS_KEY = "cast.pod-owner-keys.v1";

function readOwnerKeys(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(POD_OWNER_KEYS_KEY) ?? "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeOwnerKeys(next: Record<string, string>): void {
  try {
    window.localStorage.setItem(POD_OWNER_KEYS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("cast:study-pods"));
  } catch {
    // Ignore storage failures.
  }
}

export function rememberPodOwnerKey(podCode: string, ownerKey: string): void {
  if (typeof window === "undefined") return;
  const code = normalizePodCode(podCode);
  if (!isValidPodCode(code) || !ownerKey) return;
  writeOwnerKeys({ ...readOwnerKeys(), [code]: ownerKey });
}

export function getPodOwnerKey(podCode: string): string {
  const key = readOwnerKeys()[normalizePodCode(podCode)];
  return typeof key === "string" ? key : "";
}

export function forgetPodOwnerKey(podCode: string): void {
  if (typeof window === "undefined") return;
  const code = normalizePodCode(podCode);
  const keys = readOwnerKeys();
  if (!(code in keys)) return;
  delete keys[code];
  writeOwnerKeys(keys);
}
