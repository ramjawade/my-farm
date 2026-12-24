import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WeatherService } from './weather.service';
import { AuthService } from '../auth/auth.service';
import { WeatherCacheService } from './weather-cache.service';
import { WeatherLocation, OpenWeatherResponse, ForecastDayResponse } from './weather.models';

describe('WeatherService', () => {
  let service: WeatherService;
  let httpMock: HttpTestingController;
  let cacheService: WeatherCacheService;

  const testLocation: WeatherLocation = { lat: 19.1136, lng: 79.0882, name: 'Nashik' };

  // The backend's `/weather` response wraps the raw OpenWeather payload —
  // see `WeatherService.fetchFromBackend`, which reads `response.data`.
  const mockBackendResponse: {
    data: OpenWeatherResponse;
    forecast: ForecastDayResponse[];
    source: string;
  } = {
    source: 'live',
    forecast: Array.from({ length: 7 }, (_, i) => ({
      date: `2026-07-0${i + 1}`,
      temp_max: 30 + i,
      temp_min: 22,
      condition: 'Rain',
      icon: '10d',
      rain_chance: 10 * i + 5,
    })),
    data: {
      main: {
        temp: 28,
        feels_like: 31,
        humidity: 68,
        pressure: 1013,
        visibility: 10000,
      },
      weather: [{ id: 801, main: 'Clouds', description: 'few clouds', icon: '02d' }],
      wind: { speed: 3.9, deg: 290 },
      clouds: { all: 20 },
      dt: Math.floor(Date.now() / 1000),
      sys: { sunrise: 1782865800, sunset: 1782912600 },
    },
  };

  beforeEach(() => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', ['currentUser']);
    authServiceSpy.currentUser.and.returnValue(null);

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        WeatherService,
        WeatherCacheService,
        { provide: AuthService, useValue: authServiceSpy },
      ],
    });

    service = TestBed.inject(WeatherService);
    httpMock = TestBed.inject(HttpTestingController);
    cacheService = TestBed.inject(WeatherCacheService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch and return weather data from the single backend /weather endpoint', async () => {
    const promise = service.getWeatherData(testLocation);

    const req = httpMock.expectOne(
      (r) => r.url === '/api/v1/weather' && r.params.get('lat') === String(testLocation.lat),
    );
    req.flush(mockBackendResponse);

    const result = await promise;

    expect(result.current.temp).toBe(28);
    expect(result.current.condition).toBe('Clouds');
    expect(result.forecast.days.length).toBeGreaterThan(0);
    expect(result.isStale).toBeFalse();
    expect(service.source()).toBe('live');
  });

  it('maps the real forecast days, rain chance, sunrise and sunset', async () => {
    const promise = service.getWeatherData(testLocation);
    httpMock.expectOne((r) => r.url === '/api/v1/weather').flush(mockBackendResponse);

    const { current, forecast } = await promise;

    expect(forecast.days.length).toBe(7);
    expect(forecast.days.map((d) => d.tempMax)).toEqual([30, 31, 32, 33, 34, 35, 36]);
    expect(forecast.days[0].date).toBe(new Date(2026, 6, 1).getTime());
    expect(current.rainProbability).toBe(5);
    expect(current.sunrise).toBe(1782865800000);
  });

  it('invents no days or rain chance when the response has no forecast', async () => {
    const promise = service.getWeatherData(testLocation);
    httpMock
      .expectOne((r) => r.url === '/api/v1/weather')
      .flush({ data: mockBackendResponse.data, source: 'mock' });

    const { current, forecast } = await promise;

    expect(forecast.days).toEqual([]);
    expect(current.rainProbability).toBeUndefined();
  });

  describe('data source reported by the backend', () => {
    async function load(source: string) {
      const promise = service.getWeatherData(testLocation);
      httpMock
        .expectOne((r) => r.url === '/api/v1/weather')
        .flush({ ...mockBackendResponse, source });
      return promise;
    }

    it('shows mock backend data as demo, not live', async () => {
      await load('mock');

      expect(service.source()).toBe('demo');
    });

    it('shows an error-fallback response as demo', async () => {
      await load('error');

      expect(service.source()).toBe('demo');
    });

    it('shows backend-cached data as cached', async () => {
      await load('cached');

      expect(service.source()).toBe('cache');
    });

    it('does not cache sample data, so the next load still reports demo', async () => {
      await load('mock');
      expect(cacheService.get(testLocation)).toBeNull();

      await load('mock');

      expect(service.source()).toBe('demo');
    });

    it('caches live data', async () => {
      await load('live');

      expect(cacheService.get(testLocation)).not.toBeNull();
    });
  });

  it('should return fresh data from cache without a network call', async () => {
    const weatherData = {
      location: testLocation,
      current: { temp: 25, condition: 'Clear', fetchedAt: Date.now() } as any,
      forecast: { days: [], fetchedAt: Date.now() } as any,
      lastRefreshed: Date.now(),
      isStale: false,
    };
    cacheService.set(testLocation, weatherData);

    const result = await service.getWeatherData(testLocation);

    expect(result).toEqual(weatherData);
    httpMock.expectNone((req) => req.url === '/api/v1/weather');
  });

  it('should fall back to mock data when the backend call fails and there is no cache', async () => {
    const promise = service.getWeatherData(testLocation);

    const req = httpMock.expectOne((r) => r.url === '/api/v1/weather');
    req.error(new ErrorEvent('Network error'));

    const result = await promise;

    expect(result).toBeTruthy();
    expect(result.current).toBeTruthy();
    expect(result.isStale).toBeTrue();
    expect(result.forecast.days).toEqual([]);
    expect(service.source()).toBe('demo');
  });

  it('should fall back to stale cached data when the backend call fails', async () => {
    const weatherData = {
      location: testLocation,
      current: { temp: 25, condition: 'Clear', fetchedAt: Date.now() } as any,
      forecast: { days: [], fetchedAt: Date.now() } as any,
      lastRefreshed: Date.now() - 60 * 60 * 1000,
      isStale: false,
    };
    // Backdate the cache entry past the freshness window so getWeatherData
    // attempts a live fetch instead of returning it directly.
    cacheService.set(testLocation, weatherData);
    spyOn(cacheService, 'isFresh').and.returnValue(false);

    const promise = service.getWeatherData(testLocation);

    const req = httpMock.expectOne((r) => r.url === '/api/v1/weather');
    req.error(new ErrorEvent('Network error'));

    const result = await promise;

    expect(result.isStale).toBeTrue();
    expect(service.source()).toBe('cache');
  });

  it('should refresh current weather', async () => {
    const promise = service.refreshCurrentWeather(testLocation);

    const req = httpMock.expectOne((r) => r.url === '/api/v1/weather');
    req.flush(mockBackendResponse);

    const result = await promise;

    expect(result.temp).toBe(28);
    expect(result.condition).toBe('Clouds');
  });

  it('should rethrow when refreshing current weather fails', async () => {
    const promise = service.refreshCurrentWeather(testLocation);

    const req = httpMock.expectOne((r) => r.url === '/api/v1/weather');
    req.error(new ErrorEvent('Network error'));

    await expectAsync(promise).toBeRejected();
  });

  it('getWeatherAlerts returns no alerts (no alerts endpoint is wired up yet)', async () => {
    const promise = service.getWeatherAlerts(testLocation);

    const req = httpMock.expectOne((r) => r.url === '/api/v1/weather');
    req.flush(mockBackendResponse);

    const alerts = await promise;

    expect(alerts).toEqual([]);
  });

  it('should return empty alerts on error', async () => {
    const promise = service.getWeatherAlerts(testLocation);

    const req = httpMock.expectOne((r) => r.url === '/api/v1/weather');
    req.error(new ErrorEvent('Network error'));

    const alerts = await promise;

    expect(alerts).toEqual([]);
  });

  it('should clear the cache and current weather', () => {
    const weatherData = {
      location: testLocation,
      current: { temp: 25, condition: 'Clear', fetchedAt: Date.now() } as any,
      forecast: { days: [], fetchedAt: Date.now() } as any,
      lastRefreshed: Date.now(),
      isStale: false,
    };
    cacheService.set(testLocation, weatherData);
    expect(cacheService.get(testLocation)).toBeTruthy();

    service.clearCache();

    expect(cacheService.get(testLocation)).toBeNull();
    expect(service.getCachedWeather()).toBeNull();
  });

  it('should return the last fetched weather as cached weather', async () => {
    const weatherData = {
      location: testLocation,
      current: { temp: 25, condition: 'Clear', fetchedAt: Date.now() } as any,
      forecast: { days: [], fetchedAt: Date.now() } as any,
      lastRefreshed: Date.now(),
      isStale: false,
    };
    cacheService.set(testLocation, weatherData);

    await service.getWeatherData(testLocation);

    expect(service.getCachedWeather()).toEqual(weatherData);
  });

  it('should have loading and error signals default to false/null', () => {
    expect(service.isLoading()).toBeFalse();
    expect(service.error()).toBeNull();
  });
});
