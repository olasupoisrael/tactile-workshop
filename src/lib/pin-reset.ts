// src/lib/pin-reset.ts
// "Forgot PIN?": the adult signs in to their account again (Google or email
// code). Once the sign-in and cloud sync finish, the old PIN is cleared so a
// new one can be set. The pending flag survives the Google redirect.
"use client";

const PIN_RESET_KEY = "cast.pinreset.v1";
const PIN_RESET_TTL_MS = 30 * 60 * 1000;

export function markPinResetPending(now = Date.now()): void {
  try {
    window.localStorage.setItem(PIN_RESET_KEY, String(now));
  } catch {
    // Ignore storage errors.
  }
}

export function isPinResetPending(now = Date.now()): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(PIN_RESET_KEY);
    if (!raw) return false;
    const at = Number(raw);
    return Number.isFinite(at) && now - at >= 0 && now - at < PIN_RESET_TTL_MS;
  } catch {
    return false;
  }
}

export function clearPinResetPending(): void {
  try {
    window.localStorage.removeItem(PIN_RESET_KEY);
  } catch {
    // Ignore storage errors.
  }
}
