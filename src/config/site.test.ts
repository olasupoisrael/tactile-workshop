// src/config/site.test.ts
import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { buildSiteJsonLd, DEFAULT_PRODUCTION_SITE_URL } from "@/config/site";

describe("SEO robots, sitemap & JSON-LD structured data", () => {
  it("generates robots.txt disallowing internal /dev and /offline routes", () => {
    const r = robots();
    expect(r.sitemap).toMatch(/\/sitemap\.xml$/);
    const rules = Array.isArray(r.rules) ? r.rules : [r.rules];
    expect(rules[0]?.allow).toBe("/");
    expect(rules[0]?.disallow).toContain("/dev/");
    expect(rules[0]?.disallow).toContain("/offline");
  });

  it("includes Home, /guide, all 8 worlds, and core tools in sitemap.xml", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.length).toBeGreaterThanOrEqual(15);
    for (const path of [
      "/guide",
      "/diagnostic",
      "/motor-park",
      "/market",
      "/football",
      "/workshop",
      "/solar-lab",
      "/tailor",
      "/clinic",
      "/exam-hall",
      "/classroom",
      "/drill",
      "/pupil",
      "/report",
    ]) {
      expect(urls.some((u) => u.endsWith(path))).toBe(true);
    }
  });

  it("emits valid EducationalApplication + Organization + FAQPage JSON-LD", () => {
    const ld = buildSiteJsonLd(DEFAULT_PRODUCTION_SITE_URL);
    expect(ld["@context"]).toBe("https://schema.org");
    const types = ld["@graph"].map((n) => n["@type"]);
    expect(types).toEqual(["WebApplication", "Organization", "FAQPage"]);
  });
});
