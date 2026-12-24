# Proposal

## Why

The backend runs on Render's free plan, which puts the server to sleep when nobody uses it. The first farmer to sign in after a quiet spell reaches a server that is still starting. Today the sign-in screen treats the first network error or gateway error as final: it shows "Cannot reach the server" (plus a toast) and the farmer has to try again by hand. For a pilot with 20 to 30 farmers this is the first thing many of them will see. Yash decided on 24 Dec 2026: keep the free plan, no uptime ping, and make sign-in wait for the server for about a minute with "waking up" messages.

## What Changes

- **Sign-in keeps trying while the server starts.** When the PIN step's request gets no answer (status 0, which is also how a host error page without CORS headers shows in the browser) or a gateway error (502, 503, 504), the app tries again after 2 s, 4 s, then every 8 s, for up to 60 s in all. Each try is cut off at the time left, so the whole wait never runs past a minute.
- **Real answers are never retried.** A wrong PIN (401), a new number (404), a lock (429), any other 4xx and a plain 500 end the attempt at once, as today.
- **The farmer is told what is happening.** While the PIN step waits, a note under the PIN appears after 3 s ("Waking up the server. The first sign-in can take up to a minute."), changes at 20 s ("Still waking up. Please keep this screen open.") and at 40 s ("Almost there…"), in Marathi, Hindi and English. It goes away when the answer comes. After a minute with no answer the existing "Cannot reach the server" message shows.
- **No double message.** The sign-in request no longer shows the app-wide "server unreachable" toast or the top loader; the screen has its own spinner, note and error.
- Prototype: Sign in screen in `design/prototype/myfarm-prototype.html` (demo: a number ending in 9 shows the waking notes, with the stages shortened).

```mermaid
flowchart TD
  A[Farmer taps Next on PIN] --> B[POST /auth/session]
  B -->|answer 200/401/404/429| C[Sign in, wrong PIN, new farmer or locked]
  B -->|no answer or 502/503/504| D{Time left in 60 s?}
  D -->|yes| E[Wait 2, 4, then 8 s] --> B
  D -->|no| F[Cannot reach the server]
  A -.->|after 3 s, 20 s, 40 s| G[Waking-up note changes]
```

## Non-goals

- No uptime ping, keep-alive job or paid Render plan.
- Registration (`/auth/register`) is not retried: it runs after the PIN step has already woken the server, and retrying a create could double-submit.
- Other screens' requests are unchanged.

## Capabilities

### Modified Capabilities

- `farmer-sign-in`: the PIN step waits up to a minute for a starting server and says so.

## Impact

- Code: `core/http/http.service.ts` (per-request `errorToast` and `timeoutMs` options on POST), `core/auth/session-auth.service.ts` (bounded retry), `features/auth/login.component.{ts,html}` (staged note), `public/i18n/{en,hi,mr}.json` (`login.waking1..3`), specs for all three.
- No backend or API changes.
