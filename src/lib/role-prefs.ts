// src/lib/role-prefs.ts
// Device-local workspace role & adult-gate store ("cast.role.v1").
// Supports Learner (clean 4-tab student view), Parent/Guardian Hub, and Teacher Studio
// with an optional 4-digit Parent PIN for shared family phones.
"use client";

import { useSyncExternalStore } from "react";
import { sha256SyncHex } from "@/lib/sha256";

export const ROLE_STORAGE_KEY = "cast.role.v1";
export const USER_ROLES = ["learner", "parent", "teacher"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ADULT_ROLES = ["parent", "teacher"] as const;
export type AdultRole = (typeof ADULT_ROLES)[number];

export type RolePrefs = {
  /** The workspace this device is showing right now. */
  role: UserRole;
  teacherName: string;
  schoolName: string;
  parentPinHash: string;
  /** Name shown on the locked parent/teacher profile (e.g. "Mr Israel"). */
  adultName: string;
  /** What the adult on this device does. One person can be both. Empty = learner-only device. */
  adultRoles: AdultRole[];
  /** Which SabiMaths character stands for the adult on the profile picker. */
  adultAvatar: AdultAvatar;
};

export const ADULT_AVATARS = ["mr-bello", "mama-ngozi", "engr-ada", "coach-musa"] as const;
export type AdultAvatar = (typeof ADULT_AVATARS)[number];

export const DEFAULT_ROLE_PREFS: RolePrefs = {
  role: "learner",
  teacherName: "",
  schoolName: "",
  parentPinHash: "",
  adultName: "",
  adultRoles: [],
  adultAvatar: "mr-bello",
};

const ROLE_CHANGE_EVENT = "cast:role-change";
const PIN_RE = /^\d{4}$/;
const PIN_HASH_RE = /^[0-9a-f]{64}$/;

export function hashParentPin(pin: string): string {
  const clean = pin.trim();
  if (!PIN_RE.test(clean)) return "";
  return sha256SyncHex(`sabimaths-parent-pin-v1:${clean}`);
}

export function hasParentPin(prefs: Pick<RolePrefs, "parentPinHash">): boolean {
  return PIN_HASH_RE.test(prefs.parentPinHash);
}

export function verifyParentPin(candidatePin: string, expectedPinHash: string): boolean {
  if (!PIN_HASH_RE.test(expectedPinHash)) return true;
  const clean = candidatePin.trim();
  if (!PIN_RE.test(clean)) return false;
  return hashParentPin(clean) === expectedPinHash;
}

let cachedRaw: string | null | undefined;
let cachedPrefs: RolePrefs = DEFAULT_ROLE_PREFS;

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLen);
}

export function sanitizeRolePrefs(raw: unknown): RolePrefs {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_ROLE_PREFS;
  }
  const obj = raw as Record<string, unknown>;
  const role: UserRole =
    obj.role === "parent" || obj.role === "teacher" || obj.role === "learner"
      ? obj.role
      : "learner";
  const teacherName = cleanText(obj.teacherName, 24);
  const schoolName = cleanText(obj.schoolName, 40);
  let parentPinHash = "";
  if (typeof obj.parentPinHash === "string" && PIN_HASH_RE.test(obj.parentPinHash)) {
    parentPinHash = obj.parentPinHash;
  } else if (typeof obj.parentPin === "string" && PIN_RE.test(obj.parentPin)) {
    parentPinHash = hashParentPin(obj.parentPin);
  }
  const adultName = cleanText(obj.adultName, 24);
  let adultRoles: AdultRole[] = Array.isArray(obj.adultRoles)
    ? ADULT_ROLES.filter((r) => (obj.adultRoles as unknown[]).includes(r))
    : [];
  if (adultRoles.length === 0) {
    // Devices set up before adult profiles existed: infer from the old fields.
    if (role === "teacher") adultRoles = ["teacher"];
    else if (role === "parent" || parentPinHash) adultRoles = ["parent"];
  }
  if (role !== "learner" && !adultRoles.includes(role)) {
    adultRoles = ADULT_ROLES.filter((r) => r === role || adultRoles.includes(r));
  }
  const adultAvatar: AdultAvatar = (ADULT_AVATARS as readonly unknown[]).includes(obj.adultAvatar)
    ? (obj.adultAvatar as AdultAvatar)
    : "mr-bello";
  return { role, teacherName, schoolName, parentPinHash, adultName, adultRoles, adultAvatar };
}

