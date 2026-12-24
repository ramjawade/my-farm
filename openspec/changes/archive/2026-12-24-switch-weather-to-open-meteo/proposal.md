# Proposal

Issue: #410 (Switch weather to Open-Meteo: real forecast and rain chance). Launch blocker 2.
Prototype: `design/prototype/myfarm-prototype.html`, Weather screen (7-day forecast card, new credit
line) and Home "Today's weather" card. Both already show a real multi-day forecast; the only
visible addition is the credit line.

## Why

Weather on the live app shows sample data. The backend only calls OpenWeather when
`OPENWEATHER_API_KEY` is set, and it isn't on Render, so every request falls back to mock data
(the "Sample" banner, a sunrise four hours before "now"). Even with a key, the backend asks only
for current conditions: the frontend repeats today as the "forecast" and hard-codes rain chance to
0 (`weather.service.ts`, `TODO: Add forecast endpoint`). Farmers plan spraying and irrigation by
the forecast, so fake days and a 0% rain chance are worse than no forecast.

Open-Meteo gives current conditions and a 7-day daily forecast with rain chance, sunrise and
sunset in one call, needs no API key, and its free plan covers the pilot.

## What Changes

- **Backend weather source:** `core/weather.py` fetches from Open-Meteo instead of OpenWeather:
  current conditions plus a 7-day daily forecast, for the land's location rounded to 0.1°
  (unchanged). No key, so no setting on Render. The 30-minute cache and the
  live → cache → sample fallback stay.
- **API (additive):** `GET /api/v1/weather` keeps `data` in its current OpenWeather-style shape
  (so the assistant and the current-conditions card keep working unchanged) and adds
  `forecast`: up to 7 days of date, max/min temperature, condition, rain chance, rainfall,
  UV index, sunrise and sunset. `source` and its values are unchanged.
- **Frontend:** `WeatherService` maps the real `forecast` days and today's rain chance instead of
  repeating today; the Weather screen's 7-day card and Home's next-three-days use them.
- **Sunrise and sunset:** the Weather screen shows the location's real times. Today it always shows
  6:01 AM and 6:54 PM, because it reads a field (`feelsLikeRange`) that nothing fills.
- **No invented days:** neither the server's sample data nor the app's own offline fallback carries
  forecast days.
- **Credit line:** "Weather data by Open-Meteo.com" under the 7-day forecast, in en, hi and mr,
  as the free plan's CC BY 4.0 licence requires.
- **OpenWeather removed:** the `OPENWEATHER_API_KEY` path and its docs go; one provider to maintain.
- **Assistant:** weather answers can also say today's rain chance (from the first forecast day).

## Non-goals

- The weather redesign (#395: today card, advisories, alerts), which stays on hold.
- Hourly forecast, weather alerts, or a paid weather plan.
- Changing what location is sent (still the land's centre rounded to 0.1°).

## Terms and cost

Open-Meteo's free API is for **non-commercial use**, up to 10,000 calls a day, with attribution
(CC BY 4.0). With the 30-minute cache per 0.1° grid cell, the pilot (20-30 farmers near
Makhani/Gangakhed) needs a few hundred calls a day at most. If My Farm becomes commercial, a paid
Open-Meteo plan is needed; that is a decision for later, not part of this change.

## Capabilities

### New Capabilities
- `weather-data`: where weather comes from, what the weather API returns (current conditions and a
  7-day forecast), caching and fallback, and the data credit shown to farmers.

### Modified Capabilities
<!-- home-screen's "Today's weather" requirement already asks for the next three days when daily
     forecast data is available; this change makes that data real without changing the requirement. -->

## User journey

```mermaid
flowchart LR
  F[Farmer opens Weather or Home] --> W[App asks backend for weather at the land's location]
  W --> C{Cached within 30 min?}
  C -- yes --> R[Return cached current + 7 days]
  C -- no --> O[Ask Open-Meteo]
  O -->|ok| R2[Cache and return live current + 7 days]
  O -->|fails| S{Any older cache?}
  S -- yes --> R3[Return stale cache]
  S -- no --> M[Return sample data, app shows Sample banner]
  R & R2 & R3 --> U[Screen shows today, 7-day forecast with rain chance, credit line]
```
