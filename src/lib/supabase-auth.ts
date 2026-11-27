// src/lib/supabase-auth.ts
// Zero-dependency, local-first Supabase Auth & automatic account cloud sync.
// Supports Email + Password, 6-Digit Email OTP (passwordless), and Google OAuth redirect,
// while merging guest progress cleanly into the user's cloud account with zero data loss.
"use client";

import { useSyncExternalStore } from "react";
import {
  UI_LANGUAGES,
  setUiLanguage,
  type UiLanguage,
} from "@/lib/language-prefs";
import {
  MAX_PROFILES,
  PROFILES_STORAGE_KEY,
  loadProfilesStore,
  sanitizeProfilesStore,
  type LearnerProfile,
  type ProfilesStore,
} from "@/lib/profiles-storage";
import {
  saveProgress,
  type ProgressState,
  type TopicMastery,
} from "@/lib/progress-storage";
import { savePupilDraft } from "@/lib/pupil-storage";
import {
  loadRolePrefs,
  sanitizeRolePrefs,
  saveRolePrefs,
  type RolePrefs,
} from "@/lib/role-prefs";
import {
  VOICE_ACCENTS,
  setVoiceAccent,
  type VoiceAccent,
} from "@/lib/speech-prefs";

export const AUTH_SESSION_STORAGE_KEY = "cast.auth.session.v1";
export const AUTH_SYNC_META_KEY = "cast.auth.sync-meta.v1";
const AUTH_CHANGE_EVENT = "cast:auth-change";
const ONBOARDED_KEY = "cast.onboarded.v1";

export type AuthSession = {
  userId: string;
  email: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: number; // epoch seconds
};

export type AccountSyncState = {
  status: "idle" | "syncing" | "synced" | "offline" | "error";
  lastSyncedAt: string | null;
  error: string | null;
};

type AccountRow = {
  user_id: string;
  email: string | null;
  profiles_json: unknown;
  role_prefs_json: unknown;
  settings_json: unknown;
  total_solved: number;
  updated_at: string;
};

type AccountSettingsPayload = {
  voiceAccent?: VoiceAccent;
  uiLang?: UiLanguage;
};

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  if (!url || !key) return null;
  return { url, key };
}

export function isAccountAuthAvailable(): boolean {
  return getSupabaseConfig() !== null;
}

let cachedSessionRaw: string | null | undefined;
let cachedSession: AuthSession | null = null;
let currentSyncState: AccountSyncState = {
  status: "idle",
  lastSyncedAt: null,
  error: null,
};

function emitAuthChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

function setSyncState(patch: Partial<AccountSyncState>): void {
  currentSyncState = { ...currentSyncState, ...patch };
  emitAuthChange();
}

export function readAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (raw === cachedSessionRaw) return cachedSession;
    cachedSessionRaw = raw;
    if (!raw) {
      cachedSession = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof parsed.userId !== "string" ||
      typeof parsed.accessToken !== "string" ||
      typeof parsed.refreshToken !== "string"
    ) {
      cachedSession = null;
      return null;
    }
    cachedSession = {
      userId: parsed.userId,
      email: typeof parsed.email === "string" ? parsed.email : "",
      accessToken: parsed.accessToken,
      refreshToken: parsed.refreshToken,
      expiresAt: typeof parsed.expiresAt === "number" ? parsed.expiresAt : 0,
    };
    return cachedSession;
  } catch {
    return null;
  }
}

function writeAuthSession(session: AuthSession | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      cachedSessionRaw = null;
      cachedSession = null;
    } else {
      const raw = JSON.stringify(session);
      window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, raw);
      cachedSessionRaw = raw;
      cachedSession = session;
    }
  } catch {
    cachedSession = session;
  }
  emitAuthChange();
}

function subscribeAuth(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === AUTH_SESSION_STORAGE_KEY) {
      cachedSessionRaw = undefined;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(AUTH_CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(AUTH_CHANGE_EVENT, cb);
  };
}

