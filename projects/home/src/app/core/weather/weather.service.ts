import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { IWeatherService } from './weather.interface';
import { WeatherCacheService } from './weather-cache.service';
import {
  OPEN_METEO_URL,
  OpenMeteoResponse,
  mapOpenMeteo,
  openMeteoParams,
  roundCoordinate,
} from './open-meteo';
import {
  WeatherData,
  WeatherLocation,
  CurrentWeather,
  WeatherAlert,
  WeatherDataSource,
} from './weather.models';

const TIMEOUT_MS = 10_000;

/** One cache entry per 0.1° grid cell, so nearby lands share an answer. */
function gridCell({ lat, lng }: WeatherLocation): WeatherLocation {
  return { lat: roundCoordinate(lat), lng: roundCoordinate(lng) };
}

@Injectable({ providedIn: 'root' })
export class WeatherService extends IWeatherService {
  // Not `HttpService`: that is for our backend, and its bearer token must not reach Open-Meteo.
  private readonly http = inject(HttpClient);
  private readonly cacheService = inject(WeatherCacheService);

  private readonly weatherDataSignal = signal<WeatherData | null>(null);
  readonly weatherData = computed(() => this.weatherDataSignal());

  private readonly loadingSignal = signal(false);
  readonly isLoading = computed(() => this.loadingSignal());

  private readonly errorSignal = signal<string | null>(null);
  readonly error = computed(() => this.errorSignal());

  private readonly sourceSignal = signal<WeatherDataSource>('demo');
  readonly source = computed(() => this.sourceSignal());

  readonly currentWeather = computed(() => this.weatherDataSignal());

  override async getWeatherData(location: WeatherLocation): Promise<WeatherData> {
    try {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);

      const cell = gridCell(location);

      // Check fresh cache first
      if (this.cacheService.isFresh(cell)) {
        const cached = this.cacheService.get(cell);
        if (cached) {
          const data = { ...cached, location };
          this.sourceSignal.set('cache');
          this.weatherDataSignal.set(data);
          this.loadingSignal.set(false);
          return data;
        }
      }

      const { current, days } = await this.fetchForecast(cell);
      const weatherData: WeatherData = {
        location,
        current,
        forecast: { days, fetchedAt: Date.now() },
        alerts: [],
        lastRefreshed: Date.now(),
        isStale: false,
      };

      this.cacheService.set(cell, weatherData);
      this.sourceSignal.set('live');
      this.weatherDataSignal.set(weatherData);
      this.loadingSignal.set(false);

      return weatherData;
    } catch (error) {
      this.loadingSignal.set(false);
      return this.handleError(error, location);
    }
  }

  override async refreshCurrentWeather(location: WeatherLocation): Promise<CurrentWeather> {
    try {
      const cell = gridCell(location);
      const { current, days } = await this.fetchForecast(cell);
      const cached = this.cacheService.get(cell);

      if (cached) {
        const data: WeatherData = {
          ...cached,
          location,
          current,
          forecast: { days, fetchedAt: Date.now() },
          lastRefreshed: Date.now(),
          isStale: false,
        };
        this.cacheService.set(cell, data);
        this.weatherDataSignal.set(data);
      }

      return current;
    } catch (error) {
      console.error('Failed to refresh current weather:', error);
      throw error;
    }
  }

  /** Open-Meteo's forecast carries no alerts. */
  override async getWeatherAlerts(_location: WeatherLocation): Promise<WeatherAlert[]> {
    return [];
  }

  override clearCache(): void {
    this.cacheService.clear();
    this.weatherDataSignal.set(null);
    this.errorSignal.set(null);
  }

  override getCachedWeather(): WeatherData | null {
    return this.weatherDataSignal();
  }

  private handleError(error: unknown, location: WeatherLocation): WeatherData {
    console.error('Weather API error:', error);

    // Tier 2: Fallback to cached data
    const cached = this.cacheService.get(gridCell(location));
    if (cached) {
      const data = { ...cached, location, isStale: true };
      this.sourceSignal.set('cache');
      this.weatherDataSignal.set(data);
      this.errorSignal.set('Using cached weather data (network error)');
      return data;
    }

    // Tier 3: Mock data
    this.sourceSignal.set('demo');
    this.errorSignal.set('Unable to fetch weather data');
    return this.getMockWeatherData(location);
  }

  private async fetchForecast(cell: WeatherLocation) {
    const response = await firstValueFrom(
      this.http
        .get<OpenMeteoResponse>(OPEN_METEO_URL, {
          params: new HttpParams({ fromObject: openMeteoParams(cell.lat, cell.lng) }),
        })
        .pipe(timeout(TIMEOUT_MS)),
    );
    return mapOpenMeteo(response);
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
      // No invented days: without an answer there is no forecast.
      forecast: { days: [], fetchedAt: Date.now() },
      lastRefreshed: Date.now(),
      isStale: true,
    };
  }
}
