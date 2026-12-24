export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  condition: string;
  conditionCode: string;
  humidity: number;
  windSpeed: number;
  windDirection?: number;
  /** Absent when there is no forecast to read it from. */
  rainProbability?: number;
  rainfall?: number;
  pressure?: number;
  uvIndex?: number;
  visibility?: number;
  sunrise?: number;
  sunset?: number;
  fetchedAt: number;
}

export interface ForecastDay {
  date: number;
  tempMax: number;
  tempMin: number;
  condition: string;
  conditionCode: string;
  rainProbability?: number;
  rainfall?: number;
  uvIndex?: number;
  sunrise?: number;
  sunset?: number;
}

export interface FiveDayForecast {
  days: ForecastDay[];
  fetchedAt: number;
}

export interface WeatherLocation {
  lat: number;
  lng: number;
  name?: string;
  state?: string;
  country?: string;
}

export interface WeatherData {
  location: WeatherLocation;
  current: CurrentWeather;
  forecast: FiveDayForecast;
  alerts?: WeatherAlert[];
  lastRefreshed: number;
  isStale: boolean;
}

export interface WeatherAlert {
  type: 'frost' | 'hail' | 'heavy_rain' | 'strong_wind' | 'dust' | 'other';
  severity: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  effectiveAt: number;
  expiresAt: number;
}

export interface WeatherError {
  code: 'NETWORK_ERROR' | 'API_ERROR' | 'INVALID_LOCATION' | 'RATE_LIMITED' | 'UNKNOWN';
  message: string;
  statusCode?: number;
  timestamp: number;
}

export type WeatherDataSource = 'live' | 'cache' | 'demo';

/** One day of the backend `/weather` forecast. */
export interface ForecastDayResponse {
  date: string;
  temp_max: number;
  temp_min: number;
  condition: string;
  icon: string;
  rain_chance?: number | null;
  rainfall_mm?: number | null;
  uv_index?: number | null;
  sunrise?: number | null;
  sunset?: number | null;
}

// Current conditions use the OpenWeather-style keys (internal)
export interface OpenWeatherResponse {
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
    visibility?: number;
  };
  weather: Array<{ id: number; main: string; description: string; icon: string }>;
  wind: { speed: number; deg?: number };
  clouds: { all: number };
  rain?: { '1h': number };
  snow?: { '1h': number };
  dt: number;
  sys?: { sunrise?: number; sunset?: number; country?: string };
  uvi?: number;
}
