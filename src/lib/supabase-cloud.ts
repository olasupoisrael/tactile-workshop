// src/lib/supabase-cloud.ts
// Lightweight, zero-dependency, offline-graceful Supabase RPC client for
// optional low-PII cloud sync (SM-XXXX-XXXX) and Live Teacher Classrooms (CLS-XXXXXX).
// All database writes & reads pass through audited SECURITY DEFINER RPCs; direct
// table access is revoked under strict RLS.

import type { ClassBand, WorldId } from "@/lib/progress-storage";
import type { RegionPackId } from "@/lib/region-packs";
import { sha256SyncHex } from "@/lib/sha256";
import { getFreshAccessToken } from "@/lib/supabase-auth";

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
      return sha256SyncHex(input);
    }
  }
  return sha256SyncHex(input);
}

export async function callSupabaseRpc<T>(
  fnName: string,
  payload: Record<string, unknown>,
  options: { asUser?: boolean } = {},
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, error: "Cloud sync is not configured in this build." };
  }
  try {
    // Signed in: send the account's token, so the database knows who is asking
    // (classrooms belong to their teacher; league names to their learner).
    const userToken = options.asUser ? await getFreshAccessToken().catch(() => null) : null;
    const send = (bearer: string) =>
      fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: cfg.key,
          Authorization: `Bearer ${bearer}`,
        },
        body: JSON.stringify(payload),
      });
    let res = await send(userToken ?? cfg.key);
    // A stale sign-in shouldn't block a class: try once more as a guest.
    if (userToken && res.status === 401) res = await send(cfg.key);
    if (!res.ok) {
      return { ok: false, error: `Cloud service returned HTTP ${res.status}.` };
    }
    const json = (await res.json()) as T;
    return { ok: true, data: json };
  } catch {
    return { ok: false, error: "You appear to be offline. Local storage is safe." };
  }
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
  }, { asUser: true });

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
    p_drill_title: params.drillTitle.trim() || "WhatsApp Homework",
    p_world_id: params.worldId,
    p_class_band: params.band,
    p_seed: params.seed,
    p_score: params.score,
    p_total: params.total,
    p_accuracy_pct: params.accuracyPct,
    p_duration_sec: params.durationSec,
    p_weak_topics: Array.from(new Set(params.weakTopics)).slice(0, 8),
  }, { asUser: true });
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
  }, { asUser: true });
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

export type MyClassroom = Pick<ClassroomMeta, "class_code" | "school_name" | "class_name" | "class_band" | "created_at">;

/** Classes owned by the signed-in teacher's account (newest first). */
export async function fetchMyClassrooms(): Promise<
  { ok: true; classes: MyClassroom[] } | { ok: false; error: string }
> {
  const res = await callSupabaseRpc<{ ok: boolean; classes?: MyClassroom[]; error?: string }>(
    "my_classrooms",
    {},
    { asUser: true },
  );
  if (!res.ok) return res;
  if (!res.data.ok) return { ok: false, error: res.data.error ?? "Could not load your classes." };
  const classes = (res.data.classes ?? []).filter((c) => isValidClassCode(c.class_code));
  return { ok: true, classes };
}

// ---------------------------------------------------------------------------
// Weekly class league (public, aliases + points only)
// ---------------------------------------------------------------------------
export const PUPIL_CLASS_CODE_KEY = "cast.classroom.pupil.v1";

/** `learned`: questions fixed on a later try of the same homework (newer SQL only). */
export type ClassLeagueRow = { alias: string; points: number; drills: number; learned?: number };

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
