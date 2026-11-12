# Design

## Context

- **Web app today:** Angular 20 SPA, built by `npm run build:prod` with `--base-href /my-farm/` and deployed to the `gh-pages` branch (`.github/workflows/deploy.yml`). The production environment file carries placeholders (`__API_BASE_URL__`, `__BUILD_STAMP__`) that CI stamps. A service worker (`ngsw-worker.js`, registered 30 s after the app is stable) is enabled in production only.
- **API today:** FastAPI on Render's free plan. CORS allows only the origins in `CORS_ORIGINS` (`https://ramjawade.github.io` in `render.yaml`); credentials are off and the allowed headers are `Authorization` and `Content-Type`. Sign-in returns a bearer token kept in `localStorage`.
- **Location:** the map and "Map my farm" call `navigator.geolocation.getCurrentPosition` with a 10 s timeout.
- **Brand assets:** `scripts/build-brand-assets.mjs` already rasterises every icon from the approved master emblem using Playwright's Chromium.
- **Tooling found:** `@capacitor/core`, `@capacitor/cli` and `@capacitor/android` are at 8.6.0 and need Node 22 or newer; CI already runs Node 24. This container has Java and Gradle but cannot reach Google's Android SDK downloads, so the APK can only be built in CI, not here.

## Goals / Non-Goals

**Goals:** an installable, signed APK of the unchanged app; a repeatable release by tag; early warning on pull requests; the website untouched.

**Non-Goals:** see the proposal.

## Decisions

1. **Capacitor, bundled assets.** The built web files are copied into the APK and served by Capacitor's local web server at `https://localhost`. No custom domain and no `assetlinks.json` are needed (the website's GitHub Pages subpath rules out a Trusted Web Activity). Alternative: wrap the live site. Rejected: it needs the website to be up, cannot be used without a connection even for the shell, and brings back the subpath problem.
2. **A separate Angular `android` configuration**, not a flag in code. It extends `production` and changes three things: base href `/`, `serviceWorker: false`, and a file replacement `environment.prod.ts` → `environment.android.ts`. Alternative: detect `Capacitor.isNativePlatform()` at run time. Rejected: the service worker and base path are build-time choices, and a build-time split keeps `@capacitor/core` out of the web bundle.
3. **No service worker in the app.** The APK already carries the files, and a service worker's cache in the WebView would outlive an APK update and could serve the old bundle. Dropping it removes that failure.
4. **API address from the existing `API_BASE_URL` GitHub variable.** `environment.android.ts` holds the same two placeholders and the Android workflow stamps them the same way as `deploy.yml`, so the app and the website always point at one API.
5. **CORS: add `https://localhost` to `CORS_ORIGINS`.** Capacitor Android's default origin is `https://localhost` (`server.androidScheme: 'https'`, kept explicit). Requests carry a bearer header, not cookies, and `allow_credentials` stays false, so allowing this origin adds no new way to read someone's data: every call still needs a valid token. `render.yaml` is updated to document the value; the live Render setting must be changed by the maintainer, because the service has `autoDeploy: false` and the blueprint is not applied automatically.
6. **Package id `io.github.ramjawade.myfarm`.** Reverse-DNS of a domain the owner controls (`ramjawade.github.io`). It cannot change after a Play Store release, so it is chosen now.
7. **Signing.** A release keystore is created once by the maintainer (`keytool`) and kept as four repository secrets: the keystore (base64), its password, the key alias and the key password. The workflow decodes it to a temporary file, passes it to Gradle through environment variables and deletes it. The keystore is never committed. If it is lost, installed apps cannot be updated, so the README tells the maintainer to back it up. Play App Signing (later slice) can remove this risk.
8. **Version numbers.** `versionName` comes from the tag (`android-v0.1.0` → `0.1.0`); `versionCode` is `GITHUB_RUN_NUMBER`, which only grows.
9. **Permissions.** The manifest declares `INTERNET`, `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION`. Capacitor's WebView client shows the Android prompt when the page asks for location, so the existing code works unchanged. Nothing is requested at start-up. No camera, storage or contacts.
10. **Icons from the existing brand script.** `build-brand-assets.mjs` gains an Android output: adaptive-icon foreground layers (emblem inside the 66 % safe zone) and the legacy square and round icons at each density, plus a splash drawable, written into `android/app/src/main/res/`. Alternative: add `@capacitor/assets`. Rejected: a new dependency that wants a 1024 px source we do not have, when the script already has the master. The `--check` mode also verifies these files exist.
11. **`android/` is committed**, with Gradle build output ignored. A committed project makes manifest, icon and signing edits reviewable. `npx cap sync android` copies the web build and plugins in; its output (`android/app/src/main/assets/public`) is ignored.
12. **Back button.** Capacitor's default is kept: back moves through WebView history and exits at the first page. Angular's router pushes history entries, so it follows the app's own pages.

```mermaid
sequenceDiagram
  participant F as Farmer (APK)
  participant W as WebView https://localhost
  participant A as API on Render
  F->>W: Enter number and PIN
  W->>A: OPTIONS /auth/session (Origin https://localhost)
  A-->>W: Allow (origin in CORS_ORIGINS)
  W->>A: POST /auth/session
  A-->>W: Token, farmer
  W-->>F: Home
  Note over W,A: If the origin is not allowed, the browser blocks the call and the app shows the "cannot reach the server" message. The fix is the Render setting.
```

```mermaid
flowchart TD
  P[Pull request touching app or android/] --> D[web build android config]
  D --> C[check-android-build: base href /, no ngsw]
  C --> S[cap sync android]
  S --> G[gradlew assembleDebug]
  T[Tag android-v*] --> D2[web build android config + stamp env]
  D2 --> S2[cap sync android]
  S2 --> K[decode keystore secret]
  K --> R[gradlew assembleRelease, signed]
  R --> U[gh release create + attach APK]
```

## Risks / Trade-offs

- **Cannot be built or run here.** The Android SDK is not reachable from this container, so the APK is first built by the pull request's CI run. The tasks keep the Android-specific parts small and put the web-side checks (base path, no service worker) in a script that runs anywhere.
- **Wrong origin on the server.** If `CORS_ORIGINS` is not updated on Render, the APK installs but cannot sign in. The README and the PR description call this out as the first thing to check, and the release job does not touch it.
- **Lost signing key.** Mitigated by a README warning now and Play App Signing later.
- **Sideloading warnings.** Android asks the farmer to allow installs from the browser or WhatsApp, and Play Protect may warn about an app from outside the store. The README explains the steps in plain words; the Play Store slice removes the warning.
- **Free-hosting cold starts** make the first sign-in slow. The existing slow-start loader already covers it.
- **Bundle size.** The APK adds a few MB for the WebView shell and the web bundle; no budget change is needed.
