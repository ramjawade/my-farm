# Design

## Context

See proposal.md for why. Findings from the code:

- The shell (`app-layout.html`) shows the sidebar, header and tabs only when signed in; a signed-out visitor gets a bare `<router-outlet />`. `/login` and the Home route have no auth guard. A signed-in page gets its back arrow from the route's `data.parent`; a signed-out page has no shell, so it must draw its own Back.
- The sign-in screen's "safe" line is plain text in `login.component.html`. Leaving `/login` destroys the sign-in component, so what was typed is lost.
- Photos: `create-activity.component.ts` keeps `uploadedImages` (base64) and puts them in an `attachments` field, but `activity.models.ts` marks it as a local base64 list, the API mapper does not map it, and the backend has a separate R2 upload endpoint that is not configured. So the control looks like it works and saves nothing.
- Environment values reach the app through `environment.ts` and `environment.prod.ts`; `deploy.yml` stamps `__BUILD_STAMP__` and `__API_BASE_URL__` into the prod file with `sed`.
- The approved prototype (`legal()` in `myfarm-prototype.html`) uses native expandable blocks, a bar that stays at the bottom, and Bootstrap-style cards.

## Goals / Non-Goals

**Goals:**
- A farmer can read what the app does with their data, and reach a person, before and after signing in.
- No placeholder phone number can reach production.
- No control accepts a photo that is then lost.

**Non-Goals:**
- Storing photos, deleting accounts from inside the app, monitoring, or the weather forecast.
- A cookie banner (the app sets no tracking cookies; the page does not claim anything about them).

## Decisions

- **One standalone page component at `/privacy`, outside `authGuard`.** It lazy-loads like the other routes. Alternative: a modal on the sign-in screen and Profile; rejected because the page must have an address to share and must work in both states.
- **Back works in both states with one rule.** Signed in: the route carries `data.parent: '/profile'` so the shell's header back arrow works; the page shows no second Back. Signed out: the page draws its own Back. Both go to the previous screen if it was in the app, else to `/profile` or `/login`. Alternative: always `history.back()`; rejected because a direct visit has no history.
- **Use native `<details>` for the questions.** It gives keyboard support and open/closed announcements for free, and matches the approved prototype. The first one has `open`. No height animation in v1; the prototype has none either.
- **Bottom bar uses `position: sticky` inside the page, on a solid background.** Alternative: a fixed bar; rejected because it would collide with the phone tab bar and the quick-actions button. Answers get bottom padding so nothing hides behind it.
- **Support number is `environment.supportPhone`.** Dev has a visible placeholder so the page is not empty. The prod file holds `__SUPPORT_PHONE__`, stamped by `deploy.yml` from the `SUPPORT_PHONE` repository variable. The deploy step fails if the variable is empty or still the placeholder. The `tel:` and `wa.me` links are built from this one value (digits only for `wa.me`). Alternative: hide the bar when unset; rejected because a missing contact is a worse failure than a blocked deploy.
- **Text lives in `privacy.*` translation keys**, written once in Marathi, Hindi and English from the approved prototype wording. The number is not in the text.
- **Remove the photo code, don't just hide it.** Delete the control, `uploadedImages`, `onImageSelected`, `removeImage`, the `attachments` fields it sets, and the three translation keys. A hidden control with live code invites a quiet regression. The `Activity.attachments` model field stays for the API contract, unused.
- **No new design tokens.** Cards, rows and buttons reuse the existing Bootstrap classes and design-system tokens, with no new colour literals (the colour lint guards this).

## Risks / Trade-offs

- [Legal wording is plain-language, not legal advice] → a qualified person reviews it before merge; the page says only what the code does.
- [The answer "who can see it" is only true while the code matches it] → the wording names what is sent out (weather location, assistant questions); when a new outside service is added, this page changes with it. Noted in the PR description.
- [Typed sign-in input is lost when the farmer opens the page] → Back returns to the number step; it is a short flow. Keeping state across the visit is a separate change.
- [Deploy fails until the variable is set] → intended; setting `SUPPORT_PHONE` is the release gate.
- [Removing photo code touches the activity form] → covered by its existing specs plus a new test that the form has no file input and sends no image data.

## Open Questions

- Should the support number also appear on the 404 and error screens? It does not change this change's specs or tasks; decide later.
