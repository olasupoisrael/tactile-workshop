// src/config/domain-move.test.ts
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_PRODUCTION_SITE_URL, LEGACY_SITE_HOST } from "@/config/site";
import {
  NEW_SITE_ORIGIN,
  OLD_SITE_HOST,
  oldDomainRedirects,
  oldDomainRewrites,
} from "@/config/domain-move";

const read = (file: string) => readFileSync(path.join(process.cwd(), "public", file), "utf8");

describe("move from sabimaths.vercel.app to sabimaths.app", () => {
  it("uses the same addresses everywhere", () => {
    expect(NEW_SITE_ORIGIN).toBe(DEFAULT_PRODUCTION_SITE_URL);
    expect(OLD_SITE_HOST).toBe(LEGACY_SITE_HOST);
    expect(read("move-out.html")).toContain(`"${NEW_SITE_ORIGIN}"`);
    expect(read("move-out.html")).toContain(`"${OLD_SITE_HOST}"`);
    expect(read("move-in.html")).toContain(`"https://${OLD_SITE_HOST}"`);
  });

  it("only touches the old host, so previews and the new domain are untouched", () => {
    for (const rule of [...oldDomainRedirects(), ...oldDomainRewrites()]) {
      expect(rule.has).toEqual(expect.arrayContaining([{ type: "host", value: OLD_SITE_HOST }]));
    }
  });

  it("sends non-page requests permanently to the same path, but keeps /sw.js and the move page", () => {
    const rule = oldDomainRedirects().find((r) => r.missing)!;
    expect(rule.permanent).toBe(true);
    expect(rule.destination).toBe(`${NEW_SITE_ORIGIN}/:path`);
    const pattern = new RegExp(`^/${rule.source.match(/\((.*)\)$/)![1]}$`);
    expect(pattern.test("/sitemap.xml")).toBe(true);
    expect(pattern.test("/")).toBe(true);
    expect(pattern.test("/_next/static/chunks/a.js")).toBe(true);
    expect(pattern.test("/sw.js")).toBe(false);
    expect(pattern.test("/move-out.html")).toBe(false);
  });

  it("retires the old offline worker and sends page visits to the move page", () => {
    expect(oldDomainRewrites()).toEqual([
      expect.objectContaining({ source: "/sw.js", destination: "/sw-retire.js" }),
      expect.objectContaining({ destination: "/move-out.html" }),
    ]);
    expect(read("sw-retire.js")).toContain("registration.unregister()");
  });

  it("only accepts moved data that came from the old address", () => {
    const moveIn = read("move-in.html");
    expect(moveIn).toContain("document.referrer");
    expect(moveIn).toContain("history.replaceState");
  });
});
