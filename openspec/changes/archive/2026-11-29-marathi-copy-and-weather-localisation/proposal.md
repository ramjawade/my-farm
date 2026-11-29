# Proposal

## Why

A native-Marathi read of the app (`mr.json` against `en.json`, plus the code that shows text from other sources) found launch-visible problems in an otherwise complete translation: a developer note ("issue #170") on screen, weather conditions that show OpenWeather's English words, a few bookish or inconsistent words, and a signed-out landing page that promises features the app does not have. These are cheap to fix and matter most for a Marathi-first launch.

## What Changes

- **Developer note removed.** `activityDashboard.chartTracked` loses "(issue #170)" in English, Marathi and Hindi.
- **Weather conditions follow the language.** The OpenWeather condition (`Clouds`, `Rain`, ...) and the built-in sample-data labels are mapped to translation keys and shown on the Home date line and on the Weather page (today and each forecast day). Day names and dates already use the app locale; the dead `en-US` labels in the weather service are removed if nothing reads them.
- **Marathi vocabulary standardised** (everyday words, one word per idea):
  - प्रलंबित → बाकी; भूखंड → शेत or तुकडा (by context); सेव → जतन (assistant review screen); plainer words for the textbook ones (पक्वता, निविष्ठा, अंदाजपत्रक, निर्देशांक, मध्यबिंदू, शाकीय वाढ); निरीक्षण यादी → आवडत्या भावांची यादी.
  - "PIN" is the one spelling; the two "पिन" strings change to "PIN" (the prototype uses "PIN" 30 times, "पिन" 8).
  - One word for delete (हटवा, also on the keypad) and "कामाचा प्रकार" for the assistant review's activity-type label (it currently reads "कामे").
  - Hindi is checked for the same ideas and aligned where it has the same problem.
- **Landing page claims trimmed.** `home.landing.*` stops promising soil moisture, hourly wind, sun position and photo upload in all three languages.
- **Needs prototype approval (separate task group).** The approved prototype itself uses संपादित करा and मंडी. Changing them to बदला and बाजार समिती means updating the prototype glossary first, and the localisation spec says the glossary wins. That group is gated on the user approving the prototype glossary change.
- **Not changed:** the brand name stays "My Farm" in the header, sidebar, login and tab title (the prototype also says "MyFarm"; a Marathi brand name is a separate branding decision).
- **No UI impact:** no layout, flow or component changes, so the prototype step is skipped except for the glossary group above.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `localization`: weather conditions and sample-data labels follow the language; no development or tracking text reaches the farmer; the farmer-vocabulary requirement gains the standardised Marathi terms.
- `home-screen`: the signed-out landing page describes only what the app does.

## Impact

- Code: `projects/home/public/i18n/{en,mr,hi}.json`; a small condition-to-key helper next to `core/weather/`; `features/weather/weather.component.*`, `features/home/home.component.ts`, `core/weather/weather.service.ts`; their specs.
- Checks: `npm run i18n:check`, lint, unit tests and build must stay green; the e2e golden path finds controls by English labels, so English strings are not renamed.
- No backend, API or data changes. Overlap risk: roadmap 4.5 `weather-redesign` will restyle the Weather page; this change touches only text sources there and should merge first or be rebased.