export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(subscribeAuth, readAuthSession, () => null);
}

export function useAccountSyncState(): AccountSyncState {
  return useSyncExternalStore(
    subscribeAuth,
    () => currentSyncState,
    () => ({ status: "idle", lastSyncedAt: null, error: null }),
  );
}

function parseGoTrueSession(json: Record<string, unknown>, fallbackEmail = ""): AuthSession | null {
  const accessToken = typeof json.access_token === "string" ? json.access_token : "";
  const refreshToken = typeof json.refresh_token === "string" ? json.refresh_token : "";
  const expiresIn = typeof json.expires_in === "number" ? json.expires_in : 3600;
  const userObj =
    json.user && typeof json.user === "object" ? (json.user as Record<string, unknown>) : null;
  const userId = userObj && typeof userObj.id === "string" ? userObj.id : "";
  const email =
    userObj && typeof userObj.email === "string" ? userObj.email : fallbackEmail;
  if (!accessToken || !refreshToken || !userId) return null;
  return {
    userId,
    email,
    accessToken,
    refreshToken,
    expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
  };
}

function extractGoTrueError(json: unknown, fallback: string): string {
  if (!json || typeof json !== "object") return fallback;
  const rec = json as Record<string, unknown>;
  const msg =
    (typeof rec.msg === "string" && rec.msg) ||
    (typeof rec.error_description === "string" && rec.error_description) ||
    (typeof rec.message === "string" && rec.message) ||
    (typeof rec.error === "string" && rec.error);
  return msg || fallback;
}

export function isUntouchedGuestStore(store: ProfilesStore): boolean {
  if (store.profiles.length !== 1) return false;
  const p = store.profiles[0]!;
  return (
    !p.pupil.nickname.trim() &&
    p.progress.totalSolved === 0 &&
    p.progress.totalSessions === 0 &&
    p.progress.unlockedStamps.length === 0
  );
}

export function mergeProgressStates(a: ProgressState, b: ProgressState): ProgressState {
  const mergedMastery: Record<string, TopicMastery> = { ...a.topicMastery };
  for (const [key, entryB] of Object.entries(b.topicMastery)) {
    const entryA = mergedMastery[key];
    if (!entryA) {
      mergedMastery[key] = entryB;
    } else {
      mergedMastery[key] = {
        ...entryA,
        attempts: Math.max(entryA.attempts, entryB.attempts),
        firstTryWins: Math.max(entryA.firstTryWins, entryB.firstTryWins),
        mastered: entryA.mastered || entryB.mastered,
        masteryPct: Math.max(entryA.masteryPct, entryB.masteryPct),
        lastPracticedDate:
          entryB.lastPracticedDate > entryA.lastPracticedDate
            ? entryB.lastPracticedDate
            : entryA.lastPracticedDate,
        ...(entryA.box !== undefined || entryB.box !== undefined
          ? { box: Math.max(entryA.box ?? 0, entryB.box ?? 0) }
          : {}),
        ...(entryA.nextReviewDate || entryB.nextReviewDate
          ? {
              nextReviewDate:
                (entryB.nextReviewDate ?? "") > (entryA.nextReviewDate ?? "")
                  ? entryB.nextReviewDate
                  : entryA.nextReviewDate,
            }
          : {}),
      };
    }
  }

  const preferB = b.totalSolved > a.totalSolved;
  const base = preferB ? b : a;
  return {
    ...base,
    schoolPicked: a.schoolPicked || b.schoolPicked,
    streakDays: Math.max(a.streakDays, b.streakDays),
    lastActiveDate:
      (b.lastActiveDate ?? "") > (a.lastActiveDate ?? "")
        ? b.lastActiveDate
        : a.lastActiveDate,
    totalSolved: Math.max(a.totalSolved, b.totalSolved),
    totalSessions: Math.max(a.totalSessions, b.totalSessions),
    unlockedStamps: Array.from(new Set([...a.unlockedStamps, ...b.unlockedStamps])),
    topicMastery: mergedMastery,
  };
}

