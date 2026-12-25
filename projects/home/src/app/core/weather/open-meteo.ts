/**
 * Open-Meteo's forecast API (no key), called straight from the farmer's browser. The request
 * and the mapping mirror the backend's `core/weather.py`, which the assistant still uses.
 */
import { CurrentWeather, ForecastDay } from './weather.models';

export const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

const FORECAST_DAYS = 7;

/** Rounds to a 0.1° grid cell: nothing more precise than this leaves the phone. */
export function roundCoordinate(value: number): number {
  return Math.round(value * 10) / 10;
}

export function openMeteoParams(lat: number, lng: number): Record<string, string> {
  return {
    latitude: String(lat),
    longitude: String(lng),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,' +
      'weather_code,is_day,precipitation,wind_speed_10m,wind_direction_10m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,' +
      'precipitation_sum,uv_index_max,sunrise,sunset',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: String(FORECAST_DAYS),
    timeformat: 'unixtime',
  };
}

export interface OpenMeteoResponse {
  utc_offset_seconds?: number;
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    surface_pressure: number;
    weather_code: number;
    is_day: number;
    precipitation: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
  };
  daily: {
    time: number[];
    weather_code: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_probability_max: (number | null)[];
    precipitation_sum: (number | null)[];
    uv_index_max: (number | null)[];
    sunrise: (number | null)[];
    sunset: (number | null)[];
  };
}

/** WMO weather codes to the app's condition word and icon prefix. */
const CONDITIONS: readonly [readonly number[], string, string][] = [
  [[0], 'Clear', '01'],
  [[1, 2], 'Partly cloudy', '02'],
  [[3], 'Clouds', '04'],
  [[45, 48], 'Mist', '50'],
  [[51, 52, 53, 54, 55, 56, 57], 'Drizzle', '09'],
  [[61, 62, 63, 64, 65, 66, 67, 80, 81, 82], 'Rain', '10'],
  [[71, 72, 73, 74, 75, 76, 77, 85, 86], 'Snow', '13'],
  [[95, 96, 97, 98, 99], 'Thunderstorm', '11'],
];

/** An unknown code reads as cloudy. */
function condition(code: number | null, isDay = true) {
  const found = CONDITIONS.find(([codes]) => code !== null && codes.includes(code));
  const [, word, icon] = found ?? [[], 'Clouds', '03'];
  return { condition: word, conditionCode: `${icon}${isDay ? 'd' : 'n'}` };
}

function toMillis(unixSeconds: number | null): number | undefined {
  return unixSeconds ? unixSeconds * 1000 : undefined;
}

/** Throws when the answer is not a forecast, so the caller falls back. */
export function mapOpenMeteo(payload: OpenMeteoResponse): {
  current: CurrentWeather;
  days: ForecastDay[];
} {
  const { current, daily } = payload;
  const offset = payload.utc_offset_seconds ?? 0;

  const days: ForecastDay[] = [];
  daily.time.slice(0, FORECAST_DAYS).forEach((start, i) => {
    const max = daily.temperature_2m_max[i];
    const min = daily.temperature_2m_min[i];
    if (max === null || min === null) return;
    // The land's own date, built as local midnight.
    const local = new Date((start + offset) * 1000);
    days.push({
      date: new Date(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()).getTime(),
      tempMax: Math.round(max),
      tempMin: Math.round(min),
      ...condition(daily.weather_code[i]),
      rainProbability: daily.precipitation_probability_max[i] ?? undefined,
      rainfall: daily.precipitation_sum[i] ?? undefined,
      uvIndex: daily.uv_index_max[i] ?? undefined,
      sunrise: toMillis(daily.sunrise[i]),
      sunset: toMillis(daily.sunset[i]),
    });
  });

  return {
    current: {
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      ...condition(current.weather_code, current.is_day !== 0),
      humidity: current.relative_humidity_2m,
      pressure: current.surface_pressure,
      windSpeed: Math.round(current.wind_speed_10m * 3.6),
      windDirection: current.wind_direction_10m,
      rainfall: current.precipitation || undefined,
      rainProbability: days[0]?.rainProbability,
      sunrise: days[0]?.sunrise,
      sunset: days[0]?.sunset,
      fetchedAt: Date.now(),
    },
    days,
  };
}
