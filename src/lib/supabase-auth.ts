// src/lib/supabase-auth.ts
// Zero-dependency, local-first Supabase Auth & automatic account cloud sync.
// New accounts prove their email with a 6-digit code typed into the app (or with Google),
// then local progress merges into the cloud account without conflicts.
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
  nameKey,
  sanitizeFormerNames,
  sanitizeProfilesStore,
  type LearnerProfile,
  type ProfilesStore,
} from "@/lib/profiles-storage";
import {
  sanitizeActiveDays,
  saveProgress,
  type LastTopic,
  type ProgressState,
  type TopicMastery,
} from "@/lib/progress-storage";
import { savePupilDraft, withChosenGender } from "@/lib/pupil-storage";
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

import { GUEST_MODE_KEY } from "@/lib/device-reset";

export const AUTH_SESSION_STORAGE_KEY = "cast.auth.session.v1";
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
  /** The account finished the "Who are you? / What class?" welcome on some phone. */
  onboarded?: boolean;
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
      // Signed in now, so this phone is no longer in "try without an account" mode.
      window.localStorage.removeItem(GUEST_MODE_KEY);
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

const SERVER_SYNC_STATE: AccountSyncState = { status: "idle", lastSyncedAt: null, error: null };

export function useAccountSyncState(): AccountSyncState {
  return useSyncExternalStore(subscribeAuth, () => currentSyncState, () => SERVER_SYNC_STATE);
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
    (typeof rec.error === "string" && rec.error) ||
    (typeof rec.msg === "string" && rec.msg) ||
    (typeof rec.error_description === "string" && rec.error_description) ||
    (typeof rec.message === "string" && rec.message);
  return msg || fallback;
}

export function isUntouchedGuestStore(store: ProfilesStore): boolean {
  if (store.profiles.length !== 1) return false;
  const p = store.profiles[0]!;
  return (
    !p.pupil.nickname.trim() &&
    // Picking a class is setting up: an account that only did that is not blank.
    !p.progress.schoolPicked &&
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
    ...(a.bestStreak || b.bestStreak ? { bestStreak: Math.max(a.bestStreak ?? 0, b.bestStreak ?? 0) } : {}),
    lastActiveDate:
      (b.lastActiveDate ?? "") > (a.lastActiveDate ?? "")
        ? b.lastActiveDate
        : a.lastActiveDate,
    totalSolved: Math.max(a.totalSolved, b.totalSolved),
    totalSessions: Math.max(a.totalSessions, b.totalSessions),
    unlockedStamps: Array.from(new Set([...a.unlockedStamps, ...b.unlockedStamps])),
    topicMastery: mergedMastery,
    ...(laterLastTopic(a.lastTopic, b.lastTopic) ? { lastTopic: laterLastTopic(a.lastTopic, b.lastTopic) } : {}),
    ...(b.dailyGoal ?? a.dailyGoal ? { dailyGoal: base.dailyGoal ?? b.dailyGoal ?? a.dailyGoal } : {}),
    ...(a.activeDays || b.activeDays ? { activeDays: sanitizeActiveDays([...(a.activeDays ?? []), ...(b.activeDays ?? [])]) } : {}),
  };
}

