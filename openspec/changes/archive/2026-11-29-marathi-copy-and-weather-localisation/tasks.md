# Tasks

## 1. Developer note and landing claims

- [x] 1.1 Remove "(issue #170)" from `activityDashboard.chartTracked` in `en.json`, `mr.json` and `hi.json`; verify with `grep -n "issue #" projects/home/public/i18n/*.json` returning nothing. (The key was unused by any screen, so it was deleted rather than reworded.)
- [x] 1.2 Trim `home.landing.weatherText` and `home.landing.timelineText` in all three languages so they no longer mention soil moisture, hourly wind, sun position or photo upload; verify by reading the three files and `npm run i18n:check` passing.

## 2. Weather conditions follow the language

- [x] 2.1 Add `weather.condition.*` keys (clear, clouds, partlyCloudy, rain, drizzle, thunderstorm, snow, mist, other) to the three language files, plus a small helper next to `core/weather/` that maps an OpenWeather `main` value or icon code to a key; verify with a unit test covering each known value and an unknown one falling back to `other`.
- [x] 2.2 Use the helper for the Home date line (`home.component.ts`) and the Weather page's today card and forecast days (`weather.component.*`), and give the sample-data fallback in `weather.service.ts` language-neutral conditions; verify with component specs that Marathi shows the Marathi word and that colour and icon mapping still pass.
- [x] 2.3 Search for readers of the `en-US` `dayName` and `dateLabel` fields in `weather.service.ts`; remove them if unused, otherwise leave them; verify with `npm run build` and the weather specs. (Result: the Home weather card did read `dayName`, so it now formats the date with the app locale; both fields are removed.)

## 3. Marathi vocabulary

- [x] 3.1 Apply the Marathi word list in `mr.json`: प्रलंबित to बाकी, भूखंड to शेत or तुकडा by context, सेव to जतन, "पिन" to "PIN", निरीक्षण यादी to आवडत्या भावांची यादी, the keypad delete to हटवा, `chatBot.review.activityType` to कामाचा प्रकार, and plainer words for पक्वता, निविष्ठा, अंदाजपत्रक, निर्देशांक, मध्यबिंदू, शाकीय वाढ; verify by a script or grep that none of the old words remain in `mr.json` and `npm run i18n:check` passes.
- [x] 3.2 Check `hi.json` for the same problems (pending, plot, save, delete, textbook words, watchlist) and align where it has them; verify `npm run i18n:check` passes and list the Hindi changes in the PR description.
- [x] 3.3 Check that English strings are unchanged (the e2e golden path finds controls by English labels); verify `git diff -- projects/home/public/i18n/en.json` shows only tasks 1.1 and 1.2 and the new weather keys.

## 4. Prototype glossary (gated)

- [x] 4.1 Update the Marathi and Hindi tables in `design/prototype/myfarm-prototype.html` for "Edit" (बदला) and "Mandi" (बाजार समिती), show the user, and wait for explicit approval; verify the approval is recorded in the PR before task 4.2 starts.
- [x] 4.2 After approval, change संपादित करा to बदला and मंडी/मंडया to बाजार समिती in `mr.json` (and the Hindi equivalents if approved); verify `npm run i18n:check` passes and the Prices header and chips fit at 360 px width. (Result: applied; also "Mandi prices" became "बाजार भाव" in the approved glossary. The 360 px fit was not checked in a browser; to be checked by hand.)

## 5. Checks and archive

- [x] 5.1 Run `npm run lint`, `npm run build` and `npm test`; verify all pass.
- [x] 5.2 Re-read `mr.json` once for the changed strings with the user (or a native-speaker reviewer) and apply their corrections; verify the final word list is in the PR description.
- [x] 5.3 After CI is green, run `/opsx:archive` on this branch (syncs the `localization` and `home-screen` specs); verify the main specs contain the new requirements.
