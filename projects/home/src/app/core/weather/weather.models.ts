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
