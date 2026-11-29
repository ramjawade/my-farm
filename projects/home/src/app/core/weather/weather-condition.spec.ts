import { weatherConditionKey } from './weather-condition';

describe('weatherConditionKey', () => {
  it('prefers the icon code', () => {
    expect(weatherConditionKey('Clouds', '02d')).toBe('weather.condition.partlyCloudy');
    expect(weatherConditionKey('Rain', '11n')).toBe('weather.condition.thunderstorm');
  });

  it('falls back to the provider and sample words', () => {
    expect(weatherConditionKey('Clouds')).toBe('weather.condition.clouds');
    expect(weatherConditionKey('Rainy')).toBe('weather.condition.rain');
    expect(weatherConditionKey(' Partly Cloudy ')).toBe('weather.condition.partlyCloudy');
    expect(weatherConditionKey('Haze', 'unknown')).toBe('weather.condition.mist');
  });

  it('reads an unknown condition as a plain weather label', () => {
    expect(weatherConditionKey('Tornado', 'unknown')).toBe('weather.condition.other');
    expect(weatherConditionKey(undefined, undefined)).toBe('weather.condition.other');
  });
});