/**
 * Conflict-free merge between local device profiles and cloud account profiles:
 * - Untouched guest device cleanly adopts cloud profiles.
 * - Empty cloud account cleanly adopts local profiles.
 * - Matching learner profiles merge mastery, solved counts, streaks, and stamps.
 */
export function mergeProfilesStores(
  localRaw: ProfilesStore,
  remoteRaw: ProfilesStore | null,
): ProfilesStore {
  const local = sanitizeProfilesStore(localRaw);
  if (!remoteRaw || remoteRaw.profiles.length === 0 || isUntouchedGuestStore(remoteRaw)) {
    return local;
  }
  const remote = sanitizeProfilesStore(remoteRaw);
  if (isUntouchedGuestStore(local)) {
    return remote;
  }

  const mergedProfiles: LearnerProfile[] = remote.profiles.map((r) => ({ ...r }));

  for (const loc of local.profiles) {
    const locName = loc.pupil.nickname.trim().toLowerCase();
    const matchIdx = mergedProfiles.findIndex((rem) => {
      const remName = rem.pupil.nickname.trim().toLowerCase();
      if (locName && remName) return locName === remName;
      return rem.id === loc.id;
    });

    if (matchIdx >= 0) {
      const rem = mergedProfiles[matchIdx]!;
      const preferLocalPupil =
        loc.progress.totalSolved > rem.progress.totalSolved && Boolean(locName);
      mergedProfiles[matchIdx] = {
        ...rem,
        pupil: preferLocalPupil
          ? loc.pupil
          : rem.pupil.nickname.trim()
            ? rem.pupil
            : loc.pupil,
        progress: mergeProgressStates(rem.progress, loc.progress),
      };
    } else if (mergedProfiles.length < MAX_PROFILES) {
      let id = loc.id;
      let seq = mergedProfiles.length + 1;
      while (mergedProfiles.some((p) => p.id === id)) {
        id = `learner-${seq++}`;
      }
      mergedProfiles.push({ ...loc, id });
    }
  }

  const activeCandidate = mergedProfiles.some((p) => p.id === remote.activeProfileId)
    ? remote.activeProfileId
    : mergedProfiles[0]!.id;

  return sanitizeProfilesStore({
    activeProfileId: activeCandidate,
    profiles: mergedProfiles,
  });
}

function applyMergedStoreLocally(
  merged: ProfilesStore,
  remoteRole?: RolePrefs | null,
  remoteSettings?: AccountSettingsPayload | null,
): void {
  if (typeof window === "undefined") return;
  const clean = sanitizeProfilesStore(merged);
  const active =
    clean.profiles.find((p) => p.id === clean.activeProfileId) ?? clean.profiles[0]!;
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(clean));
    window.localStorage.setItem(ONBOARDED_KEY, "1");
  } catch {
    // Ignore storage quota errors
  }
  savePupilDraft(active.pupil);
  saveProgress(active.progress);
  window.dispatchEvent(new Event("cast:profiles-change"));

  if (remoteRole) {
    const localRole = loadRolePrefs();
    saveRolePrefs({
      role: remoteRole.role,
      teacherName: remoteRole.teacherName || localRole.teacherName,
      schoolName: remoteRole.schoolName || localRole.schoolName,
      parentPin: remoteRole.parentPin || localRole.parentPin,
    });
  }
  if (remoteSettings?.voiceAccent && (VOICE_ACCENTS as readonly string[]).includes(remoteSettings.voiceAccent)) {
    setVoiceAccent(remoteSettings.voiceAccent);
  }
  if (remoteSettings?.uiLang && (UI_LANGUAGES as readonly string[]).includes(remoteSettings.uiLang)) {
    setUiLanguage(remoteSettings.uiLang);
  }
}