/** Home's Continue follows whichever device practised last. */
function laterLastTopic(a: LastTopic | undefined, b: LastTopic | undefined): LastTopic | undefined {
  if (!a) return b;
  if (!b) return a;
  return b.at > a.at ? b : a;
}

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
    const locName = nameKey(loc.pupil.nickname);
    const matchIdx = mergedProfiles.findIndex((rem) => {
      const remName = nameKey(rem.pupil.nickname);
      if (locName && remName) {
        return (
          locName === remName ||
          (rem.formerNames ?? []).includes(locName) ||
          (loc.formerNames ?? []).includes(remName)
        );
      }
      return rem.id === loc.id;
    });

    if (matchIdx >= 0) {
      const rem = mergedProfiles[matchIdx]!;
      const remName = nameKey(rem.pupil.nickname);
      const preferLocalPupil =
        loc.progress.totalSolved > rem.progress.totalSolved && Boolean(locName);
      let pupil = preferLocalPupil
        ? loc.pupil
        : rem.pupil.nickname.trim()
          ? rem.pupil
          : loc.pupil;
      // A boy/girl the learner picked on either side wins over the old default.
      if (!pupil.genderSet) {
        const picked = [loc.pupil, rem.pupil].find((p) => p.genderSet);
        if (picked) pupil = withChosenGender(pupil, picked.gender);
      }
      // A rename on either side wins over the old name, whoever has more progress.
      if (locName && remName && locName !== remName) {
        if ((rem.formerNames ?? []).includes(locName)) {
          pupil = { ...pupil, nickname: rem.pupil.nickname };
        } else if ((loc.formerNames ?? []).includes(remName)) {
          pupil = { ...pupil, nickname: loc.pupil.nickname };
        }
      }
      const formerNames = sanitizeFormerNames(
        [...(rem.formerNames ?? []), ...(loc.formerNames ?? []), locName, remName],
        pupil.nickname,
      );
      const merged: LearnerProfile = {
        ...rem,
        pupil,
        progress: mergeProgressStates(rem.progress, loc.progress),
      };
      if (formerNames.length > 0) merged.formerNames = formerNames;
      else delete merged.formerNames;
      mergedProfiles[matchIdx] = merged;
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

/**
 * True when a signed-in account was already set up, on this phone or another:
 * it has learner progress or a name, a class was picked, a parent/teacher
 * profile was made, or the cloud row says the welcome was finished. Only a
 * brand-new account should see "Who are you?" again.
 */
export function accountAlreadySetUp(
  store: ProfilesStore,
  remoteRole?: RolePrefs | null,
  remoteSettings?: AccountSettingsPayload | null,
): boolean {
  if (remoteSettings?.onboarded === true) return true;
  if (!isUntouchedGuestStore(store)) return true;
  if (store.profiles.some((p) => p.progress.schoolPicked)) return true;
  if (remoteRole) {
    if (remoteRole.role !== "learner") return true;
    if (remoteRole.adultName.trim() || remoteRole.adultRoles.length > 0) return true;
    if (remoteRole.parentPinHash) return true;
  }
  return false;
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
    // Only a brand-new account still gets the "Who are you? / What class?" welcome.
    if (accountAlreadySetUp(clean, remoteRole, remoteSettings)) {
      window.localStorage.setItem(ONBOARDED_KEY, "1");
    }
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
      parentPinHash: remoteRole.parentPinHash || localRole.parentPinHash,
      adultName: remoteRole.adultName || localRole.adultName,
      adultRoles: Array.from(new Set([...localRole.adultRoles, ...remoteRole.adultRoles])),
      adultAvatar: remoteRole.adultName ? remoteRole.adultAvatar : localRole.adultAvatar,
    });
  }
  if (
    remoteSettings?.voiceAccent &&
    (VOICE_ACCENTS as readonly string[]).includes(remoteSettings.voiceAccent)
  ) {
    setVoiceAccent(remoteSettings.voiceAccent);
  }
  if (
    remoteSettings?.uiLang &&
    (UI_LANGUAGES as readonly string[]).includes(remoteSettings.uiLang)
  ) {
    setUiLanguage(remoteSettings.uiLang);
  }
}

/** The signed-in account's access token (refreshed if needed), or null for guests. */
export async function getFreshAccessToken(): Promise<string | null> {
  const session = await ensureFreshSession();
  return session?.accessToken || null;
}

// One refresh at a time. Each refresh token works once: two refreshes racing
// with the same token (sync, feedback and the page all asking together, or two
// open windows) made the second one fail, and that failure used to sign the
// phone out, so the installed app kept asking to sign in again.
let refreshInFlight: Promise<AuthSession | null> | null = null;
const REFRESH_LOCK_NAME = "sabimaths-auth-refresh";

