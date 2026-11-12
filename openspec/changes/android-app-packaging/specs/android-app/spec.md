# Spec Delta

## Purpose

My Farm is available as an Android app: the same screens and behaviour as the website, installed from an APK and opened full screen.

```mermaid
flowchart LR
  A[Open the app] --> B{Signed in?}
  B -- yes --> H[Home]
  B -- no --> L[Sign in screen]
  L -- phone online --> H
  L -- phone offline --> E[Retry message]
```

## ADDED Requirements

### Requirement: The app installs as My Farm on Android
The Android app SHALL install under the name "My Farm" with the package id `io.github.ramjawade.myfarm`, show the brand launcher icon (an adaptive icon that fits round, squircle and square masks) and open full screen behind a brand splash screen. It SHALL support Android 7.0 (API 24) and newer.

#### Scenario: Install and open
- **WHEN** a farmer installs the APK on an Android 10 phone and opens it
- **THEN** a splash with the brand mark shows briefly and the sign-in screen opens full screen, without any browser address bar

#### Scenario: Round launcher icon
- **WHEN** the phone's launcher uses round icons
- **THEN** the My Farm icon is not cropped and its emblem stays fully visible

#### Scenario: Old phone
- **WHEN** a farmer installs the APK on Android 6
- **THEN** the system refuses the install as not supported

### Requirement: The app is the same web app, bundled
The app SHALL run the web app's production code that is packaged inside the APK, so every screen, translation, theme and behaviour matches the website of the same version. It SHALL NOT use a service worker, and it SHALL be served from the root path.

#### Scenario: Same screens
- **WHEN** a farmer signs in on the app and on the website with the same account
- **THEN** both show the same lands, crops, activities and language

#### Scenario: Update by new APK
- **WHEN** a farmer installs a newer APK over an older one
- **THEN** the app opens at the newer version at once, without a stale cached copy of the old one

#### Scenario: Deep link inside the app
- **WHEN** the app reloads while on a page such as Crops
- **THEN** the same page opens again and not a blank screen

### Requirement: The app reaches the production API
The app SHALL call the same production API as the website, and the API SHALL accept requests from the app's origin. Sign-in, registration and data calls SHALL work from the app. A failure to reach the server SHALL show the same retry messages as the website, and SHALL NOT create or sign in an account.

#### Scenario: Sign in from the app
- **WHEN** a farmer on a phone with internet enters a registered number and the correct PIN in the app
- **THEN** they are signed in and Home opens

#### Scenario: Not allowed origin
- **WHEN** a request comes from an origin that is neither the website nor the app
- **THEN** the API does not allow it, as before

#### Scenario: No internet
- **WHEN** the phone has no connection and the farmer submits their PIN
- **THEN** the app shows the "cannot reach the server" message and stays on the PIN step

### Requirement: The app asks only for the permissions it uses
The app SHALL declare only internet access and location (approximate and precise). Location SHALL be requested only when the farmer taps an action that uses it, and the app SHALL work without it.

#### Scenario: First open
- **WHEN** a farmer opens the app for the first time
- **THEN** Android shows no permission prompt

#### Scenario: Use my location
- **WHEN** a farmer taps "Map my farm" and allows location
- **THEN** the map centres on their position

#### Scenario: Location denied
- **WHEN** a farmer denies the location prompt
- **THEN** the same message as on the website appears and the manual way of choosing a place still works

### Requirement: Releases are signed and published from CI
Pushing a version tag of the form `android-v<major>.<minor>.<patch>` SHALL build the web app in its `android` configuration, build a release APK, sign it with the project's release key, and attach it to a GitHub Release for that tag. The APK's version name SHALL be the tag's version and its version code SHALL increase with every build. A build without the signing secrets SHALL fail, and SHALL NOT publish an unsigned APK.

#### Scenario: Tagged release
- **WHEN** a maintainer pushes the tag `android-v0.1.0`
- **THEN** a GitHub Release `android-v0.1.0` appears with a signed `My-Farm-0.1.0.apk` attached

#### Scenario: Missing key
- **WHEN** the tag is pushed but the keystore secret is not set
- **THEN** the workflow fails with a message naming the missing secret and no release is created

#### Scenario: Newer build installs over older
- **WHEN** a farmer installs `android-v0.1.1` over `android-v0.1.0`
- **THEN** Android accepts it as an update and keeps the farmer signed in

### Requirement: Pull requests catch Android build breaks
A pull request that changes the app, the Android project or the build setup SHALL build a debug APK in CI, and the check SHALL fail if the `android` web build, the Capacitor sync or the Gradle build fails. The `android` web build SHALL be checked to use the root path and to contain no service worker.

#### Scenario: Broken Gradle build
- **WHEN** a pull request breaks the Android project
- **THEN** the Android check fails on that pull request

#### Scenario: Unrelated change
- **WHEN** a pull request changes only the backend
- **THEN** the Android check does not run

#### Scenario: Wrong base path
- **WHEN** the `android` web build is produced with the website's `/my-farm/` base path
- **THEN** the build check fails and names the base path
