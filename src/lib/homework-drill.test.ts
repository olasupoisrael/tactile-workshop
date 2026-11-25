// src/lib/homework-drill.test.ts
import { beforeEach, describe, expect, it } from "vitest";
import {
  buildHomeworkLockId,
  buildHomeworkQuery,
  buildHomeworkReceipt,
  loadLockedHomeworkAttempt,
  parseHomeworkQuery,
  saveLockedHomeworkAttempt,
  type HomeworkConfig,
} from "./homework-drill";

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

const SAMPLE_CFG: HomeworkConfig = {
  worldId: "football",
  band: "sss",
  count: 10,
  seed: 4821,
  timerMinutes: 15,
  title: "SS2 Quadratics Test",
  secondaryFocus: "all",
  classCode: "CLS-AB12CD",
};

describe("homework-drill strict classroom flow", () => {
  beforeEach(() => {
    const storage = new MemoryStorage();
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: storage },
      configurable: true,
      writable: true,
    });
  });

  it("round-trips teacher assignment URLs and generates receipts without leaking answers", () => {
    const query = buildHomeworkQuery(SAMPLE_CFG);
    const parsed = parseHomeworkQuery(query);
    expect(parsed).toEqual(SAMPLE_CFG);

    const receipt = buildHomeworkReceipt({
      cfg: SAMPLE_CFG,
      pupilName: "Chidi",
      correctCount: 8,
      totalCount: 10,
      timeUsedSeconds: 412,
      missedTopicLabels: ["Quadratic Equations"],
    });
    expect(receipt.receiptCode).toMatch(/^SM-HW-/);
    expect(receipt.shareText).toContain("Score: 8/10 (80%)");
    expect(receipt.shareText).toContain("Needs review: Quadratic Equations");
    expect(receipt.shareText).not.toContain("Answer:");
  });

  it("locks a student's first submitted attempt per set and learner name", () => {
    expect(loadLockedHomeworkAttempt(SAMPLE_CFG, "Chidi")).toBeNull();
    expect(buildHomeworkLockId(SAMPLE_CFG, "Chidi")).toBe("chidi:football:sss:mix:4821:10");

    saveLockedHomeworkAttempt(SAMPLE_CFG, "Chidi", {
      receiptCode: "SM-HW-123456",
      shareText: "SabiMaths Homework Receipt (SM-HW-123456)",
      correctCount: 7,
      totalCount: 10,
      elapsedSeconds: 300,
      submittedAt: "2026-11-26T00:00:00.000Z",
    });

    const locked = loadLockedHomeworkAttempt(SAMPLE_CFG, "Chidi");
    expect(locked?.correctCount).toBe(7);
    expect(locked?.receiptCode).toBe("SM-HW-123456");

    // Sibling on the same phone still gets their own clean 1-attempt slot
    expect(loadLockedHomeworkAttempt(SAMPLE_CFG, "Amina")).toBeNull();
  });
});
