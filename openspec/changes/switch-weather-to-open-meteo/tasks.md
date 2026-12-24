# Tasks

One PR on `claude/feature-open-meteo-weather`, issue #410. Backend: `ruff`, `mypy`, `pytest`; after the
schema change run `python scripts/export_openapi.py` (from `projects/backend/`) then
`npm run generate:contracts`.

## 1. Backend

- [ ] 1.1 Replace `_fetch_from_api` with an Open-Meteo call (design decision 2) with a 10 s timeout; remove `OPENWEATHER_API_KEY`. Verify: unit test with a mocked HTTP response asserts the query (rounded lat/lng, fields, `timezone=auto`) and no key.
- [ ] 1.2 Map the answer to the existing current-conditions `data` shape and the WMO code table (decision 3). Verify: tests for codes 0, 2, 3, 45, 53, 63, 75, 95 and an unknown code; day/night suffix.
- [ ] 1.3 Add `forecast` (up to 7 days) to `WeatherResponse` and fill it from `daily`. Verify: test asserts 7 days in order with rain chance, rainfall, UV, sunrise, sunset.
- [ ] 1.4 Keep cache and fallback: fresh cache, stale cache with warning on timeout, mock with no cache. Verify: tests for all three paths.
- [ ] 1.5 Assistant: add today's rain chance and rainfall to `weather_facts` from the first forecast day. Verify: assistant query test.
- [ ] 1.6 Regenerate `openapi.json` and frontend contracts.

## 2. Frontend

- [ ] 2.1 `WeatherService.fetchFromBackend`: map `forecast` days; today's rain chance from day 1; no repeated days when `forecast` is missing. Verify: spec for 7 days, missing forecast, and mock source.
- [ ] 2.2 Weather screen and Home use the real days (Home: next three). Verify: component specs.
- [ ] 2.3 Sunrise and sunset from `data.sys` on the Weather screen; remove the `feelsLikeRange` use and the fixed times (design decision 7). Verify: spec for live and missing values.
- [ ] 2.4 Remove the invented forecast days from the app's offline fallback; the server's mock sends an empty `forecast` (design decision 8). Verify: service spec for an unreachable backend; backend mock test.
- [ ] 2.5 Credit line under the 7-day forecast with `weather.credit` in en, hi, mr. Verify: `npm run i18n:check`; component spec.

## 3. Docs and wrap-up

- [ ] 3.1 Remove `WEATHER_API_SETUP.md`; update `ROADMAP.md` weather line; note Open-Meteo terms in the README's data sources if listed.
- [ ] 3.2 `npm run lint`, `npm run build`, `npm test`; backend `ruff`, `mypy`, `pytest`.
- [ ] 3.3 Mark the PR ready (issue #410 moves to Review); after CI is green, `/opsx:archive` on the branch (sync `openspec/specs/weather-data`, tick the roadmap).
