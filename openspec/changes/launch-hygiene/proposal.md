# Proposal

## Why

Before farmers use MyFarm, two things must be true that are not today. The app collects phone numbers, names, farm locations and farm records but tells the farmer nothing about what it keeps, who sees it, or how to get help or have their data removed. And the activity form shows a photo-upload control whose photos are never saved: the images are kept only in the open form, the API contract does not carry them, and photo storage is not wired. Both are cheap to fix and should not wait.

## What Changes

- **Privacy and terms page** (new screen, approved in `design/prototype/myfarm-prototype.html`): a last-updated date and six plain-language questions that open and close (What do you keep about me? Who can see it? How long do you keep it? Can I delete my data? Can I trust the weather and prices? How do I look after my PIN?), the first one open, and a bar that stays at the bottom with "Help and data deletion", the support phone number, a **Call** button and a **WhatsApp** button. Text in Marathi, Hindi and English.
- **Reachable without signing in.** The sign-in screen's "Your information is safe with us" line becomes a link to the page, and the page works for a signed-out visitor. Back returns to where it was opened from.
- **Reachable from Profile.** A new "About" group with a "Privacy and terms" row.
- **Support number is configuration, not copy.** The number comes from one environment value, stamped at deploy time like the API address, and is never written into a template or a translation. **Gate:** the production deploy fails if the value is missing, so the page can never go live with a placeholder; the change is not archived or merged until the real number is set.
- **Photo-attach control removed** from the Log activity form, with its unused image code and translation keys. The prototype has no photo upload, and nothing stores the photos. Photos come back when attachment storage is built.
- **Legal-review gate.** The wording is a plain-language draft of what the code stores (name, phone, PIN kept scrambled, village, district, lands, crops, activities, expenses, sales; weather location and assistant questions go to outside services). A qualified person must review it before merge. It is not legal advice.
- **Out of scope:** uptime monitoring, the Render deploy hook, the weather forecast, photo storage, and tooling to delete an account (deletion is by contacting support, as the page says).

## Capabilities

### New Capabilities

- `privacy-and-terms`: the Privacy and terms page, its content, who can open it, and the support contact.

### Modified Capabilities

- `farmer-sign-in`: the "safe" line under the sign-in card links to Privacy and terms.
- `farmer-profile`: Profile gains an About group with a Privacy and terms row.
- `activity-log-and-detail`: the Log activity form offers no photo upload until photos are stored.

## Impact

- Code: a new standalone page and route (outside the auth guard); `login.component.html`; `profile.component.html`; `create-activity.component.{ts,html}` (remove `uploadedImages`, `onImageSelected`, `removeImage` and the `attachments` payload); `projects/home/public/i18n/{en,mr,hi}.json` (new `privacy.*` keys; remove `createActivity.attachImages`, `uploadPhoto`, `thumbnailAlt`); `environment.ts` and `environment.prod.ts`; `.github/workflows/deploy.yml` (stamp and require `SUPPORT_PHONE`).
- Specs and docs: the four specs above; `ROADMAP.md` is untouched (not a roadmap item).
- No backend or API changes. The backend attachment endpoints stay as they are.
- Needs from the user before merge: the real support phone or WhatsApp number (set as the `SUPPORT_PHONE` repository variable) and a review of the wording.
