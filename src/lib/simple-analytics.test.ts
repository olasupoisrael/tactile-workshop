import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi, afterEach } from "vitest";
import { simpleAnalyticsName, trackLearningEvent } from "./analytics";

vi.mock("@vercel/analytics", () => ({ track: vi.fn() }));

const root = path.resolve(__dirname, "../..");

describe("Simple Analytics", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses event names Simple Analytics accepts", () => {
    expect(simpleAnalyticsName("chapter_picked")).toBe("chapter_picked");
    expect(simpleAnalyticsName("Class-Picked!")).toBe("class_picked_");
  });

  it("sends events with curriculum data only, and survives a missing script", () => {
    const sa_event = vi.fn();
    vi.stubGlobal("window", { sa_event });
    trackLearningEvent("chapter_picked", {
      class_level: "ss2",
      track: "core",
      term: "1",
      chapter: "Logarithms",
      role: "learner",
    });
    expect(sa_event).toHaveBeenCalledWith("chapter_picked", {
      class_level: "ss2",
      track: "core",
      term: "1",
      chapter: "Logarithms",
      role: "learner",
    });
    vi.stubGlobal("window", {});
    expect(() =>
      trackLearningEvent("class_picked", { class_level: "jss1", track: "core", role: "parent" }),
    ).not.toThrow();
  });

  it("is allowed by the CSP and loads only on the live site", () => {
    const config = readFileSync(path.join(root, "next.config.ts"), "utf8");
    expect(config).toContain("https://scripts.simpleanalyticscdn.com");
    expect(config.match(/https:\/\/queue\.simpleanalyticscdn\.com/g)?.length).toBe(2);
    const layout = readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");
    expect(layout).toContain('process.env.VERCEL_ENV === "production" ? <SimpleAnalytics />');
  });

  it("leaves the service worker and domain-move pages alone", () => {
    const sw = readFileSync(path.join(root, "public/sw.js"), "utf8");
    expect(sw).toContain("if (url.origin !== self.location.origin) return;");
    for (const f of ["public/move-out.html", "public/move-in.html"]) {
      expect(readFileSync(path.join(root, f), "utf8")).not.toContain("simpleanalytics");
    }
  });
});
