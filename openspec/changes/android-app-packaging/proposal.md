# Proposal: Android app packaging

## Why

Farmers use the app on phones, and many install apps by sharing an APK on WhatsApp rather than through a store. Today they must open a website. A real Android app puts a My Farm icon on the home screen and opens full screen, with no browser in between. It also leaves room for native features later (push reminders, better GPS) that a website cannot offer.

## What Changes

- Wrap the existing Angular app in a Capacitor Android shell. The web build is bundled inside the APK; no second UI is written.
- Add a separate `android` build of the web app: base path `/`, no service worker, and the production API address.
- Let the API accept requests from the app's origin (`https://localhost`) alongside the GitHub Pages site.
- Add a CI workflow that builds and signs a release APK on a version tag and attaches it to a GitHub Release, plus a debug-APK check on pull requests that touch the app.
- Give the app its name, adaptive launcher icon and splash screen from the brand assets.
- Ask only for the permissions the app uses: internet and location.
- Add a short README section explaining how a farmer installs the APK and how a maintainer cuts a release.
- The website and its GitHub Pages deploy stay exactly as they are.

```mermaid
flowchart TD
  T[Maintainer pushes tag android-v0.1.0] --> CI[CI builds web + signs APK]
  CI --> R[GitHub Release with My-Farm.apk]
  R --> S[Farmer opens the link and downloads the APK]
  S --> I[Android asks to allow install from this source]
  I --> O[My Farm opens full screen with splash]
  O --> L[Sign in with number and PIN, same as the website]
  L --> G{Uses my location?}
  G -- yes --> P[Android location prompt]
  P -- allowed --> M[Map centres on the farmer]
  P -- denied --> N[Same message as the website]
  G -- no --> H[Home]
```

Prototype: none. This change is outside the prototype; screens are the existing ones, unchanged.

## Capabilities

### New Capabilities
- `android-app`: the Android app as a product: how it is built and released, how it is identified on the phone, how it reaches the API, and which permissions it uses.

### Modified Capabilities
<!-- None. Screens and their behaviour are unchanged. -->

## Non-goals

- Play Store listing, privacy policy page and Data Safety form (a later slice).
- Push notifications and any Firebase set-up.
- Offline use. Sign-in and data stay online-only, as the app's specs already say.
- Native plugins (Geolocation, Share, Filesystem). The WebView's browser location is used for now.
- A custom back-button handler; Capacitor's default (go back in history, exit at the first page) is kept.
- iOS.
- Live updates that skip a new APK.
- Changing the website, its manifest or its GitHub Pages deploy.

## Impact

- New: `capacitor.config.ts`, `android/` project, `.github/workflows/android.yml`, `projects/home/src/environments/environment.android.ts`, `scripts/check-android-build.mjs`.
- Changed: `angular.json` (new `android` configuration), `package.json` (Capacitor packages and `build:android`, `android:sync` scripts), `render.yaml` and the live Render setting `CORS_ORIGINS` (adds `https://localhost`), `scripts/build-brand-assets.mjs` (launcher icon sizes), `README.md`, `.gitignore`.
- **Manual steps for the maintainer** (cannot be done from the repo): create a signing keystore once and store four GitHub secrets; add `https://localhost` to `CORS_ORIGINS` on Render.
- Dependencies: `@capacitor/core`, `@capacitor/android`, `@capacitor/cli`, and `@capacitor/assets` is **not** added (icons come from the existing brand script).
