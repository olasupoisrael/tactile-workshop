// src/lib/reminders.ts
// One daily practice reminder, picked in Parent Hub. Uses web push: the phone
// gives us a subscription, the database keeps it with the chosen time and time
// zone (migrations/20261218091000_practice_reminders.sql), and the
// send-reminders Edge Function sends it. Opening the app tells the server
// "here today", so no reminder comes on a day they already practised.
"use client";

import { useSyncExternalStore } from "react";
import { callSupabaseRpc } from "@/lib/supabase-cloud";

const KEY = "cast.reminder.v1";
const EVENT = "sabimaths:reminder";

/** Times offered, in minutes after midnight (7 AM, 4–7 PM). */
export const REMINDER_TIMES = [7 * 60, 16 * 60, 17 * 60, 18 * 60, 19 * 60] as const;

export type ReminderSetting = { minute: number; endpoint: string; touched?: string };

export type ReminderSupport = "ok" | "unsupported" | "install-first" | "blocked" | "not-set-up";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export function reminderTimeLabel(minute: number): string {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
}

export function localDayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function readSetting(): ReminderSetting | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<ReminderSetting>;
    if (typeof v.minute !== "number" || typeof v.endpoint !== "string") return null;
    return { minute: v.minute, endpoint: v.endpoint, touched: typeof v.touched === "string" ? v.touched : undefined };
  } catch {
    return null;
  }
}

function writeSetting(v: ReminderSetting | null): void {
  try {
    if (v) window.localStorage.setItem(KEY, JSON.stringify(v));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Storage full or blocked: the reminder still works, we just can't show it.
  }
  window.dispatchEvent(new Event(EVENT));
}

let cachedRaw: string | null | undefined;
let cachedValue: number = 0;
/** Chosen reminder minute, or 0 when off. */
function snapshot(): number {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = readSetting()?.minute ?? 0;
  }
  return cachedValue;
}

function subscribe(cb: () => void): () => void {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useReminderMinute(): number {
  return useSyncExternalStore(subscribe, snapshot, () => 0);
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Mac") && navigator.maxTouchPoints > 1);
}

function isInstalled(): boolean {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function getReminderSupport(): ReminderSupport {
  if (typeof window === "undefined") return "unsupported";
  if (!VAPID_PUBLIC_KEY) return "not-set-up";
  const hasPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  // iPhone only allows web push for apps added to the Home Screen.
  if (isIos() && !isInstalled()) return "install-first";
  if (!hasPush) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  return "ok";
}

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (base64url.length % 4)) % 4);
  const bin = atob((base64url + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function timeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
  } catch {
    return "Africa/Lagos";
  }
}

async function saveOnServer(sub: PushSubscription, minute: number, activeToday: boolean) {
  const json = sub.toJSON();
  return callSupabaseRpc<{ ok: boolean; error?: string }>("save_practice_reminder", {
    p_endpoint: sub.endpoint,
    p_p256dh: json.keys?.p256dh ?? "",
    p_auth: json.keys?.auth ?? "",
    p_remind_minute: minute,
    p_time_zone: timeZone(),
    p_active_on: activeToday ? localDayKey() : null,
  });
}

/** Ask permission (first time), subscribe this phone and save the time. */
export async function turnOnReminder(minute: number): Promise<{ ok: true } | { ok: false; error: string }> {
  const support = getReminderSupport();
  if (support === "install-first") return { ok: false, error: "On iPhone, add SabiMaths to the Home Screen first." };
  if (support === "blocked") return { ok: false, error: "Notifications are blocked for SabiMaths in this phone's settings." };
  if (support !== "ok") return { ok: false, error: "This phone can't show reminders." };
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return { ok: false, error: "Notifications weren't allowed, so no reminder was set." };
    const reg = await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }));
    const res = await saveOnServer(sub, minute, true);
    if (!res.ok) return { ok: false, error: res.error };
    if (!res.data.ok) return { ok: false, error: res.data.error ?? "Couldn't save the reminder." };
    writeSetting({ minute, endpoint: sub.endpoint, touched: localDayKey() });
    return { ok: true };
  } catch {
    return { ok: false, error: "Couldn't set the reminder. Check the connection and try again." };
  }
}

export async function turnOffReminder(): Promise<void> {
  const current = readSetting();
  writeSetting(null);
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    const endpoint = sub?.endpoint ?? current?.endpoint;
    if (endpoint) await callSupabaseRpc("delete_practice_reminder", { p_endpoint: endpoint });
    await sub?.unsubscribe();
  } catch {
    // Offline: the server forgets the phone once the push service says it's gone.
  }
}

/** Once a day on app open: "here today" (no reminder needed) and keep the subscription fresh. */
export async function touchReminderToday(): Promise<void> {
  const current = readSetting();
  if (!current || current.touched === localDayKey()) return;
  try {
    if (!("serviceWorker" in navigator) || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (!sub) {
      writeSetting(null);
      return;
    }
    const res = await saveOnServer(sub, current.minute, true);
    if (res.ok) writeSetting({ minute: current.minute, endpoint: sub.endpoint, touched: localDayKey() });
  } catch {
    // Try again next time the app opens.
  }
}
