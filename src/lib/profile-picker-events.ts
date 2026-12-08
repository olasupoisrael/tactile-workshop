// src/lib/profile-picker-events.ts
// One app-wide "Who is using SabiMaths?" picker, opened from Settings, the
// parent hub and the side rail.
"use client";

export const OPEN_PROFILE_PICKER_EVENT = "cast:open-profile-picker";

export function openProfilePicker(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_PROFILE_PICKER_EVENT));
}
