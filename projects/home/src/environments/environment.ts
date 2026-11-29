/**
 * Development environment. `environment.prod.ts` replaces this in production
 * builds (see angular.json fileReplacements); CI stamps the placeholders.
 */
export const environment = {
  production: false,
  appVersion: '0.1.0',
  buildStamp: 'dev',
  openWeatherApiKey: '',
  apiBaseUrl: '/api/v1',
  /** Public help line shown on Privacy and terms. A visible placeholder in development. */
  supportPhone: '+91 00000 00000',
};