async function ensureFreshSession(): Promise<AuthSession | null> {
  const session = readAuthSession();
  if (!session) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (session.expiresAt > nowSec + 60) {
    return session;
  }
  if (!refreshInFlight) {
    refreshInFlight = refreshSessionOnce().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/** Runs the refresh while holding a lock shared by every open window of the app. */
function refreshSessionOnce(): Promise<AuthSession | null> {
  const locks = typeof navigator !== "undefined" ? (navigator as Navigator & { locks?: LockManager }).locks : undefined;
  if (locks?.request) {
    const viaLock = locks.request(REFRESH_LOCK_NAME, () => refreshStoredSession()) as unknown as Promise<AuthSession | null>;
    return viaLock.catch(() => refreshStoredSession());
  }
  return refreshStoredSession();
}

/** Error codes that mean this refresh token can never work again. */
const DEAD_REFRESH_CODES = new Set([
  "refresh_token_not_found",
  "refresh_token_already_used",
  "session_not_found",
  "session_expired",
  "user_not_found",
  "user_banned",
  "invalid_grant",
]);

async function refreshStoredSession(): Promise<AuthSession | null> {
  // Re-read: another window may have refreshed while this one waited for the lock.
  const session = readAuthSession();
  if (!session) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  if (session.expiresAt > nowSec + 60) return session;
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
      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      const latest = readAuthSession();
      if (latest && latest.refreshToken !== session.refreshToken) {
        // Someone else refreshed in the meantime: use their session.
        return latest;
      }
      const code = readErrorCode(json);
      if ((res.status === 400 || res.status === 401) && (DEAD_REFRESH_CODES.has(code) || code === "")) {
        writeAuthSession(null);
        return null;
      }
      // Server busy, rate limited or a network hiccup: stay signed in and retry later.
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

/** Answers from /auth/v1/user that mean this sign-in is gone for good. */
const GONE_ACCOUNT_CODES = new Set(["user_not_found", "session_not_found", "user_banned"]);

/**
 * Asks Supabase whether the signed-in account still exists, and signs this
 * phone out if Supabase clearly says it does not (deleted in the dashboard,
 * removed by the 30-day delete job, or signed out everywhere). Without this, a
 * deleted account kept working until its sign-in expired, up to an hour later.
 *
 * Never signs out on anything else: offline, network errors, a busy server or
 * an unclear answer all leave the phone signed in, because the app works offline.
 * Returns "signed-out" only when it signed the phone out.
 */
export async function checkAccountStillExists(): Promise<"ok" | "signed-out" | "unknown"> {
  const cfg = getSupabaseConfig();
  if (!cfg) return "unknown";
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "unknown";
  const session = await ensureFreshSession();
  if (!session) return readAuthSession() ? "unknown" : "signed-out";
  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      method: "GET",
      headers: { apikey: cfg.key, Authorization: `Bearer ${session.accessToken}` },
    });
    if (res.ok) return "ok";
    if (res.status !== 401 && res.status !== 403 && res.status !== 404) return "unknown";
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!GONE_ACCOUNT_CODES.has(readErrorCode(json))) return "unknown";
    // Only sign out the sign-in that was checked, not one made meanwhile.
    if (readAuthSession()?.accessToken !== session.accessToken) return "unknown";
    writeAuthSession(null);
    setSyncState({ status: "idle", lastSyncedAt: null, error: null });
    return "signed-out";
  } catch {
    return "unknown";
  }
}

function readLocalSettingsPayload(): AccountSettingsPayload {
  if (typeof window === "undefined") return {};
  try {
    const voiceAccent = window.localStorage.getItem("cast.voice-accent.v1") as VoiceAccent | null;
    const uiLang = window.localStorage.getItem("cast.ui-lang.v0") as UiLanguage | null;
    const onboarded = window.localStorage.getItem(ONBOARDED_KEY) === "1";
    return {
      ...(voiceAccent ? { voiceAccent } : {}),
      ...(uiLang ? { uiLang } : {}),
      ...(onboarded ? { onboarded: true } : {}),
    };
  } catch {
    return {};
  }
}

