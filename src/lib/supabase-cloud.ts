// src/lib/supabase-cloud.ts
// Lightweight, zero-dependency, offline-graceful Supabase RPC client for
// optional low-PII cloud sync (SM-XXXX-XXXX) and Live Teacher Classrooms (CLS-XXXXXX).
// All database writes & reads pass through audited SECURITY DEFINER RPCs; direct
// table access is revoked under strict RLS.

import {
  sanitizeProgressState,
  type ClassBand,
  type ProgressState,
  type WorldId,
} from "@/lib/progress-storage";
import { sanitizePupilDraft, type PupilDraft } from "@/lib/pupil-storage";
import type { RegionPackId } from "@/lib/region-packs";

export const CLOUD_SYNC_CODE_KEY = "cast.cloud.sync.v1";
export const CLASSROOM_CODE_KEY = "cast.classroom.last.v1";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const SYNC_CODE_RE = /^SM-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const CLASS_CODE_RE = /^CLS-[A-Z0-9]{6}$/;

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  const key = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").trim();
  if (!url || !key) return null;
  return { url, key };
}

export function isCloudSyncConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

export function randomChars(len: number): string {
  const out: string[] = [];
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const buf = new Uint8Array(len);
    crypto.getRandomValues(buf);
    for (let i = 0; i < len; i++) {
      out.push(CODE_ALPHABET[buf[i]! % CODE_ALPHABET.length]!);
    }
    return out.join("");
  }
  for (let i = 0; i < len; i++) {
    out.push(CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]!);
  }
  return out.join("");
}

export function generateSyncCode(): string {
  return `SM-${randomChars(4)}-${randomChars(4)}`;
}

export function generateClassCode(): string {
  return `CLS-${randomChars(6)}`;
}

export function normalizeSyncCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

export function normalizeClassCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

export function isValidSyncCode(code: string): boolean {
  return SYNC_CODE_RE.test(code);
}

export function isValidClassCode(code: string): boolean {
  return CLASS_CODE_RE.test(code);
}

/** Pure-JS SHA-256 fallback for environments without SubtleCrypto (e.g. non-HTTPS LAN IP). */
function sha256FallbackHex(ascii: string): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const bytes = new TextEncoder().encode(ascii);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15]!, 7) ^ rotr(w[i - 15]!, 18) ^ (w[i - 15]! >>> 3);
      const s1 = rotr(w[i - 2]!, 17) ^ rotr(w[i - 2]!, 19) ^ (w[i - 2]! >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i]! + w[i]!) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, "0"))
    .join("");
}

export async function hashSecretPin(scope: string, pin: string): Promise<string> {
  const input = `sabimaths-v4:${scope.trim().toUpperCase()}:${pin.trim()}`;
  if (typeof crypto !== "undefined" && crypto.subtle) {
    try {
      const data = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      return sha256FallbackHex(input);
    }
  }
  return sha256FallbackHex(input);
}

export async function callSupabaseRpc<T>(
  fnName: string,
  payload: Record<string, unknown>,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, error: "Cloud sync is not configured in this build." };
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, error: `Cloud service returned HTTP ${res.status}.` };
    }
    const json = (await res.json()) as T;
    return { ok: true, data: json };
  } catch {
    return { ok: false, error: "You appear to be offline. Local storage is safe." };
  }
}

export function getSavedSyncCode(): string {
  if (typeof window === "undefined") return "";
  try {
    const v = window.localStorage.getItem(CLOUD_SYNC_CODE_KEY) ?? "";
    return isValidSyncCode(v) ? v : "";
  } catch {
    return "";
  }
}

export function rememberSyncCode(code: string): void {
  if (typeof window === "undefined" || !isValidSyncCode(code)) return;
  try {
    window.localStorage.setItem(CLOUD_SYNC_CODE_KEY, code);
  } catch {}
}

export function getSavedClassroomCode(): string {
  if (typeof window === "undefined") return "";
  try {
    const v = window.localStorage.getItem(CLASSROOM_CODE_KEY) ?? "";
    return isValidClassCode(v) ? v : "";
  } catch {
    return "";
  }
}

export function rememberClassroomCode(code: string): void {
  if (typeof window === "undefined" || !isValidClassCode(code)) return;
  try {
    window.localStorage.setItem(CLASSROOM_CODE_KEY, code);
  } catch {}
}

