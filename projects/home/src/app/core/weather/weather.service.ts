import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpService } from '../http/http.service';
import { IWeatherService } from './weather.interface';
import { WeatherCacheService } from './weather-cache.service';
import {
  WeatherData,
  WeatherLocation,
  CurrentWeather,
  WeatherAlert,
  OpenWeatherResponse,
  FiveDayForecast,
  ForecastDay,
  ForecastDayResponse,
} from './weather.models';
type DataSource = 'live' | 'cache' | 'demo';

/**
 * Maps the backend's `source` flag to what the UI shows. The backend answers with
 * `mock` or `error` when its weather provider is down or unconfigured; that is
 * sample data and must not be presented as live.
 */
function toDataSource(backendSource: string | undefined): DataSource {
  if (backendSource === 'live') return 'live';
  if (backendSource === 'cached') return 'cache';
  return 'demo';
}

function toMillis(unixSeconds?: number | null): number | undefined {
  return unixSeconds ? unixSeconds * 1000 : undefined;
}

function toForecastDay(day: ForecastDayResponse): ForecastDay {
  // `YYYY-MM-DD` is the land's own date: build it as local, not UTC midnight.
  const [year, month, date] = day.date.split('-').map(Number);
  return {
    date: new Date(year, month - 1, date).getTime(),
    tempMax: Math.round(day.temp_max),
    tempMin: Math.round(day.temp_min),
    condition: day.condition,
    conditionCode: day.icon,
    rainProbability: day.rain_chance ?? undefined,
    rainfall: day.rainfall_mm ?? undefined,
    uvIndex: day.uv_index ?? undefined,
    sunrise: toMillis(day.sunrise),
    sunset: toMillis(day.sunset),
  };
}

@Injectable({ providedIn: 'root' })
export class WeatherService extends IWeatherService {
  private readonly httpService = inject(HttpService);
  private readonly cacheService = inject(WeatherCacheService);

  private readonly weatherDataSignal = signal<WeatherData | null>(null);
  readonly weatherData = computed(() => this.weatherDataSignal());

  private readonly loadingSignal = signal(false);
  readonly isLoading = computed(() => this.loadingSignal());

  private readonly errorSignal = signal<string | null>(null);
  readonly error = computed(() => this.errorSignal());

  private readonly sourceSignal = signal<DataSource>('demo');
  readonly source = computed(() => this.sourceSignal());

  readonly currentWeather = computed(() => this.weatherDataSignal());

  override async getWeatherData(location: WeatherLocation): Promise<WeatherData> {
    try {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);

      // Check fresh cache first
      if (this.cacheService.isFresh(location)) {
        const cached = this.cacheService.get(location);
        if (cached) {
          this.sourceSignal.set('cache');
          this.weatherDataSignal.set(cached);
          this.loadingSignal.set(false);
          return cached;
        }
      }

      // Fetch from backend endpoint (server-side caching and API key handling)
      try {
        const response = await this.fetchFromBackend(location);
        const weatherData: WeatherData = {
          location,
          current: response.current,
          forecast: response.forecast,
          alerts: response.alerts || [],
          lastRefreshed: Date.now(),
          isStale: false,
        };

        const source = toDataSource(response.source);
        // Sample data is never cached: a later fresh-cache hit would show it as "cached" real data.
        if (source !== 'demo') {
          this.cacheService.set(location, weatherData);
        }
        this.sourceSignal.set(source);
        this.weatherDataSignal.set(weatherData);
        this.loadingSignal.set(false);

        return weatherData;
      } catch (error) {
        // Fall through to cache/demo
      }

      // Fallback to cache or demo
      this.loadingSignal.set(false);
      return this.handleError(new Error('API fetch failed'), location);
    } catch (error) {
      this.loadingSignal.set(false);
      return this.handleError(error, location);
    }
  }

  override async refreshCurrentWeather(location: WeatherLocation): Promise<CurrentWeather> {
    try {
      const response = await this.fetchFromBackend(location);
      const cached = this.cacheService.get(location);

      if (cached && toDataSource(response.source) !== 'demo') {
        cached.current = response.current;
        cached.forecast = response.forecast;
        cached.lastRefreshed = Date.now();
        cached.isStale = false;
        this.cacheService.set(location, cached);
        this.weatherDataSignal.set(cached);
      }

      return response.current;
    } catch (error) {
      console.error('Failed to refresh current weather:', error);
      throw error;
    }
  }

  override async getWeatherAlerts(location: WeatherLocation): Promise<WeatherAlert[]> {
    try {
      const response = await this.fetchFromBackend(location);
      return response.alerts || [];
    } catch (error) {
      console.error('Failed to fetch weather alerts:', error);
      return [];
    }
  }

  override clearCache(): void {
    this.cacheService.clear();
    this.weatherDataSignal.set(null);
    this.errorSignal.set(null);
  }

  override getCachedWeather(): WeatherData | null {
    return this.weatherDataSignal();
  }

  private handleError(error: any, location: WeatherLocation): WeatherData {
    console.error('Weather API error:', error);

    // Tier 2: Fallback to cached data
    const cached = this.cacheService.get(location);
    if (cached) {
      cached.isStale = true;
      this.sourceSignal.set('cache');
      this.weatherDataSignal.set(cached);
      this.errorSignal.set('Using cached weather data (network error)');
      return cached;
    }

    // Tier 3: Mock data
    this.sourceSignal.set('demo');
    this.errorSignal.set('Unable to fetch weather data');
    return this.getMockWeatherData(location);
  }

  private async fetchFromBackend(location: WeatherLocation): Promise<{
    current: CurrentWeather;
    forecast: FiveDayForecast;
    alerts: WeatherAlert[];
    source: string;
  }> {
    const response = await this.httpService.get<{
      data: OpenWeatherResponse;
      forecast?: ForecastDayResponse[];
      source: string;
    }>('/weather', {
      lat: String(location.lat),
      lng: String(location.lng),
    });

    if (!response?.data) throw new Error('Empty response from backend weather API');

    const weatherData = response.data;
    const days = (response.forecast ?? []).map(toForecastDay);
    const current: CurrentWeather = {
      temp: Math.round(weatherData.main.temp),
      feelsLike: Math.round(weatherData.main.feels_like),
      condition: weatherData.weather[0]?.main || 'Unknown',
      conditionCode: weatherData.weather[0]?.icon || 'unknown',
      humidity: weatherData.main.humidity,
      windSpeed: Math.round(weatherData.wind.speed * 3.6),
      windDirection: weatherData.wind.deg,
      rainProbability: days[0]?.rainProbability,
      sunrise: toMillis(weatherData.sys?.sunrise),
      sunset: toMillis(weatherData.sys?.sunset),
      rainfall: weatherData.rain?.['1h'],
      pressure: weatherData.main.pressure,
      uvIndex: weatherData.uvi,
      visibility: (weatherData as any).visibility,
      fetchedAt: Date.now(),
    };

    const forecast = { days, fetchedAt: Date.now() };

    return {
      current,
      forecast,
      alerts: [],
      source: response.source,
    };
  }

  private getMockWeatherData(location: WeatherLocation): WeatherData {
    return {
      location,
      current: {
        temp: 28,
        feelsLike: 31,
        condition: 'Partly Cloudy',
        conditionCode: '02d',
        humidity: 68,
        windSpeed: 14,
        rainProbability: 72,
        fetchedAt: Date.now(),
      },
      // No invented days: without the backend there is no forecast.
      forecast: { days: [], fetchedAt: Date.now() },
      lastRefreshed: Date.now(),
      isStale: true,
    };
  }
}
