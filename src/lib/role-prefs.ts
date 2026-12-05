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

export type RolePrefs = {
  role: UserRole;
  teacherName: string;
  schoolName: string;
  parentPinHash: string;
};

export const DEFAULT_ROLE_PREFS: RolePrefs = {
  role: "learner",
  teacherName: "",
  schoolName: "",
  parentPinHash: "",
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
  return { role, teacherName, schoolName, parentPinHash };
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

export function setUserRole(role: UserRole): RolePrefs {
  return saveRolePrefs({ role });
}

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
