import { mapOpenMeteo, OpenMeteoResponse, roundCoordinate } from './open-meteo';

describe('open-meteo mapping', () => {
  const payload: OpenMeteoResponse = {
    current: {
      temperature_2m: 20,
      apparent_temperature: 20,
      relative_humidity_2m: 50,
      surface_pressure: 1000,
      weather_code: 42,
      is_day: 0,
      precipitation: 1.5,
      wind_speed_10m: 0,
      wind_direction_10m: 0,
    },
    daily: {
      time: [0, 86400],
      weather_code: [null, 95],
      temperature_2m_max: [null, 30],
      temperature_2m_min: [null, 20],
      precipitation_probability_max: [null, null],
      precipitation_sum: [null, null],
      uv_index_max: [null, null],
      sunrise: [null, null],
      sunset: [null, null],
    },
  };

  it('rounds to a 0.1° cell', () => {
    expect(roundCoordinate(18.98712)).toBe(19);
    expect(roundCoordinate(76.74356)).toBe(76.7);
  });

  it('reads an unknown code as cloudy, at night', () => {
    const { current } = mapOpenMeteo(payload);

    expect(current.condition).toBe('Clouds');
    expect(current.conditionCode).toBe('03n');
    expect(current.rainfall).toBe(1.5);
  });

  it('skips a day without temperatures and leaves missing values out', () => {
    const { days } = mapOpenMeteo(payload);

    expect(days.length).toBe(1);
    expect(days[0].condition).toBe('Thunderstorm');
    expect(days[0].rainProbability).toBeUndefined();
    expect(days[0].sunrise).toBeUndefined();
  });
});
