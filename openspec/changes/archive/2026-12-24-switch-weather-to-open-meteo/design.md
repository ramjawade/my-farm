# Design

## Context

- Backend: `projects/backend/myfarm_api/core/weather.py` (OpenWeather `/weather`, current only, key
  from `OPENWEATHER_API_KEY`, 30-min in-memory cache per 0.1° cell, fallback live → cache → mock).
  Router `routers/weather.py`, schema `schemas/weather.py` (`data: dict`, `source`, timestamps).
- Consumers of `data`: the frontend `WeatherService.fetchFromBackend` (reads OpenWeather fields)
  and the assistant's `weather_facts` (`core/assistant_queries.py`).
- Frontend condition labels come from the OpenWeather icon code prefix (`weather-condition.ts`).

## Decisions

1. **Keep `data` in the OpenWeather shape, add `forecast`.** Open-Meteo's answer is mapped on the
   backend into the same current-conditions dict the app and assistant already read, so neither
   changes for current weather. `forecast` is a new typed list. Additive API change, so an old
   cached frontend keeps working. Alternative (a new normalized shape everywhere) rejected: wider
   change for no farmer-visible gain.
2. **One Open-Meteo call.** `GET https://api.open-meteo.com/v1/forecast` with
   `current=temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,weather_code,is_day,precipitation,wind_speed_10m,wind_direction_10m`,
   `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,uv_index_max,sunrise,sunset`,
   `wind_speed_unit=ms`, `timezone=auto`, `forecast_days=7`, `timeformat=unixtime`. 10-second
   timeout (today's call has none).
3. **Weather code mapping** (WMO codes Open-Meteo uses → existing icon prefixes):

   | WMO codes | Condition | Icon |
   |---|---|---|
   | 0 | Clear | 01 |
   | 1, 2 | Partly cloudy | 02 |
   | 3 | Clouds | 04 |
   | 45, 48 | Mist | 50 |
   | 51–57 | Drizzle | 09 |
   | 61–67, 80–82 | Rain | 10 |
   | 71–77, 85, 86 | Snow | 13 |
   | 95–99 | Thunderstorm | 11 |

   Suffix `d`/`n` from `is_day` for current; forecast days use `d`. Unknown codes map to
   clouds `03` so the app never shows a raw code.
4. **Remove OpenWeather.** No second provider path to keep alive. `OPENWEATHER_API_KEY` and
   `WEATHER_API_SETUP.md` go; `ROADMAP.md`'s line is updated.
5. **Cache unchanged** (30 min, per 0.1° cell, in memory). The free plan's 10,000 calls a day is
   far above the pilot's need.
6. **Credit line** is a small hint under the 7-day card, translated, matching the prototype.

```mermaid
sequenceDiagram
  participant App as Frontend
  participant API as Backend /weather
  participant OM as Open-Meteo
  App->>API: GET /weather?lat&lng
  API->>API: round to 0.1°, check cache
  alt fresh cache
    API-->>App: data + forecast, source cached
  else
    API->>OM: forecast (current + daily, 7 days)
    alt ok
      OM-->>API: JSON
      API->>API: map to data + forecast, cache
      API-->>App: source live
    else error or 10 s timeout
      API-->>App: stale cache (warning) or mock
    end
  end
```

7. **Sunrise and sunset** reach the screen as their own current-weather fields, filled from
   `data.sys` (unix seconds). The `feelsLikeRange` misuse and the fixed fallback times go; with no
   value the screen shows a dash. Times are formatted in the app's language.
8. **No sample forecast.** The server's mock answer has an empty `forecast`, and the app's offline
   fallback (`getMockWeatherData`) drops its five invented days. Today's sample values stay, under
   the Sample banner.

## Risks

- **Non-commercial terms:** fine for the pilot; a paid plan is needed before commercial use.
  Recorded in the proposal; no code depends on the plan.
- **Shared IP limits:** Render's outbound IP is shared, so Open-Meteo's per-IP limits could be hit
  by other tenants. Mitigation: the cache and the existing fallback; the log line names the
  failure.
- **Time zones:** `timezone=auto` gives local dates; tests pin a fixture in Asia/Kolkata.

## Migration

Single PR. Backend and frontend ship together; the API change is additive, so order of deploy does
not matter. Rollback: revert the PR (OpenWeather path would return to mock without a key, as today).