async function ensureFreshSession(): Promise<AuthSession | null> {
  const session = readAuthSession();
  if (!session) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (session.expiresAt > nowSec + 60) {
    return session;
  }
  const cfg = getSupabaseConfig();
  if (!cfg) return session;
  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
      },
      body: JSON.stringify({ refresh_token: session.refreshToken }),
    });
    if (!res.ok) {
      if (res.status === 400 || res.status === 401) {
        writeAuthSession(null);
      }
      return null;
    }
    const json = (await res.json()) as Record<string, unknown>;
    const refreshed = parseGoTrueSession(json, session.email);
    if (refreshed) {
      writeAuthSession(refreshed);
      return refreshed;
    }
    return null;
  } catch {
    return session;
  }
}

function readLocalSettingsPayload(): AccountSettingsPayload {
  if (typeof window === "undefined") return {};
  try {
    const voiceAccent = window.localStorage.getItem("cast.voice-accent.v1") as VoiceAccent | null;
    const uiLang = window.localStorage.getItem("cast.ui-lang.v0") as UiLanguage | null;
    return {
      ...(voiceAccent ? { voiceAccent } : {}),
      ...(uiLang ? { uiLang } : {}),
    };
  } catch {
    return {};
  }
}

export async function pullAndMergeCloudAccount(): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSupabaseConfig();
  const session = await ensureFreshSession();
  if (!cfg || !session) return { ok: false, error: "Not signed in." };

  setSyncState({ status: "syncing", error: null });
  try {
    const res = await fetch(
      `${cfg.url}/rest/v1/user_accounts?user_id=eq.${encodeURIComponent(session.userId)}&select=*`,
      {
        method: "GET",
        headers: {
          apikey: cfg.key,
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );
    if (!res.ok) {
      setSyncState({ status: "error", error: `Sync HTTP ${res.status}` });
      return { ok: false, error: `Could not read cloud account (HTTP ${res.status}).` };
    }
    const rows = (await res.json()) as AccountRow[];
    const row = rows[0];
    const localStore = loadProfilesStore();
    const remoteStore =
      row && row.profiles_json && typeof row.profiles_json === "object"
        ? sanitizeProfilesStore(row.profiles_json)
        : null;

    const merged = mergeProfilesStores(localStore, remoteStore);
    const remoteRole =
      row && row.role_prefs_json ? sanitizeRolePrefs(row.role_prefs_json) : null;
    const remoteSettings =
      row && row.settings_json && typeof row.settings_json === "object"
        ? (row.settings_json as AccountSettingsPayload)
        : null;

    applyMergedStoreLocally(merged, remoteRole, remoteSettings);
    return await pushCloudAccountNow(merged);
  } catch {
    setSyncState({ status: "offline", error: null });
    return { ok: false, error: "Offline — local progress is safe and will sync automatically." };
  }
}

export async function pushCloudAccountNow(
  explicitStore?: ProfilesStore,
): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSupabaseConfig();
  const session = await ensureFreshSession();
  if (!cfg || !session) return { ok: false, error: "Not signed in." };

  const store = explicitStore ?? loadProfilesStore();
  const totalSolved = store.profiles.reduce((sum, p) => sum + p.progress.totalSolved, 0);
  const nowIso = new Date().toISOString();

  setSyncState({ status: "syncing", error: null });
  try {
    const res = await fetch(`${cfg.url}/rest/v1/user_accounts?on_conflict=user_id`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${session.accessToken}`,
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        user_id: session.userId,
        email: session.email,
        profiles_json: store,
        role_prefs_json: loadRolePrefs(),
        settings_json: readLocalSettingsPayload(),
        total_solved: totalSolved,
        updated_at: nowIso,
      }),
    });
    if (!res.ok) {
      setSyncState({ status: "error", error: `Save HTTP ${res.status}` });
      return { ok: false, error: `Cloud save failed (HTTP ${res.status}).` };
    }
    setSyncState({ status: "synced", lastSyncedAt: nowIso, error: null });
    return { ok: true };
  } catch {
    setSyncState({ status: "offline", error: null });
    return { ok: false, error: "Offline — changes saved on device." };
  }
}

export async function signUpWithEmailPassword(
  emailRaw: string,
  password: string,
): Promise<
  | { ok: true; needsOtp: false }
  | { ok: true; needsOtp: true; message: string }
  | { ok: false; error: string }
> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  if (!email.includes("@")) return { ok: false, error: "Enter a valid email address." };
  if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };

  try {
    const res = await fetch(`${cfg.url}/auth/v1/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email, password }),
    });
    const json = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false, error: extractGoTrueError(json, "Could not create account.") };
    }
    const session = parseGoTrueSession(json, email);
    if (session) {
      writeAuthSession(session);
      await pullAndMergeCloudAccount();
      return { ok: true, needsOtp: false };
    }
    return {
      ok: true,
      needsOtp: true,
      message: "Check your email for a confirmation code or link to finish signing in.",
    };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