/** True when a parent or teacher profile exists on this device. */
export function hasAdultProfile(prefs: Pick<RolePrefs, "adultRoles">): boolean {
  return prefs.adultRoles.length > 0;
}

/** The name on the locked adult profile tile. */
export function adultDisplayName(prefs: RolePrefs): string {
  if (prefs.adultName) return prefs.adultName;
  if (prefs.teacherName) return prefs.teacherName;
  return prefs.adultRoles.includes("teacher") && !prefs.adultRoles.includes("parent")
    ? "Teacher"
    : "Parent";
}

/** "Parent", "Teacher" or "Parent · Teacher". */
export function adultRolesLabel(prefs: Pick<RolePrefs, "adultRoles">): string {
  return prefs.adultRoles.map((r) => (r === "parent" ? "Parent" : "Teacher")).join(" · ");
}

/** Where the adult lands when they unlock their profile. */
export function adultHomeRole(prefs: RolePrefs): AdultRole {
  if (prefs.role === "parent" || prefs.role === "teacher") return prefs.role;
  return prefs.adultRoles[0] ?? "parent";
}

export function adultRoleHref(role: AdultRole): string {
  return role === "teacher" ? "/classroom" : "/parent";
}

/**
 * Whether moving from the current workspace into a parent/teacher workspace
 * needs the PIN. Going from learner into an adult area always does once a PIN
 * exists; moving between parent and teacher (or down to learner) never does.
 */
export function needsPinToEnterAdult(prefs: RolePrefs): boolean {
  return prefs.role === "learner" && hasParentPin(prefs);
}

export function loadRolePrefs(): RolePrefs {
  if (typeof window === "undefined") return DEFAULT_ROLE_PREFS;
  try {
    const raw = window.localStorage.getItem(ROLE_STORAGE_KEY);
    if (raw === cachedRaw) return cachedPrefs;
    cachedRaw = raw;
    cachedPrefs = raw ? sanitizeRolePrefs(JSON.parse(raw)) : DEFAULT_ROLE_PREFS;
    return cachedPrefs;
  } catch {
    return DEFAULT_ROLE_PREFS;
  }
}

export function saveRolePrefs(patch: Partial<RolePrefs>): RolePrefs {
  const current = loadRolePrefs();
  const next = sanitizeRolePrefs({ ...current, ...patch });
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedPrefs = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ROLE_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
    window.dispatchEvent(new Event(ROLE_CHANGE_EVENT));
  }
  return next;
}

// When an adult hands the phone to a learner, the role flips to "learner" a
// moment before the page leaves /parent or /classroom. The adult-area lock uses
// this to wait instead of flashing the PIN box during that moment.
let leftAdultAreaAt = 0;
const HANDOFF_GRACE_MS = 3000;

export function setUserRole(role: UserRole): RolePrefs {
  if (role === "learner" && loadRolePrefs().role !== "learner") {
    leftAdultAreaAt = Date.now();
  }
  return saveRolePrefs({ role });
}

/** True for a few seconds after switching from a parent/teacher profile to a learner. */
export function justLeftAdultArea(now = Date.now()): boolean {
  return now - leftAdultAreaAt < HANDOFF_GRACE_MS;
}

export const ADULT_HANDOFF_GRACE_MS = HANDOFF_GRACE_MS;

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === ROLE_STORAGE_KEY) {
      cachedRaw = undefined;
      cb();
    }
  };
  const onLocal = () => cb();
  window.addEventListener("storage", onStorage);
  window.addEventListener(ROLE_CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(ROLE_CHANGE_EVENT, onLocal);
  };
}

export function useRolePrefs(): RolePrefs {
  return useSyncExternalStore(subscribe, loadRolePrefs, () => DEFAULT_ROLE_PREFS);
}
