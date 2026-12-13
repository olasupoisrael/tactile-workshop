import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { scrubBreadcrumb, scrubEvent, scrubText, scrubUrl } from "./error-scrub";

const read = (p: string) => readFileSync(path.resolve(__dirname, "..", "..", p), "utf8");

describe("crash report scrubbing", () => {
  it("removes emails, tokens and codes from text", () => {
    const out = scrubText(
      "Sign-in failed for tolu.ade@gmail.com with code 482913 and token eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.abcDEF123",
    );
    expect(out).not.toContain("tolu.ade@gmail.com");
    expect(out).not.toContain("482913");
    expect(out).not.toContain("eyJhbGci");
    expect(out).toContain("[email]");
  });

  it("drops query strings and hashes from URLs", () => {
    expect(scrubUrl("https://sabimaths.app/#access_token=abc&refresh_token=def")).toBe("https://sabimaths.app/");
    expect(scrubUrl("https://x.supabase.co/rest/v1/progress?user_id=eq.123")).toBe(
      "https://x.supabase.co/rest/v1/progress",
    );
    expect(scrubText("GET https://sabimaths.app/learn?email=a@b.co failed")).toBe(
      "GET https://sabimaths.app/learn failed",
    );
  });

  it("strips the user, cookies, bodies, extra data and every header except user-agent", () => {
    const event = scrubEvent({
      message: "Hello Chidi chidi@school.ng",
      user: { email: "chidi@school.ng", ip_address: "1.2.3.4" },
      server_name: "phone",
      request: {
        url: "https://sabimaths.app/parent?pin=1234",
        query_string: "pin=1234",
        cookies: { sb: "secret" },
        data: { name: "Chidi" },
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 12)", Referer: "https://sabimaths.app/?code=9" },
      },
      exception: {
        values: [
          {
            value: "Cannot read name of chidi@school.ng",
            stacktrace: { frames: [{ filename: "https://sabimaths.app/_next/static/chunks/a.js?v=1", vars: { name: "Chidi" } }] },
          },
        ],
      },
      breadcrumbs: [{ message: "nav", data: { from: "/learn?x=1", to: "/parent#t=2", url: "https://a.co/?e=x@y.zz" } }],
      extra: { formValue: "Chidi" },
    });
    const json = JSON.stringify(event);
    expect(json).not.toContain("chidi@school.ng");
    expect(json).not.toContain("1.2.3.4");
    expect(json).not.toContain("1234");
    expect(json).not.toContain("secret");
    expect(json).not.toContain('"Chidi"');
    expect(event.user).toBeUndefined();
    expect(event.extra).toBeUndefined();
    expect(event.request?.headers).toEqual({ "User-Agent": "Mozilla/5.0 (Linux; Android 12)" });
    expect(event.request?.url).toBe("https://sabimaths.app/parent");
    expect(event.breadcrumbs?.[0]?.data).toEqual({ from: "/learn", to: "/parent", url: "https://a.co/" });
  });

  it("scrubs breadcrumb messages", () => {
    expect(scrubBreadcrumb({ message: "saved for ada@x.com" }).message).toBe("saved for [email]");
  });
});

describe("crash reporting stays off the first page load", () => {
  it("never imports the Sentry SDK statically from the startup file", () => {
    const startup = read("src/lib/error-reporting.ts");
    expect(startup).not.toMatch(/from ["']@sentry\//);
    expect(startup).toMatch(/import\(["']\.\/sentry-client["']\)/);
    const instrumentation = read("src/instrumentation-client.ts");
    expect(instrumentation).not.toMatch(/@sentry\//);
  });

  it("uses named imports so unused SDK parts (replay, tracing) are dropped", () => {
    const client = read("src/lib/sentry-client.ts");
    expect(client).not.toMatch(/^import \* as/m);
    expect(client).not.toMatch(/replayIntegration|browserTracingIntegration|feedbackIntegration/);
    expect(client).toMatch(/tracesSampleRate: 0/);
    expect(client).toMatch(/userInfo: false/);
  });

  it("does nothing without a DSN and allows only the DSN's host in the CSP", () => {
    expect(read("src/lib/error-reporting.ts")).toMatch(/if \(started \|\| !DSN/);
    expect(read("next.config.ts")).toMatch(/new URL\(dsn\)\.origin/);
  });
});
