import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';

import { SessionAuthService, WAKE_BUDGET_MS } from './session-auth.service';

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

describe('SessionAuthService sign-in while the server wakes', () => {
  let service: SessionAuthService;
  let http: HttpTestingController;

  const ok = {
    token: 't',
    farmer: {
      id: 1,
      auth_uid: 'x',
      user_role: 'farmer',
      full_name: 'Ram',
      preferred_language: 'mr',
      created_at: '2026-10-01T00:00:00Z',
      updated_at: '2026-10-01T00:00:00Z',
    },
  };

  beforeEach(() => {
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2026-12-24T06:00:00Z'));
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

  afterEach(() => {
    http.verify();
    jasmine.clock().uninstall();
  });

  const pending = () => http.match((r) => r.url.endsWith('/auth/session'));
  /** Let the awaited rejection reach the retry loop and its pause start. */
  const settle = async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  };
  const wait = async (ms: number) => {
    jasmine.clock().tick(ms);
    await settle();
  };

  async function failWith(status: number) {
    const [req] = pending();
    if (status === 0) req.error(new ProgressEvent('error'));
    else req.flush('', { status, statusText: 'x' });
    await settle();
  }

  it('tries again after a network error and a gateway error, then signs in', async () => {
    const done = service.createSession('9822012345', '1234');
    await failWith(0);
    await wait(2_000);
    await failWith(502);
    await wait(4_000);
    const [req] = pending();
    req.flush(ok);

    const outcome = await done;
    expect(outcome.status).toBe('ok');
  });

  for (const status of [503, 504]) {
    it(`treats ${status} as the server starting`, async () => {
      const done = service.createSession('9822012345', '1234');
      await failWith(status);
      await wait(2_000);
      pending()[0].flush(ok);
      expect((await done).status).toBe('ok');
    });
  }

  it('never retries a wrong PIN, a missing account or a lock', async () => {
    const cases: [number, string][] = [
      [401, 'wrong-pin'],
      [404, 'no-account'],
      [429, 'locked'],
    ];
    for (const [status, expected] of cases) {
      const done = service.createSession('9822012345', '1234');
      await failWith(status);
      expect((await done).status).toBe(expected);
      expect(pending().length).toBe(0);
    }
  });

  it('does not retry an ordinary server error', async () => {
    const done = service.createSession('9822012345', '1234');
    await failWith(500);
    expect((await done).status).toBe('unreachable');
    expect(pending().length).toBe(0);
  });

  it('gives up as unreachable once about a minute has passed', async () => {
    const done = service.createSession('9822012345', '1234');
    let tries = 0;
    let result: string | undefined;
    void done.then((o) => (result = o.status));
    for (let second = 0; result === undefined && second < 120; second++) {
      const reqs = pending();
      if (reqs.length) {
        tries++;
        reqs[0].error(new ProgressEvent('error'));
      }
      await settle();
      await wait(1_000);
    }

    expect(result).toBe('unreachable');
    expect(tries).toBeGreaterThan(3);
    expect(Date.now() - new Date('2026-12-24T06:00:00Z').getTime()).toBeLessThanOrEqual(
      WAKE_BUDGET_MS,
    );
  });

  it('stops a request that hangs past the minute', async () => {
    const done = service.createSession('9822012345', '1234');
    let result: string | undefined;
    void done.then((o) => (result = o.status));
    await wait(WAKE_BUDGET_MS);

    expect(result).toBe('unreachable');
    expect(pending()[0]?.cancelled ?? true).toBeTrue();
  });
});
