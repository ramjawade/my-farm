import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WeatherService } from './weather.service';
import { AuthService } from '../auth/auth.service';
import { WeatherCacheService } from './weather-cache.service';
import { WeatherLocation } from './weather.models';
import { OPEN_METEO_URL, OpenMeteoResponse } from './open-meteo';

describe('WeatherService', () => {
  let service: WeatherService;
  let httpMock: HttpTestingController;
  let cacheService: WeatherCacheService;

  const testLocation: WeatherLocation = { lat: 19.1136, lng: 79.0882, name: 'Nashik' };

  /** Unix seconds of 1 July 2026, 00:00 in India (UTC+5:30). */
  const JULY_1 = Date.UTC(2026, 5, 30, 18, 30) / 1000;
  const week = <T>(value: (i: number) => T): T[] => Array.from({ length: 7 }, (_, i) => value(i));

  const mockResponse: OpenMeteoResponse = {
    utc_offset_seconds: 19800,
    current: {
      temperature_2m: 27.6,
      apparent_temperature: 31.2,
      relative_humidity_2m: 68,
      surface_pressure: 1013,
      weather_code: 2,
      is_day: 1,
      precipitation: 0,
      wind_speed_10m: 3.9,
      wind_direction_10m: 290,
    },
    daily: {
      time: week((i) => JULY_1 + i * 86400),
      weather_code: week(() => 63),
      temperature_2m_max: week((i) => 30 + i),
      temperature_2m_min: week(() => 22),
      precipitation_probability_max: week((i) => 10 * i + 5),
      precipitation_sum: week(() => 4),
      uv_index_max: week(() => 7),
      sunrise: week(() => 1782865800),
      sunset: week(() => 1782912600),
    },
  };

  const isOpenMeteo = (r: { url: string }) => r.url === OPEN_METEO_URL;
  const answer = () => httpMock.expectOne(isOpenMeteo).flush(mockResponse);
  const fail = () => httpMock.expectOne(isOpenMeteo).error(new ProgressEvent('error'));
  const cell = { lat: 19.1, lng: 79.1 };
  const cachedData = () => ({
    location: testLocation,
    current: { temp: 25, condition: 'Clear', fetchedAt: Date.now() } as any,
    forecast: { days: [], fetchedAt: Date.now() } as any,
    lastRefreshed: Date.now(),
    isStale: false,
  });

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

  it('asks Open-Meteo directly for the 0.1° cell, with no token or farmer detail', async () => {
    const promise = service.getWeatherData(testLocation);

    const req = httpMock.expectOne(isOpenMeteo);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.keys()).toEqual([]);
    expect(req.request.params.get('latitude')).toBe('19.1');
    expect(req.request.params.get('longitude')).toBe('79.1');
    expect(req.request.params.get('forecast_days')).toBe('7');
    expect(req.request.params.get('timeformat')).toBe('unixtime');
    expect(req.request.urlWithParams).not.toContain('Nashik');
    req.flush(mockResponse);

    const result = await promise;

    expect(result.location).toEqual(testLocation);
    expect(result.current.temp).toBe(28);
    expect(result.current.condition).toBe('Partly cloudy');
    expect(result.current.conditionCode).toBe('02d');
    expect(result.current.windSpeed).toBe(14);
    expect(result.isStale).toBeFalse();
    expect(service.source()).toBe('live');
  });

  it('maps the real forecast days, rain chance, sunrise and sunset', async () => {
    const promise = service.getWeatherData(testLocation);
    answer();

    const { current, forecast } = await promise;

    expect(forecast.days.map((d) => d.tempMax)).toEqual([30, 31, 32, 33, 34, 35, 36]);
    expect(forecast.days[0].date).toBe(new Date(2026, 6, 1).getTime());
    expect(forecast.days[0].conditionCode).toBe('10d');
    expect(current.rainProbability).toBe(5);
    expect(current.sunrise).toBe(1782865800000);
    expect(current.rainfall).toBeUndefined();
  });

  it('serves a nearby land in the same cell from the cache, under its own location', async () => {
    const first = service.getWeatherData(testLocation);
    answer();
    await first;

    const near = { lat: 19.14, lng: 79.12, name: 'Next field' };
    const result = await service.getWeatherData(near);

    httpMock.expectNone(isOpenMeteo);
    expect(result.location).toEqual(near);
    expect(service.source()).toBe('cache');
  });

  it('shows sample data when rate-limited with no cache, and does not cache it', async () => {
    const promise = service.getWeatherData(testLocation);
    httpMock
      .expectOne(isOpenMeteo)
      .flush('Too Many Requests', { status: 429, statusText: 'Too Many Requests' });

    const result = await promise;

    expect(result.isStale).toBeTrue();
    expect(result.forecast.days).toEqual([]);
    expect(service.source()).toBe('demo');
    expect(cacheService.get(cell)).toBeNull();
  });

  it('shows sample data when the answer is not a forecast', async () => {
    const promise = service.getWeatherData(testLocation);
    httpMock.expectOne(isOpenMeteo).flush({ error: true });

    await promise;

    expect(service.source()).toBe('demo');
  });

  it('should return fresh data from cache without a network call', async () => {
    const weatherData = cachedData();
    cacheService.set(cell, weatherData);

    const result = await service.getWeatherData(testLocation);

    expect(result).toEqual(weatherData);
    expect(service.getCachedWeather()).toEqual(weatherData);
    httpMock.expectNone(isOpenMeteo);
  });

  it('should fall back to stale cached data when the fetch fails', async () => {
    cacheService.set(cell, cachedData());
    spyOn(cacheService, 'isFresh').and.returnValue(false);

    const promise = service.getWeatherData(testLocation);
    fail();

    const result = await promise;

    expect(result.isStale).toBeTrue();
    expect(result.current.temp).toBe(25);
    expect(service.source()).toBe('cache');
  });

  it('should refresh current weather', async () => {
    const promise = service.refreshCurrentWeather(testLocation);
    answer();

    expect((await promise).temp).toBe(28);
  });

  it('should rethrow when refreshing current weather fails', async () => {
    const promise = service.refreshCurrentWeather(testLocation);
    fail();

    await expectAsync(promise).toBeRejected();
  });

  it('getWeatherAlerts returns no alerts without a request', async () => {
    expect(await service.getWeatherAlerts(testLocation)).toEqual([]);
    httpMock.expectNone(isOpenMeteo);
  });

  it('should clear the cache and current weather', () => {
    cacheService.set(cell, cachedData());

    service.clearCache();

    expect(cacheService.get(cell)).toBeNull();
    expect(service.getCachedWeather()).toBeNull();
  });

  it('should have loading and error signals default to false/null', () => {
    expect(service.isLoading()).toBeFalse();
    expect(service.error()).toBeNull();
  });
});