/**
 * The cloud row's updated_at as this phone last saw it, per account. A save
 * only goes through if the row still has that value; otherwise another phone
 * saved in between, so this phone merges the cloud copy in first instead of
 * overwriting it.
 */
export const SYNC_VERSION_STORAGE_KEY = "cast.sync.version.v1";
const MAX_SYNC_RETRIES = 2;

/** undefined: this phone has not synced this account yet; null: the account has no cloud row yet. */
function readSyncedVersion(userId: string): string | null | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(SYNC_VERSION_STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { userId?: unknown; updatedAt?: unknown };
    if (parsed.userId !== userId) return undefined;
    return typeof parsed.updatedAt === "string" ? parsed.updatedAt : undefined;
  } catch {
    return undefined;
  }
}

function writeSyncedVersion(userId: string, updatedAt: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SYNC_VERSION_STORAGE_KEY, JSON.stringify({ userId, updatedAt }));
  } catch {
    // Ignore storage quota errors; the next save will merge first.
  }
}

export async function pullAndMergeCloudAccount(attempt = 0): Promise<{ ok: boolean; error?: string }> {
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
    return await pushCloudAccountNow(merged, {
      expectedUpdatedAt: row && typeof row.updated_at === "string" ? row.updated_at : null,
      attempt,
    });
  } catch {
    setSyncState({ status: "offline", error: null });
    return { ok: false, error: "Offline — local progress is safe and will sync automatically." };
  }
}

type PushOptions = {
  /** The cloud row's updated_at this save expects (null: no row yet). Defaults to the last one seen. */
  expectedUpdatedAt?: string | null;
  attempt?: number;
};

/**
 * Saves this phone's learners, role and settings to the cloud account.
 * The save only replaces the cloud copy if nobody else saved since this phone
 * last synced. If another phone did, its progress is merged in first, so a
 * phone that was offline for days can never wipe out progress made elsewhere.
 */
export async function pushCloudAccountNow(
  explicitStore?: ProfilesStore,
  options: PushOptions = {},
): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSupabaseConfig();
  const session = await ensureFreshSession();
  if (!cfg || !session) return { ok: false, error: "Not signed in." };

  const attempt = options.attempt ?? 0;
  const expected =
    options.expectedUpdatedAt !== undefined
      ? options.expectedUpdatedAt
      : readSyncedVersion(session.userId);
  // Never synced this account from this phone: merge with the cloud copy first.
  if (expected === undefined) return pullAndMergeCloudAccount(attempt);

  const store = explicitStore ?? loadProfilesStore();
  const totalSolved = store.profiles.reduce((sum, p) => sum + p.progress.totalSolved, 0);
  const nowIso = new Date().toISOString();
  const payload = {
    email: session.email,
    profiles_json: store,
    role_prefs_json: loadRolePrefs(),
    settings_json: readLocalSettingsPayload(),
    total_solved: totalSolved,
    updated_at: nowIso,
  };
  const headers = {
    "Content-Type": "application/json",
    apikey: cfg.key,
    Authorization: `Bearer ${session.accessToken}`,
  };

  setSyncState({ status: "syncing", error: null });
  try {
    const res =
      expected === null
        ? // No cloud row yet: create it.
          await fetch(`${cfg.url}/rest/v1/user_accounts?on_conflict=user_id&select=updated_at`, {
            method: "POST",
            headers: { ...headers, Prefer: "resolution=merge-duplicates,return=representation" },
            body: JSON.stringify({ user_id: session.userId, ...payload }),
          })
        : // Only replace the cloud copy this phone last saw.
          await fetch(
            `${cfg.url}/rest/v1/user_accounts?user_id=eq.${encodeURIComponent(session.userId)}` +
              `&updated_at=eq.${encodeURIComponent(expected)}&select=updated_at`,
            {
              method: "PATCH",
              headers: { ...headers, Prefer: "return=representation" },
              body: JSON.stringify(payload),
            },
          );
    if (!res.ok) {
      setSyncState({ status: "error", error: `Save HTTP ${res.status}` });
      return { ok: false, error: `Cloud save failed (HTTP ${res.status}).` };
    }
    const rows = (await res.json().catch(() => [])) as Array<{ updated_at?: unknown }>;
    const saved = Array.isArray(rows) ? rows[0] : undefined;
    if (!saved) {
      // Another phone saved since this one last synced: merge its progress in, then save.
      if (attempt >= MAX_SYNC_RETRIES) {
        setSyncState({ status: "error", error: "Sync conflict" });
        return { ok: false, error: "Another device is saving right now. Your progress is safe here; try again soon." };
      }
      return pullAndMergeCloudAccount(attempt + 1);
    }
    writeSyncedVersion(
      session.userId,
      typeof saved.updated_at === "string" ? saved.updated_at : nowIso,
    );
    setSyncState({ status: "synced", lastSyncedAt: nowIso, error: null });
    return { ok: true };
  } catch {
    setSyncState({ status: "offline", error: null });
    return { ok: false, error: "Offline — changes saved on device." };
  }
}

