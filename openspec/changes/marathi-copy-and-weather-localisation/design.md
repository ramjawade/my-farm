# Design

## Context

Findings come from reading `en.json`, `mr.json`, `hi.json` and the weather and home code (see proposal.md - Why).

- All 1,145 keys exist in all three languages, so this is wording and wiring, not missing translations.
- The Weather page already formats day names and dates through `LocaleService` (`weather.component.ts` maps `locale.date(day.date, 'EEE')`). The `en-US` day labels in `weather.service.ts` look like dead fields; the task checks that before removing them.
- The raw provider `condition` (OpenWeather's `main`: Clouds, Rain, Clear, ...) is shown as-is in `home.component.ts` (date line) and `weather.component.html` (forecast day). The service's fallback data hard-codes English labels. The icon already comes from the condition *code*.
- `localization` says the prototype glossary wins. The prototype uses "संपादित करा", "मंडी", "PIN" (30 times) and "पिन" (8), and has no entry for the other words changed here.

## Goals / Non-Goals

**Goals:**
- No English weather words or developer notes on a Marathi, Hindi or English screen.
- One Marathi word per idea; wording the farmer says out loud.

**Non-Goals:**
- A real multi-day forecast endpoint, photo upload, or any weather redesign (roadmap 4.5).
- A Marathi brand name (the prototype uses "MyFarm"; the header, sidebar, login and tab title stay "My Farm").
- A native-speaker review of every string; this is a targeted pass, and a native reviewer should confirm the final list.

## Decisions

- **Condition to key by code, not by display word.** Add `weather.condition.*` keys (clear, clouds, partlyCloudy, rain, drizzle, thunderstorm, snow, mist, other) and one small helper that maps an OpenWeather `main` value or icon code to a key. Callers show the translated label; unknown values use `other`. Alternative: ask OpenWeather for Marathi text with `lang=mr`; rejected because the backend would have to carry the language and the cached forecast is shared across farmers.
- **Translate at the display edge.** The stored `condition` stays the provider value (colour mapping and the existing specs read it); only the templates and the Home line call the helper. This keeps cached data language-neutral.
- **"PIN" stays the spelling.** It matches the keypad, the field label and the prototype's majority; the two "पिन" strings change to it.
- **Prototype-owned words are gated.** "संपादित करा" to "बदला" and "मंडी/मंडया" to "बाजार समिती" are separate tasks that start only after the user approves a prototype glossary update. Until then the app keeps the prototype's words.
- **English strings are not renamed.** The e2e golden path finds controls by English labels.
- **Landing text is trimmed, not rewritten.** Remove the unsupported claims and keep the rest; no layout change.

## Risks / Trade-offs

- [A native speaker may prefer other words than the ones proposed] → the vocabulary list is in tasks.md; apply it in one commit so the user can adjust before merge.
- [Longer Marathi words overflow narrow controls] → "बाजार समिती" is longer than "मंडी"; check the Prices header and chips on a 360 px phone before merge.
- [Conflict with roadmap 4.5 weather-redesign] → this change touches only the text sources; merge it first or rebase.
- [Dead `en-US` labels may in fact be read somewhere] → grep before removal; leave them if anything uses them.

## Open Questions

- Which of शेत or तुकडा suits each place "भूखंड" appears (land cards, onboarding text, map hints)? Decide per string while editing; neither changes the specs.
