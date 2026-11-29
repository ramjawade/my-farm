# Tasks

## 1. Remove the photo control

- [ ] 1.1 Delete the photo field from the Log activity form (`create-activity.component.html`), plus `uploadedImages`, `onImageSelected`, `removeImage` and the `attachments` payload fields in `create-activity.component.ts`; verify with a component test that the form has no file input and that the saved payload has no image data.
- [ ] 1.2 Remove the keys `createActivity.attachImages`, `createActivity.uploadPhoto` and `createActivity.thumbnailAlt` from `en.json`, `mr.json` and `hi.json`; verify `npm run i18n:check` passes and `grep` finds no use of them in `projects/home/src`.

## 2. Support number configuration

- [ ] 2.1 Add `supportPhone` to `environment.ts` (a visible dev placeholder) and `environment.prod.ts` (`__SUPPORT_PHONE__`); verify `npm run build` passes.
- [ ] 2.2 In `.github/workflows/deploy.yml`, stamp `__SUPPORT_PHONE__` from the `SUPPORT_PHONE` repository variable and fail the deploy when it is empty or still the placeholder; verify with a dry run of the stamp step's shell logic on a copy of the prod file (empty value fails, a number passes) and describe the result in the PR.

## 3. Privacy and terms page

- [ ] 3.1 Add the `privacy.*` keys (title, subtitle, five questions and answers, bar label, Call, WhatsApp) in Marathi, Hindi and English, copying the approved prototype wording; verify `npm run i18n:check` passes.
- [ ] 3.2 Build the standalone page component with native expandable questions (first open), the bottom bar with Call (`tel:`) and WhatsApp (`wa.me`) from `environment.supportPhone`, Bootstrap utilities first and no colour literals; verify with a component spec that five questions render, the first is open, more than one can be open, the links carry the configured number, and each control is at least 44 px tall.
- [ ] 3.3 Add the `/privacy` route outside `authGuard` with title `shell.title.privacy` (add the key) and `data.parent: '/profile'`; give the signed-out view its own Back; verify with specs that a signed-out visitor can open the route and that Back goes to `/login` or the previous screen, and a signed-in farmer's Back goes to Profile.
- [ ] 3.4 Link it from sign-in: turn the "safe" line in `login.component.html` into a link; verify with the login spec that it navigates to `/privacy` and is announced as a link.
- [ ] 3.5 Link it from Profile: add the About group and the "Privacy and terms" row to `profile.component.html`, above Sign out; verify with the profile spec that the row navigates to `/privacy`.
- [ ] 3.6 Update the Playwright e2e only if a selector breaks (the golden path uses English labels); verify `npm run e2e` is unaffected or fixed.

## 4. Gates and checks

- [ ] 4.1 Run `npm run lint`, `npm run build` and `npm test`; verify all pass.
- [ ] 4.2 Real support number: the user sets the `SUPPORT_PHONE` repository variable; verify the production build shows it and not the placeholder before the PR is marked ready.
- [ ] 4.3 Legal review: a qualified person reviews the Marathi, Hindi and English wording; record who reviewed it and any changes in the PR description before merge.
- [ ] 4.4 Check the page by hand on a phone in Marathi, signed out and signed in (Back, Call, WhatsApp, the bar over the tab bar); verify and note the result in the PR.
- [ ] 4.5 After CI is green and tasks 4.2 and 4.3 are done, run `/opsx:archive` on this branch; verify the new `privacy-and-terms` spec and the three modified specs are in `openspec/specs/`.
