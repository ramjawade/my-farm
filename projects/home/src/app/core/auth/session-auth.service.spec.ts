import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { SessionAuthService, isWakingError } from './session-auth.service';

describe('SessionAuthService registration language', () => {
  let service: SessionAuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
      ],
    });
    service = TestBed.inject(SessionAuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const farmer = (language: string | null) => ({
    token: 't',
    farmer: {
      id: 1,
      auth_uid: 'x',
      user_role: 'farmer',
      full_name: 'Ram',
      preferred_language: language,
      created_at: '2026-10-01T00:00:00Z',
      updated_at: '2026-10-01T00:00:00Z',
    },
  });

  async function register(preferredLanguage?: string) {
    const done = service.register({
      phone: '9876543210',
      fullName: 'Ram',
      pin: '1234',
      preferredLanguage,
    });
    const req = http.expectOne((r) => r.url.endsWith('/auth/register'));
    const sent = req.request.body.preferred_language;
    req.flush(farmer(sent));
    const outcome = await done;
    return { sent, outcome };
  }

  it('sends the language the farmer chose before registering', async () => {
    expect((await register('en')).sent).toBe('en');
  });

  it('registers new farmers in Marathi when nothing was chosen', async () => {
    const { sent, outcome } = await register();

    expect(sent).toBe('mr');
    expect(outcome.status === 'ok' && outcome.result.farmer.preferredLanguage).toBe('mr');
  });
});

describe('SessionAuthService waking server', () => {
  let service: SessionAuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
      ],
    });
    service = TestBed.inject(SessionAuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function signInAnswered(status: number) {
    const done = service.createSession('9876543210', '1234');
    const req = http.expectOne((r) => r.url.endsWith('/auth/session'));
    if (status === 0) {
      req.error(new ProgressEvent('error'));
    } else {
      req.flush({}, { status, statusText: 'x' });
    }
    return (await done).status;
  }

  it('reports a network failure and gateway errors as waking', async () => {
    expect(await signInAnswered(0)).toBe('waking');
    expect(await signInAnswered(502)).toBe('waking');
    expect(await signInAnswered(503)).toBe('waking');
    expect(await signInAnswered(504)).toBe('waking');
  });

  it('keeps wrong PIN, no account and other server errors out of waking', async () => {
    expect(await signInAnswered(401)).toBe('wrong-pin');
    expect(await signInAnswered(404)).toBe('no-account');
    expect(await signInAnswered(500)).toBe('unreachable');
  });

  it('reports a waking server during registration too', async () => {
    const done = service.register({ phone: '9876543210', fullName: 'Ram', pin: '1234' });
    http.expectOne((r) => r.url.endsWith('/auth/register')).error(new ProgressEvent('error'));
    expect((await done).status).toBe('waking');
  });

  it('isWakingError ignores anything that is not an HTTP error', () => {
    expect(isWakingError(new Error('boom'))).toBeFalse();
    expect(isWakingError(new HttpErrorResponse({ status: 503 }))).toBeTrue();
    expect(isWakingError(new HttpErrorResponse({ status: 422 }))).toBeFalse();
  });
});
