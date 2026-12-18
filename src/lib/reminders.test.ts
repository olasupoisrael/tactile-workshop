import { describe, expect, it } from "vitest";
import { REMINDER_TIMES, localDayKey, reminderTimeLabel } from "./reminders";

describe("practice reminder", () => {
  it("labels times plainly", () => {
    expect(REMINDER_TIMES.map(reminderTimeLabel)).toEqual(["7 AM", "4 PM", "5 PM", "6 PM", "7 PM"]);
    expect(reminderTimeLabel(12 * 60 + 30)).toBe("12:30 PM");
  });
  it("offers only times outside quiet hours (5 AM to 9 PM)", () => {
    for (const m of REMINDER_TIMES) {
      expect(m).toBeGreaterThanOrEqual(5 * 60);
      expect(m).toBeLessThan(21 * 60);
    }
  });
  it("uses the phone's own date", () => {
    expect(localDayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
});
