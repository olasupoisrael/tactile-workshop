// src/app/.well-known/assetlinks.json/route.ts
// Digital Asset Links for the Google Play (Trusted Web Activity) build. Set
// ANDROID_PACKAGE_NAME and ANDROID_SHA256_FINGERPRINTS (comma-separated, from
// Play Console > App integrity > App signing) in Vercel, then redeploy. Until
// they are set this returns [] and the app still works as a normal PWA.

export function GET() {
  const packageName = (process.env.ANDROID_PACKAGE_NAME ?? "ng.sabimaths.app").trim();
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINTS ?? "")
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f));

  const body =
    fingerprints.length === 0
      ? []
      : [
          {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: {
              namespace: "android_app",
              package_name: packageName,
              sha256_cert_fingerprints: fingerprints,
            },
          },
        ];
  return Response.json(body, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
