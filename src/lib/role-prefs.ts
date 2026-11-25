// src/lib/role-prefs.ts
// Device-local workspace role & adult-gate store ("cast.role.v1").
// Supports Learner (clean 4-tab student view), Parent/Guardian Hub, and Teacher Studio
// with an optional 4-digit Parent PIN for shared family phones.
"use client";

import { useSyncExternalStore } from "react";

export const ROLE_STORAGE_KEY = "cast.role.v1";
export const USER_ROLES = ["learner", "parent", "teacher"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export type RolePrefs = {
  role: UserRole;
  teacherName: string;
  schoolName: string;
  parentPin: string;
};

export const DEFAULT_ROLE_PREFS: RolePrefs = {
  role: "learner",
  teacherName: "",
  schoolName: "",
  parentPin: "",
};

const ROLE_CHANGE_EVENT = "cast:role-change";
const PIN_RE = /^\d{4}$/;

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
  const parentPin =
    typeof obj.parentPin === "string" && PIN_RE.test(obj.parentPin)
      ? obj.parentPin
      : "";
  return { role, teacherName, schoolName, parentPin };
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
