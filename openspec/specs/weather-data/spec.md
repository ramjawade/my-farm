# weather-data Specification

## Purpose
Farmers see real current weather and a real 7-day forecast, with rain chance, for their land, from a source that needs no paid key, and the app is honest when it can only show sample data.

The app fetches Open-Meteo from the farmer's browser, so each farmer has their own rate limit (our server's shared address was being refused). The backend `/weather` endpoint stays for the assistant.

```mermaid
flowchart TD
  Q[App needs weather for lat,lng] --> G[Round to 0.1° grid cell]
  G --> C{Fresh cache < 30 min?}
  C -- yes --> Cached[shown as cached]
  C -- no --> L[Browser calls Open-Meteo]
  L -->|ok| Live[shown as live, cache it]
  L -->|error or timeout| S{Stale cache?}
  S -- yes --> Stale[shown as cached]
  S -- no --> Mock[sample data, Demo]
  A[Assistant] --> B[Backend: same rounding, cache and fallback]
```

## Requirements

### Requirement: Weather comes from Open-Meteo
The app SHALL get weather from Open-Meteo's forecast API directly from the farmer's browser, and the backend SHALL get it the same way for the assistant, with no API key, for the requested location rounded to 0.1°. Each SHALL request current conditions and a 7-day daily forecast in one call, in the location's own time zone, and SHALL send nothing but the rounded latitude and longitude and the fields it asks for (the service also sees the caller's internet address). The app's request SHALL NOT carry the farmer's sign-in token.

#### Scenario: No key configured
- **WHEN** the backend runs with no weather key set
- **THEN** a weather request still returns live data with `source` `live`

#### Scenario: Only the rounded location is sent
- **WHEN** the weather for a land at 18.98712, 76.74356 is requested
- **THEN** the call to Open-Meteo carries latitude 19.0 and longitude 76.7, and no farmer, land or account detail

#### Scenario: App fetches without our server
- **WHEN** a farmer opens Home or Weather
- **THEN** the browser calls Open-Meteo itself, with no `Authorization` header, and does not call `/api/v1/weather`

### Requirement: The privacy page names the weather service
The privacy page SHALL say, in en, hi and mr, that the phone contacts Open-Meteo, which sees the phone's internet address and the farm's approximate location.

#### Scenario: Who can see it
- **WHEN** a farmer opens "Who can see it?"
- **THEN** the answer names Open-Meteo, the internet address and the approximate location

### Requirement: Weather response carries a 7-day forecast
`GET /api/v1/weather` SHALL return `data` with current conditions in the existing shape (temperature, feels-like, humidity, pressure, wind speed in m/s and direction, condition id, word and icon code, rain in the last hour, sunrise and sunset), and SHALL add `forecast`, a list of up to 7 days in date order. Each day SHALL have its date, maximum and minimum temperature in °C, condition word and icon code, rain chance in percent, rainfall in mm, maximum UV index, sunrise and sunset. Open-Meteo weather codes SHALL map to the app's condition icon codes (clear, partly cloudy, clouds, drizzle, rain, thunderstorm, snow, mist).

#### Scenario: Live forecast
- **WHEN** Open-Meteo answers for a location
- **THEN** the response has `source` `live`, current conditions in `data`, and 7 forecast days whose dates start today in the location's time zone

#### Scenario: Rain code maps to rain
- **WHEN** a forecast day has Open-Meteo weather code 63 (moderate rain)
- **THEN** that day's condition is rain with icon code `10d`

#### Scenario: Older clients keep working
- **WHEN** a client reads only `data` and `source`
- **THEN** it gets the same fields it got before this change

### Requirement: App cache and fallback
The app SHALL cache each grid cell's weather for 30 minutes while it is open. When Open-Meteo fails, refuses (such as `429`) or does not answer in 10 seconds, the app SHALL show the last cached weather for that cell, and with no cache sample data marked as Demo with no forecast days. Sample data SHALL never be cached.

#### Scenario: Refused without cache
- **WHEN** Open-Meteo answers the browser with `429` and nothing is cached
- **THEN** the app shows sample conditions with the sample-data banner and no forecast days

#### Scenario: Offline with cache
- **WHEN** the phone cannot reach Open-Meteo and the cell was fetched earlier in this visit
- **THEN** the app shows that weather as cached

### Requirement: Cache and fallback
The backend SHALL cache each grid cell's weather for 30 minutes and serve it with `source` `cached`. When Open-Meteo fails or times out, it SHALL return the last cached weather for that cell with a warning, and with no cache it SHALL return sample data with `source` `mock` and an empty forecast. A failure SHALL never surface as a server error to the farmer.

#### Scenario: Provider down with cache
- **WHEN** Open-Meteo times out and the cell was cached an hour ago
- **THEN** the response is the cached weather, `source` `cached`, with a warning

#### Scenario: Provider down without cache
- **WHEN** Open-Meteo times out and the cell has never been fetched
- **THEN** the response is sample data with `source` `mock`, and the app shows its sample-data banner

### Requirement: App shows the real forecast
The Weather screen's 7-day forecast and Home's next three days SHALL show the days from `forecast`, with each day's rain chance, instead of repeating today. Today's rain chance SHALL come from the first forecast day. When `forecast` is empty or missing the app SHALL show today only, without made-up days, including when the app shows its own sample data.

#### Scenario: Seven days shown
- **WHEN** Open-Meteo returns 7 forecast days
- **THEN** the Weather screen shows 7 days with their own temperatures, icons and rain chances

#### Scenario: No forecast
- **WHEN** the response has no `forecast`
- **THEN** the screen shows today's conditions and no repeated days

#### Scenario: Open-Meteo unreachable
- **WHEN** the app cannot reach Open-Meteo and has no cached weather
- **THEN** it shows today's sample conditions with the sample-data banner and no forecast days

### Requirement: App shows real sunrise and sunset
The Weather screen SHALL show today's sunrise and sunset from the weather response. When they are missing it SHALL show a dash, never a fixed time.

#### Scenario: Live times
- **WHEN** the response carries sunrise and sunset for the land's location
- **THEN** the Weather screen shows those times

#### Scenario: Times missing
- **WHEN** the response has no sunrise or sunset
- **THEN** the screen shows a dash for each

### Requirement: Weather data credit
The Weather screen SHALL show "Weather data by Open-Meteo.com" under the 7-day forecast, translated in en, hi and mr, whenever live or cached data is shown.

#### Scenario: Credit in Marathi
- **WHEN** a farmer using Marathi opens the Weather screen with live data
- **THEN** the credit line shows in Marathi and names Open-Meteo.com

### Requirement: Assistant knows today's rain chance
Weather facts given to the assistant SHALL include today's rain chance and today's expected rainfall when the forecast has them, and SHALL keep saying when the data is sample data.

#### Scenario: Rain question
- **WHEN** a farmer asks the assistant whether it will rain today and live data is available
- **THEN** the facts the assistant answers from include today's rain chance