export async function saveCloudBackup(params: {
  syncCode: string;
  pin: string;
  progress: ProgressState;
  pupil: PupilDraft;
  regionPack: RegionPackId;
}): Promise<{ ok: true; syncCode: string; updatedAt: string } | { ok: false; error: string }> {
  const code = normalizeSyncCode(params.syncCode);
  if (!isValidSyncCode(code)) {
    return { ok: false, error: "Sync code must look like SM-ABCD-1234." };
  }
  const cleanPin = params.pin.trim();
  if (cleanPin.length < 4 || cleanPin.length > 12) {
    return { ok: false, error: "Enter a 4–12 character PIN to protect this cloud backup." };
  }
  const pinHash = await hashSecretPin(code, cleanPin);
  const res = await callSupabaseRpc<{
    ok: boolean;
    sync_code?: string;
    updated_at?: string;
    error?: string;
  }>("save_cloud_backup", {
    p_sync_code: code,
    p_pin_hash: pinHash,
    p_nickname: params.pupil.nickname || "Learner",
    p_class_band: params.progress.classBand,
    p_region_pack: params.regionPack,
    p_progress: params.progress,
    p_pupil: params.pupil,
    p_total_solved: params.progress.totalSolved,
    p_streak_days: params.progress.streakDays,
  });

  if (!res.ok) return res;
  if (!res.data.ok) {
    return { ok: false, error: res.data.error ?? "Cloud backup failed." };
  }
  rememberSyncCode(code);
  return {
    ok: true,
    syncCode: res.data.sync_code ?? code,
    updatedAt: res.data.updated_at ?? new Date().toISOString(),
  };
}

export async function loadCloudBackup(syncCode: string): Promise<
  | {
      ok: true;
      syncCode: string;
      nickname: string;
      progress: ProgressState;
      pupil: PupilDraft;
      regionPack: RegionPackId;
      updatedAt: string;
    }
  | { ok: false; error: string }
> {
  const code = normalizeSyncCode(syncCode);
  if (!isValidSyncCode(code)) {
    return { ok: false, error: "Enter a valid Sync Code like SM-ABCD-1234." };
  }
  const res = await callSupabaseRpc<{
    ok: boolean;
    sync_code?: string;
    nickname?: string;
    region_pack?: string;
    progress?: unknown;
    pupil?: unknown;
    updated_at?: string;
    error?: string;
  }>("load_cloud_backup", { p_sync_code: code });

  if (!res.ok) return res;
  if (!res.data.ok) {
    return { ok: false, error: res.data.error ?? "Could not find that cloud backup." };
  }
  const regionPack: RegionPackId =
    res.data.region_pack === "gh" ||
    res.data.region_pack === "ke" ||
    res.data.region_pack === "global"
      ? res.data.region_pack
      : "ng";

  rememberSyncCode(code);
  return {
    ok: true,
    syncCode: code,
    nickname: res.data.nickname ?? "Learner",
    progress: sanitizeProgressState(res.data.progress),
    pupil: sanitizePupilDraft(res.data.pupil),
    regionPack,
    updatedAt: res.data.updated_at ?? "",
  };
}

export type ClassroomMeta = {
  class_code: string;
  school_name: string;
  class_name: string;
  class_band: ClassBand;
  region_pack: RegionPackId;
  created_at: string;
};

export type ClassroomSubmission = {
  id: string;
  receipt_code: string;
  student_alias: string;
  drill_title: string;
  world_id: string;
  class_band: ClassBand;
  seed: number;
  score: number;
  total: number;
  accuracy_pct: number;
  duration_sec: number;
  weak_topics: string[];
  submitted_at: string;
};

export type ClassroomDashboardData = {
  classroom: ClassroomMeta;
  summary: {
    submission_count: number;
    avg_accuracy_pct: number;
    top_weak_topics: Array<{ topic: string; misses: number }>;
  };
  submissions: ClassroomSubmission[];
};

export async function createClassroom(params: {
  schoolName: string;
  className: string;
  band: ClassBand;
  regionPack: RegionPackId;
  teacherPin: string;
}): Promise<{ ok: true; classroom: ClassroomMeta } | { ok: false; error: string }> {
  const school = params.schoolName.trim();
  const cls = params.className.trim();
  const pin = params.teacherPin.trim();
  if (school.length < 2 || cls.length < 2) {
    return { ok: false, error: "Enter both school name and class name." };
  }
  if (pin.length < 4 || pin.length > 16) {
    return { ok: false, error: "Set a 4–16 character Teacher PIN." };
  }
  const classCode = generateClassCode();
  const pinHash = await hashSecretPin(classCode, pin);

  const res = await callSupabaseRpc<{
    ok: boolean;
    class_code?: string;
    school_name?: string;
    class_name?: string;
    class_band?: ClassBand;
    region_pack?: RegionPackId;
    created_at?: string;
    error?: string;
  }>("create_classroom", {
    p_class_code: classCode,
    p_teacher_pin_hash: pinHash,
    p_school_name: school,
    p_class_name: cls,
    p_class_band: params.band,
    p_region_pack: params.regionPack,
  });

  if (!res.ok) return res;
  if (!res.data.ok || !res.data.class_code) {
    return { ok: false, error: res.data.error ?? "Could not create classroom." };
  }
  rememberClassroomCode(res.data.class_code);
  return {
    ok: true,
    classroom: {
      class_code: res.data.class_code,
      school_name: res.data.school_name ?? school,
      class_name: res.data.class_name ?? cls,
      class_band: res.data.class_band ?? params.band,
      region_pack: res.data.region_pack ?? params.regionPack,
      created_at: res.data.created_at ?? new Date().toISOString(),
    },
  };
}

