/** Translation key for a weather condition shown to the farmer. */
const BY_WORD: Record<string, string> = {
  clear: 'clear',
  sunny: 'clear',
  clouds: 'clouds',
  cloudy: 'clouds',
  'partly cloudy': 'partlyCloudy',
  rain: 'rain',
  rainy: 'rain',
  drizzle: 'drizzle',
  thunderstorm: 'thunderstorm',
  stormy: 'thunderstorm',
  snow: 'snow',
  mist: 'mist',
  fog: 'mist',
  haze: 'mist',
  smoke: 'mist',
};

const BY_ICON: Record<string, string> = {
  '01': 'clear',
  '02': 'partlyCloudy',
  '03': 'clouds',
  '04': 'clouds',
  '09': 'drizzle',
  '10': 'rain',
  '11': 'thunderstorm',
  '13': 'snow',
  '50': 'mist',
};

/**
 * Maps the provider's condition word (OpenWeather `main`, or the sample-data label) and
 * its icon code to a `weather.condition.*` translation key. An icon code such as `02d`
 * decides first, then the word; anything unknown reads as a plain "Weather" label, never
 * a raw provider word.
 */
export function weatherConditionKey(
  condition?: string | null,
  conditionCode?: string | null,
): string {
  const byIcon = BY_ICON[(conditionCode ?? '').slice(0, 2)];
  const key = byIcon ?? BY_WORD[(condition ?? '').trim().toLowerCase()] ?? 'other';
  return `weather.condition.${key}`;
}