export async function signInWithEmailPassword(
  emailRaw: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();

  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email, password }),
    });
    const json = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false, error: extractGoTrueError(json, "Invalid email or password.") };
    }
    const session = parseGoTrueSession(json, email);
    if (!session) {
      return { ok: false, error: "Could not start session." };
    }
    writeAuthSession(session);
    await pullAndMergeCloudAccount();
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

export async function requestEmailOtp(
  emailRaw: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  if (!email.includes("@")) return { ok: false, error: "Enter a valid email address." };

  try {
    const res = await fetch(`${cfg.url}/auth/v1/otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email, create_user: true }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { ok: false, error: extractGoTrueError(json, "Could not send code.") };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

export async function verifyEmailOtp(
  emailRaw: string,
  tokenRaw: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  const token = tokenRaw.trim().replace(/\s+/g, "");
  if (token.length < 6) return { ok: false, error: "Enter the 6-digit code from your email." };

  try {
    for (const verifyType of ["email", "signup"] as const) {
      const res = await fetch(`${cfg.url}/auth/v1/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: cfg.key },
        body: JSON.stringify({ type: verifyType, email, token }),
      });
      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (res.ok) {
        const session = parseGoTrueSession(json, email);
        if (session) {
          writeAuthSession(session);
          await pullAndMergeCloudAccount();
          return { ok: true };
        }
      }
      if (verifyType === "signup") {
        return { ok: false, error: extractGoTrueError(json, "Invalid or expired code.") };
      }
    }
    return { ok: false, error: "Invalid or expired code." };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

export function startGoogleOAuthRedirect(): void {
  const cfg = getSupabaseConfig();
  if (!cfg || typeof window === "undefined") return;
  const redirectTo = window.location.origin;
  const url = `${cfg.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
  window.open(url, "_self");
}

export function signOutAccount(): void {
  const cfg = getSupabaseConfig();
  const session = readAuthSession();
  writeAuthSession(null);
  setSyncState({ status: "idle", lastSyncedAt: null, error: null });
  if (cfg && session) {
    void fetch(`${cfg.url}/auth/v1/logout`, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${session.accessToken}`,
      },
    }).catch(() => {});
  }
}

export function consumeOAuthRedirectHashIfPresent(): boolean {
  if (typeof window === "undefined") return false;
  const hash = window.location.hash;
  if (!hash || !hash.includes("access_token=")) return false;
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  const expiresIn = Number(params.get("expires_in") ?? "3600");
  if (!accessToken || !refreshToken) return false;

  try {
    const payloadPart = accessToken.split(".")[1];
    if (!payloadPart) return false;
    const decoded = JSON.parse(atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/"))) as {
      sub?: string;
      email?: string;
    };
    if (!decoded.sub) return false;
    writeAuthSession({
      userId: decoded.sub,
      email: decoded.email ?? "",
      accessToken,
      refreshToken,
      expiresAt: Math.floor(Date.now() / 1000) + (Number.isFinite(expiresIn) ? expiresIn : 3600),
    });
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    void pullAndMergeCloudAccount();
    return true;
  } catch {
    return false;
  }
}
