# SabiMaths on Google Play (Trusted Web Activity)

The Play Store app is a thin Android wrapper around the live site, so every
web update reaches Play users instantly with no app update. It is built with
Google's [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) CLI from
`twa-manifest.json` in this folder.

## One-time setup (about 1 hour)

1. Create a Google Play developer account (one-off US$25 fee) at
   https://play.google.com/console.
2. Install Node 18+, then `npm i -g @bubblewrap/cli`. Bubblewrap downloads the
   Android SDK and JDK it needs on first run.
3. In this folder run `bubblewrap init --manifest https://sabimaths.vercel.app/manifest.webmanifest`
   and accept the values from `twa-manifest.json` (package `ng.sabimaths.app`).
   It creates `android.keystore`. **Back it up and never commit it.**
4. `bubblewrap build` produces `app-release-bundle.aab`.
5. In Play Console create the app, upload the `.aab` to an internal test track,
   and turn on Play App Signing.
6. Copy the **SHA-256 certificate fingerprint** from Play Console >
   Test and release > App integrity > App signing.
7. In Vercel > Project > Settings > Environment Variables add:
   - `ANDROID_PACKAGE_NAME` = `ng.sabimaths.app`
   - `ANDROID_SHA256_FINGERPRINTS` = the fingerprint (add the upload key's too,
     comma-separated, if you test a locally signed build)
   Redeploy. Check https://sabimaths.vercel.app/.well-known/assetlinks.json
   shows the fingerprint. Without it the app opens with a browser URL bar.
8. Fill in the store listing (Education category, content rating, Families
   policy if you target under-13s), then promote to production.

## Updating

Web changes need no new build. Only rebuild (`bubblewrap update && bubblewrap build`,
bumping `appVersionCode`) when the icon, name, colours or shortcuts change.