export async function submitDrillResultToClassroom(params: {
  classCode: string;
  receiptCode: string;
  studentAlias: string;
  drillTitle: string;
  worldId: WorldId;
  band: ClassBand;
  seed: number;
  score: number;
  total: number;
  accuracyPct: number;
  durationSec: number;
  weakTopics: readonly string[];
}): Promise<{ ok: true; submissionId: string } | { ok: false; error: string }> {
  const code = normalizeClassCode(params.classCode);
  if (!isValidClassCode(code)) {
    return { ok: false, error: "Invalid classroom code." };
  }
  const res = await callSupabaseRpc<{
    ok: boolean;
    submission_id?: string;
    error?: string;
  }>("submit_drill_result", {
    p_class_code: code,
    p_receipt_code: params.receiptCode,
    p_student_alias: params.studentAlias.trim() || "Learner",
    p_drill_title: params.drillTitle.trim() || "Homework Drill",
    p_world_id: params.worldId,
    p_class_band: params.band,
    p_seed: params.seed,
    p_score: params.score,
    p_total: params.total,
    p_accuracy_pct: params.accuracyPct,
    p_duration_sec: params.durationSec,
    p_weak_topics: Array.from(new Set(params.weakTopics)).slice(0, 8),
  });
  if (!res.ok) return res;
  if (!res.data.ok) {
    return { ok: false, error: res.data.error ?? "Submission failed." };
  }
  return { ok: true, submissionId: res.data.submission_id ?? "ok" };
}

export async function fetchClassroomDashboard(params: {
  classCode: string;
  teacherPin: string;
}): Promise<{ ok: true; dashboard: ClassroomDashboardData } | { ok: false; error: string }> {
  const code = normalizeClassCode(params.classCode);
  if (!isValidClassCode(code)) {
    return { ok: false, error: "Classroom code must look like CLS-XXXXXX." };
  }
  const pinHash = await hashSecretPin(code, params.teacherPin);
  const res = await callSupabaseRpc<{
    ok: boolean;
    classroom?: ClassroomMeta;
    summary?: ClassroomDashboardData["summary"];
    submissions?: ClassroomSubmission[];
    error?: string;
  }>("get_classroom_dashboard", {
    p_class_code: code,
    p_teacher_pin_hash: pinHash,
  });
  if (!res.ok) return res;
  if (!res.data.ok || !res.data.classroom || !res.data.summary) {
    return { ok: false, error: res.data.error ?? "Unable to open classroom." };
  }
  rememberClassroomCode(code);
  return {
    ok: true,
    dashboard: {
      classroom: res.data.classroom,
      summary: res.data.summary,
      submissions: res.data.submissions ?? [],
    },
  };
}

// ---------------------------------------------------------------------------
// Weekly class league (public, aliases + points only)
// ---------------------------------------------------------------------------
export const PUPIL_CLASS_CODE_KEY = "cast.classroom.pupil.v1";

export type ClassLeagueRow = { alias: string; points: number; drills: number };

/** Remembers the class a pupil did homework for, so Home can show their league. */
export function rememberPupilClassCode(code: string): void {
  if (typeof window === "undefined") return;
  const clean = normalizeClassCode(code);
  if (!isValidClassCode(clean)) return;
  try {
    window.localStorage.setItem(PUPIL_CLASS_CODE_KEY, clean);
  } catch {
    // Ignore storage failures.
  }
}

export function getPupilClassCode(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(PUPIL_CLASS_CODE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function forgetPupilClassCode(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PUPIL_CLASS_CODE_KEY);
  } catch {
    // Ignore.
  }
}

export async function fetchClassLeague(
  classCode: string,
): Promise<{ ok: true; weekStart: string; rows: ClassLeagueRow[] } | { ok: false; error: string }> {
  const code = normalizeClassCode(classCode);
  if (!isValidClassCode(code)) return { ok: false, error: "Invalid classroom code." };
  const res = await callSupabaseRpc<{
    ok: boolean;
    week_start?: string;
    rows?: ClassLeagueRow[];
    error?: string;
  }>("get_class_league", { p_class_code: code });
  if (!res.ok) return res;
  if (!res.data.ok) return { ok: false, error: res.data.error ?? "League unavailable." };
  return { ok: true, weekStart: res.data.week_start ?? "", rows: res.data.rows ?? [] };
}
