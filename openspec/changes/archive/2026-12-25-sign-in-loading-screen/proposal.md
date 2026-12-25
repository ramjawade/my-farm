# Proposal

## Why

While a sleeping server wakes, the sign-in wait happens on the PIN screen: a note appears under the PIN boxes, above a disabled number pad. It looks like the app is stuck on the password screen. The app also gives up too soon: it stops after 60 seconds, and on 25 December 2026 a sign-in ended in "Cannot reach the server" after a Render cold start. This change resolves GitHub issue #424 (follow-up to #413).

## What Changes

- **Separate loading screen:** if the PIN step's request has no answer after 3 seconds, the sign-in card swaps the PIN pad for a loading screen with a progress indicator and the staged waking-up messages (English, Hindi, Marathi). No waking note shows on the PIN screen any more.
- **A way back:** the loading screen has a "Change number" button that cancels the pending sign-in.
- **No give-up:** the app waits for the API to answer, however long that takes, and keeps retrying while the server is waking. The 60-second limit goes. After a minute the message asks the farmer to check their internet or change the number.
- **Retry button:** when the server answers with an unexpected error, the app returns to the PIN screen with the message and a "Try again" button that sends the same number and PIN again.
- A fast answer behaves as today: the farmer never sees the loading screen.

```mermaid
flowchart TD
  A[Enter PIN, tap Next] --> B{Answer within 3 s?}
  B -- Yes --> R{Answer}
  B -- No --> L[Loading screen: progress + waking message]
  L -- Change number --> N[Number step, sign-in cancelled]
  L -- Still no answer --> L
  L --> R
  R -- OK --> W[Welcome, then the map]
  R -- Wrong PIN / locked --> P[PIN screen with message]
  R -- New number --> M[Name step]
  R -- Other error --> F[PIN screen: message + Try again]
  F -- Try again --> A
```

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
- `farmer-sign-in`: the wait for a sleeping server moves to its own loading screen, has no time limit and offers a retry after an error.

## Impact

- **Frontend only:** `LoginComponent` (template, styles, a waiting state), the retry loop in `SessionAuthService`, `en`/`hi`/`mr` strings, specs.
- **Backend / API / hosting:** none.
- **Related work:** issue #425 (animating the village scene) also touches the sign-in screen. This change does not touch the scene; whichever merges second rebases.
- **Roadmap:** no roadmap item; this is issue #424.

## Non-goals

- Making the cold start faster (keep-alive pings, a paid plan, warm-up requests).
- A percentage or countdown: the app cannot know how long the server will take.
- Retrying registration, or changing the app-wide loader and its slow-start line.
- Changing the Warli village scene (#425).
