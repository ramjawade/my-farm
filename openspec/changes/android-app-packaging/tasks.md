# Tasks

## 1. Web build for the app

- [ ] 1.1 Add `@capacitor/core`, `@capacitor/cli` and `@capacitor/android` (current 8.x) to `package.json`; install without touching the lock file's unrelated entries
- [ ] 1.2 Add `projects/home/src/environments/environment.android.ts` with the same shape and placeholders as `environment.prod.ts`
- [ ] 1.3 Add an `android` configuration to `angular.json` (production settings, base href `/`, `serviceWorker: false`, the file replacement) and a `build:android` script
- [ ] 1.4 Add `scripts/check-android-build.mjs` (base href is `/`, no `ngsw.json` or `ngsw-worker.js`, API address is stamped) and a `check:android` script; add a self-test like the other check scripts

## 2. Android project

- [ ] 2.1 Add `capacitor.config.ts` (appId `io.github.ramjawade.myfarm`, appName `My Farm`, `webDir` `dist/home/browser`, `androidScheme` `https`) and add the Android platform (`npx cap add android`)
- [ ] 2.2 Set `minSdkVersion` 24, declare only `INTERNET`, `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION`, and read `versionName`, `versionCode` and the signing config from environment variables in `android/app/build.gradle`
- [ ] 2.3 Extend `scripts/build-brand-assets.mjs` to write the adaptive launcher icon layers, legacy icons and a splash drawable into `android/app/src/main/res/`, and extend `--check` to verify them
- [ ] 2.4 Add `android:sync` and `android:debug` scripts; update `.gitignore` for Gradle output, the synced web assets and any local keystore

## 3. API origin

- [ ] 3.1 Add `https://localhost` to the documented `CORS_ORIGINS` value in `render.yaml` and the comment in `config.py`
- [ ] 3.2 Add a backend test that the CORS middleware allows `https://localhost` and still rejects an unlisted origin

## 4. CI

- [ ] 4.1 Add `.github/workflows/android.yml`: a pull-request job (path-filtered) that builds the `android` web configuration, runs `check:android`, syncs and runs `assembleDebug`
- [ ] 4.2 Add the tag job (`android-v*`): stamp the environment, build, decode the keystore secret, fail clearly if any signing secret is missing, run `assembleRelease`, and create a GitHub Release with `My-Farm-<version>.apk`
- [ ] 4.3 Add the new check to the existing path-detection so the Android job does not run for backend-only changes

## 5. Docs and wrap up

- [ ] 5.1 Add an "Android app" section to `README.md`: install steps for farmers (allow installs, Play Protect), how to create the keystore and the four secrets, how to cut a release, and the Render `CORS_ORIGINS` step
- [ ] 5.2 Run `npm run lint`, `npm run build`, `npm run build:android`, `npm run check:android`, `npm run brand:check` and the backend checks (ruff, mypy, pytest)
- [ ] 5.3 Open the PR naming `android-app-packaging`; confirm the Android debug build passes in its CI run
- [ ] 5.4 After the maintainer sets the secrets and the Render value, push the first tag and install the APK on a phone to check sign-in and location
- [ ] 5.5 After the PR merges, archive this change
