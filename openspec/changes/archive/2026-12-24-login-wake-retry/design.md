# Design

## Where the first sign-in failed

`SessionAuthService.createSession` mapped every error that was not 401, 404 or 429 to `unreachable`, and `HttpService` toasted every status 0 and 5xx. A cold start on Render shows up as one of:

- the request held until the app is up (works today, just slow, with no explanation on screen),
- a 502/503/504 from Render's proxy while the app boots,
- status 0: the connection drops, or an error page comes back without CORS headers (FastAPI's own unhandled 500s also lack CORS headers, for example when the first Neon connection fails while the database wakes).

Render's logs could not be read on 24 Dec (log API returned 503), so which of these happens most is inferred from the code and the plan's behaviour.

## Retry

```mermaid
sequenceDiagram
  participant L as Login screen
  participant S as SessionAuthService
  participant H as HttpService
  participant R as Render
  L->>S: createSession(phone, pin)
  loop until answer or 60 s
    S->>H: post /auth/session (timeout = time left, no toast, no loader)
    H->>R: POST
    alt 200 / 401 / 404 / 429
      R-->>S: answer
      S-->>L: ok / wrong-pin / no-account / locked
    else status 0 or 502/503/504
      R-->>S: error
      S->>S: wait 2 s, 4 s, then 8 s (stop if past 60 s)
    else timeout, 500, other 4xx
      S-->>L: unreachable
    end
  end
```

- Budget and delays are exported constants (`WAKE_BUDGET_MS`, `WAKE_RETRY_DELAYS_MS`) so tests can use them.
- Status 0 after the server did receive a request could, in theory, count one wrong-PIN try twice. That needs a connection to drop after the server answered, which is rare, and the lock already allows several tries.

## Note on screen

The component starts three timers when the PIN request starts (3 s, 20 s, 40 s) and clears them when it ends. The note is driven by elapsed time, not by retries, so a request that Render simply holds open still gets the note. It uses `role="status"` so screen readers announce it without interrupting, and the existing `role="alert"` error stays for failures.

## Loader

The sign-in request turns the app-wide loader off. The overlay's slow-start line (change `2026-11-03-slow-start-loader`) used to cover the login wait; the waking note replaces it there, so the farmer never sees two messages. Later first loads still use the overlay and its line.