const WEAK_PASSWORDS = new Set([
  "123456",
  "12345678",
  "password",
  "000000",
  "111111",
  "qwerty",
  "sabimaths",
]);

function validateNewPassword(password: string): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  if (WEAK_PASSWORDS.has(password.toLowerCase())) {
    return "Choose a less common password (avoid 123456, password, or qwerty).";
  }
  return null;
}

export type AuthResult =
  | { ok: true }
  | { ok: false; error: string; needsCode?: boolean };

/** Codes are 6 digits by default; older Supabase projects may still send 8. */
export function normaliseEmailCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 10);
}

export function isValidEmailAddress(raw: string): boolean {
  const email = raw.trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function readErrorCode(json: Record<string, unknown>): string {
  return typeof json.error_code === "string"
    ? json.error_code
    : typeof json.code === "string"
      ? json.code
      : "";
}

function friendlyRateLimitError(status: number, json: Record<string, unknown>): string | null {
  const code = readErrorCode(json);
  if (status === 429 || code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "Too many emails sent just now. Please wait a minute, then try again.";
  }
  return null;
}

/**
 * Sign up with email + password. Supabase emails a 6-digit code (no link to click);
 * the user types it in and `verifyEmailCode` starts the session.
 * If "Confirm email" is still off in Supabase, the session comes back straight away.
 */
export async function signUpWithEmailCode(
  emailRaw: string,
  password: string,
): Promise<AuthResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  if (!isValidEmailAddress(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const pwError = validateNewPassword(password);
  if (pwError) {
    return { ok: false, error: pwError };
  }

  try {
    const res = await fetch(`${cfg.url}/auth/v1/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email, password }),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const rate = friendlyRateLimitError(res.status, json);
      if (rate) return { ok: false, error: rate };
      const code = readErrorCode(json);
      if (code === "user_already_exists" || code === "email_exists") {
        return {
          ok: false,
          error: "An account with this email already exists. Switch to Sign In.",
        };
      }
      if (code === "email_address_invalid") {
        return { ok: false, error: "That email address can't receive mail. Check it and try again." };
      }
      if (code === "weak_password") {
        return { ok: false, error: "Choose a stronger password (at least 6 characters, not too common)." };
      }
      if (code === "signup_disabled") {
        return { ok: false, error: "New accounts are paused right now. Please try again later." };
      }
      return { ok: false, error: "Could not send your code right now. Please try again." };
    }

    // "Confirm email" switched off in Supabase: the session is returned straight away.
    const session = parseGoTrueSession(json, email);
    if (session) {
      writeAuthSession(session);
      await pullAndMergeCloudAccount();
      return { ok: true };
    }

    // An email that already has a confirmed account comes back as a user with no identities
    // (Supabase hides that the account exists and sends no email).
    const userObj =
      json.user && typeof json.user === "object"
        ? (json.user as Record<string, unknown>)
        : json;
    if (Array.isArray(userObj.identities) && userObj.identities.length === 0) {
      return {
        ok: false,
        error: "An account with this email already exists. Switch to Sign In.",
      };
    }
    return { ok: false, needsCode: true, error: "" };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

/** Type in the 6-digit code from the email. `signup` confirms a new account; `recovery` is for Forgot password. */
export async function verifyEmailCode(
  emailRaw: string,
  codeRaw: string,
  purpose: "signup" | "recovery",
): Promise<AuthResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  const token = normaliseEmailCode(codeRaw);
  if (token.length < 6) {
    return { ok: false, error: "Enter the 6-digit code from the email." };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ type: purpose === "signup" ? "email" : "recovery", email, token }),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      const rate = friendlyRateLimitError(res.status, json);
      if (rate) return { ok: false, error: rate };
      return {
        ok: false,
        error: "That code is wrong or has expired. Check the latest email, or tap Send a new code.",
      };
    }
    const session = parseGoTrueSession(json, email);
    if (!session) return { ok: false, error: "Could not start your session. Please try again." };
    writeAuthSession(session);
    await pullAndMergeCloudAccount();
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

/** Send the sign-up code again (for an account that has not been confirmed yet). */
export async function resendSignupCode(emailRaw: string): Promise<AuthResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  if (!isValidEmailAddress(email)) return { ok: false, error: "Enter a valid email address." };
  try {
    const res = await fetch(`${cfg.url}/auth/v1/resend`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ type: "signup", email }),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return {
        ok: false,
        error: friendlyRateLimitError(res.status, json) ?? "Could not send a new code. Please try again.",
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

/**
 * Sign in with Google. Google has already checked the email, so no code is needed.
 * Supabase sends the user back to this same page with the session in the URL hash,
 * which `consumeOAuthRedirectHashIfPresent` (run on every page load) picks up.
 */
export function googleSignInUrl(returnTo: string): string | null {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  const params = new URLSearchParams({ provider: "google", redirect_to: returnTo });
  return `${cfg.url}/auth/v1/authorize?${params.toString()}`;
}

export function startGoogleSignIn(): AuthResult {
  if (typeof window === "undefined") return { ok: false, error: "Not available here." };
  const returnTo = `${window.location.origin}${window.location.pathname}${window.location.search}`;
  const url = googleSignInUrl(returnTo);
  if (!url) return { ok: false, error: "Cloud accounts are not configured." };
  rememberReturnPath(`${window.location.pathname}${window.location.search}`);
  window.location.assign(url);
  return { ok: true };
}

/** Page to come back to after a Google sign-in, in case Supabase sends the user to the home page instead. */
export const AUTH_RETURN_KEY = "cast.auth.return.v1";
const RETURN_MAX_AGE_MS = 30 * 60 * 1000;

function rememberReturnPath(path: string): void {
  try {
    window.localStorage.setItem(AUTH_RETURN_KEY, JSON.stringify({ path, at: Date.now() }));
  } catch {
    // Storage blocked: Google still returns to Supabase's Site URL.
  }
}

/** Only same-site paths like "/learn/x?y=1"; never "//other.site" or a full URL. */
export function safeReturnPath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null;
  return raw.length <= 500 ? raw : null;
}

/**
 * The page the learner was on before a Google sign-in, if they have landed somewhere
 * else (usually the home page). Read once; the saved path is then forgotten.
 */
export function takeReturnPath(currentPath: string, now = Date.now()): string | null {
  if (typeof window === "undefined") return null;
  let saved: { path?: unknown; at?: unknown } | null = null;
  try {
    const raw = window.localStorage.getItem(AUTH_RETURN_KEY);
    window.localStorage.removeItem(AUTH_RETURN_KEY);
    saved = raw ? (JSON.parse(raw) as { path?: unknown; at?: unknown }) : null;
  } catch {
    return null;
  }
  if (!saved || typeof saved.at !== "number" || now - saved.at > RETURN_MAX_AGE_MS) return null;
  const path = safeReturnPath(saved.path);
  return path && path !== currentPath ? path : null;
}

/** Lower case, with no spaces or invisible characters that phone autofill sometimes adds. */
export function cleanEmail(raw: string): string {
  return raw.replace(/[\s\u200B-\u200D\uFEFF]/g, "").toLowerCase();
}

export async function signInWithEmailPassword(
  emailRaw: string,
  password: string,
): Promise<AuthResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = cleanEmail(emailRaw);
  if (!email.includes("@")) {
    return { ok: false, error: "Enter a valid email address." };
  }

  try {
    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email, password }),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      if (readErrorCode(json) === "email_not_confirmed") {
        // Started sign-up but never typed the code: send a fresh one.
        const resent = await resendSignupCode(email);
        return {
          ok: false,
          needsCode: true,
          error: resent.ok ? "" : resent.error,
        };
      }
      const rate = friendlyRateLimitError(res.status, json);
      if (rate) return { ok: false, error: rate };
      const code = readErrorCode(json);
      if (res.status === 400 && (code === "invalid_credentials" || code === "invalid_grant" || code === "")) {
        return {
          ok: false,
          error:
            "That email and password don't match. If you made this account with Google, tap Continue with Google, or tap Forgot password? to set a new one.",
        };
      }
      return {
        ok: false,
        error: `Couldn't sign in right now (error ${res.status}${code ? `, ${code}` : ""}). Please try again in a minute.`,
      };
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

/** Forgot password: emails a 6-digit code (no link). Verify it with `verifyEmailCode(..., "recovery")`. */
export async function requestPasswordReset(emailRaw: string): Promise<AuthResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, error: "Cloud accounts are not configured." };
  const email = emailRaw.trim().toLowerCase();
  if (!isValidEmailAddress(email)) {
    return { ok: false, error: "Enter your account email address first." };
  }
  try {
    const res = await fetch(`${cfg.url}/auth/v1/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      return {
        ok: false,
        error:
          friendlyRateLimitError(res.status, json) ??
          "Could not send a reset code right now. Please try again shortly.",
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
}

export async function updateAccountPassword(
  newPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  const session = await ensureFreshSession();
  if (!cfg || !session) return { ok: false, error: "Please sign in first." };
  const pwError = validateNewPassword(newPassword);
  if (pwError) return { ok: false, error: pwError };
  try {
    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ password: newPassword }),
    });
    if (!res.ok) {
      const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      return {
        ok: false,
        error: extractGoTrueError(json, "Could not update password."),
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error. Check your internet connection." };
  }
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

/** How long a deletion waits before it happens. Keep in step with the delete-account function. */
export const ACCOUNT_DELETION_GRACE_DAYS = 30;

/**
 * Step 1 of Delete account: emails a 6-digit code to the signed-in account's
 * address (Supabase "Magic Link" email template, see supabase/README.md).
 */
export async function sendAccountDeletionCode(): Promise<AuthResult> {
  const cfg = getSupabaseConfig();
  const session = readAuthSession();
  if (!cfg || !session?.email) return { ok: false, error: "Please sign in again, then try once more." };
  try {
    const res = await fetch(`${cfg.url}/auth/v1/otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ email: session.email.toLowerCase(), create_user: false }),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) {
      return { ok: false, error: friendlyRateLimitError(res.status, json) ?? "Could not send the code. Try again." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "No internet. Connect and try again." };
  }
}

/**
 * Step 2 of Delete account: checks the emailed code, then asks the
 * delete-account Edge Function to delete the account in 30 days. The function
 * signs the account out on every phone; the caller then calls signOutAccount(),
 * clears learner data and restarts the app (after showing the date).
 */
export async function requestAccountDeletion(
  codeRaw: string,
): Promise<{ ok: true; deleteAfter: string } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  const current = readAuthSession();
  if (!cfg || !current?.email) return { ok: false, error: "Please sign in again, then try once more." };
  const token = normaliseEmailCode(codeRaw);
  if (token.length < 6) return { ok: false, error: "Enter the 6-digit code from the email." };
  const email = current.email.toLowerCase();
  try {
    const verify = await fetch(`${cfg.url}/auth/v1/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.key },
      body: JSON.stringify({ type: "email", email, token }),
    });
    const vjson = (await verify.json().catch(() => ({}))) as Record<string, unknown>;
    if (!verify.ok) {
      return {
        ok: false,
        error:
          friendlyRateLimitError(verify.status, vjson) ??
          "That code is wrong or has expired. Check the latest email, or send a new code.",
      };
    }
    const session = parseGoTrueSession(vjson, email);
    if (!session) return { ok: false, error: "Could not check the code. Try again." };
    writeAuthSession(session);

    const res = await fetch(`${cfg.url}/functions/v1/delete-account`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: "{}",
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; deleteAfter?: string };
    if (!res.ok || !json.ok) {
      if (res.status === 404) return { ok: false, error: "Account deletion isn't switched on yet. Please try later." };
      return { ok: false, error: json.error || `Could not delete the account (HTTP ${res.status}).` };
    }
    const fallback = new Date(Date.now() + ACCOUNT_DELETION_GRACE_DAYS * 86400_000).toISOString();
    return { ok: true, deleteAfter: typeof json.deleteAfter === "string" ? json.deleteAfter : fallback };
  } catch {
    return { ok: false, error: "No internet. Connect and try again." };
  }
}

async function callAccountRpc(name: string): Promise<{ ok: boolean; value: unknown }> {
  const cfg = getSupabaseConfig();
  const session = await ensureFreshSession();
  if (!cfg || !session) return { ok: false, value: null };
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: "{}",
    });
    if (!res.ok) return { ok: false, value: null };
    return { ok: true, value: await res.json().catch(() => null) };
  } catch {
    return { ok: false, value: null };
  }
}

/** The date the signed-in account is due to be deleted, or null. */
export async function readPendingAccountDeletion(): Promise<string | null> {
  const res = await callAccountRpc("my_account_deletion");
  return res.ok && typeof res.value === "string" && res.value ? res.value : null;
}

/** "Keep my account": cancels a pending deletion. */
export async function cancelAccountDeletion(): Promise<boolean> {
  const res = await callAccountRpc("cancel_my_account_deletion");
  return res.ok;
}

/** "9 January 2027" */
export function formatDeletionDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "in 30 days";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export type AuthRedirectResult =
  | { kind: "signed-in"; email: string }
  | { kind: "error"; message: string };

function clearUrlHash(): void {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

/**
 * Runs on every page load. After "Continue with Google", Supabase sends the user back
 * with either the session or an error in the URL hash. Saves the session, cleans the URL,
 * and says what happened so the app can show it (never a silent blank page).
 */
export function consumeAuthRedirectHash(): AuthRedirectResult | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash;
  if (!hash || hash.length < 2) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ""));

  // Supabase auth errors always carry error_description (plain #anchors never do).
  if (params.has("error") && params.has("error_description")) {
    clearUrlHash();
    const code = params.get("error_code") ?? params.get("error") ?? "";
    const message =
      code === "access_denied"
        ? "Google sign-in was cancelled."
        : "Google sign-in didn't finish. Please try again, or use email instead.";
    return { kind: "error", message };
  }

  if (!hash.includes("access_token=")) return null;
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  const expiresIn = Number(params.get("expires_in") ?? "3600");
  if (!accessToken || !refreshToken) return null;

  try {
    const payloadPart = accessToken.split(".")[1];
    if (!payloadPart) return null;
    const decoded = JSON.parse(atob(payloadPart.replace(/-/g, "+").replace(/_/g, "/"))) as {
      sub?: string;
      email?: string;
    };
    if (!decoded.sub) return null;
    writeAuthSession({
      userId: decoded.sub,
      email: decoded.email ?? "",
      accessToken,
      refreshToken,
      expiresAt: Math.floor(Date.now() / 1000) + (Number.isFinite(expiresIn) ? expiresIn : 3600),
    });
    clearUrlHash();
    void pullAndMergeCloudAccount();
    return { kind: "signed-in", email: decoded.email ?? "" };
  } catch {
    return null;
  }
}

