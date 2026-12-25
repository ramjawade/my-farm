import { DEFAULT_LANGUAGE } from '../i18n/app-language';
import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { HttpService } from '../http/http.service';
import { roleLabel } from '../api/farmer-profile-api.service';
import { FarmerRegistrationData } from '../../features/farmer-registration/farmer-registration.models';
import {
  FarmerResponse,
  RegisterRequest as RegisterBody,
  SessionRequest,
  SessionResponse,
} from '../api/contracts';

/** How long one sign-in try may go without a reply before it is dropped and tried again. */
export const WAKE_ATTEMPT_MS = 90_000;
/** Pauses between tries; the last one repeats until the server answers. */
export const WAKE_RETRY_DELAYS_MS: readonly number[] = [2_000, 4_000, 8_000];

/** What a sleeping or starting server looks like from the browser: no answer at all
 * (status 0, which is also how an error page without CORS headers shows up) or a
 * gateway error from the host while the app boots. Any other answer is real. */
function isWaking(err: unknown): boolean {
  return (
    err instanceof HttpErrorResponse &&
    (err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504)
  );
}

/** Waits `ms`, or less if `signal` aborts first. */
const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener('abort', done);
  });

export interface SessionResult {
  token: string;
  farmer: FarmerRegistrationData;
}

/** Outcome of a sign-in attempt (issue #50). `unreachable` is a real
 * network failure — never treated as "new user". */
export type SessionOutcome =
  | { status: 'ok'; result: SessionResult }
  | { status: 'no-account' }
  | { status: 'wrong-pin' }
  | { status: 'locked' }
  | { status: 'unreachable' }
  | { status: 'cancelled' };

/** Outcome of a registration attempt. */
export type RegisterOutcome =
  { status: 'ok'; result: SessionResult } | { status: 'phone-taken' } | { status: 'unreachable' };

/** App-facing input to `register()` (camelCase); mapped to the wire
 * `RegisterBody` from the API contracts before the request goes out. */
export interface RegisterRequest {
  phone: string;
  fullName: string;
  pin: string;
  preferredLanguage?: string;
}

function mapFarmer(f: FarmerResponse): FarmerRegistrationData {
  return {
    id: f.id,
    fullName: f.full_name ?? '',
    phone: f.phone ?? '',
    email: f.email ?? undefined,
    preferredLanguage: f.preferred_language ?? DEFAULT_LANGUAGE,
    userRole: roleLabel(f.user_role),
    // The backend Farmer row has no farm-setup fields — Farm is a separate
    // entity — so these stay at their empty defaults, exactly as
    // FarmerProfileApiService.mapFromBackendFarmer does.
    farmName: '',
    farmArea: 0,
    farmAreaUnit: 'acres',
    primaryCrops: [],
    waterSource: '',
    irrigationType: '',
    farmingMethod: '',
    locationType: 'skipped',
    location: null,
    createdAt: new Date(f.created_at).getTime(),
  };
}

/**
 * The backend PIN auth endpoints (issues #45, #50).
 *
 * **Auth is online-only.** The raw PIN crosses the wire over TLS; the
 * backend stores only a salted hash and returns a short-lived session JWT
 * that `AuthService` attaches to every API request. There is deliberately
 * no offline path: an identity can't be minted offline and reconciled
 * later (phone uniqueness and the JWT are server-only, and there's no OTP
 * to prove ownership on merge). A network failure returns `unreachable`
 * and the login screen asks the user to retry — it never falls through to
 * creating a local account.
 */
@Injectable({ providedIn: 'root' })
export class SessionAuthService {
  private readonly httpService = inject(HttpService);

  /** Exchange phone + PIN for a session. The backend's status code maps
   * straight to the outcome — `404 -> no-account`, `401 -> wrong-pin`, `429 -> locked` — so
   * there is no separate "does this phone exist" pre-check.
   *
   * The free Render server sleeps when idle, so the first sign-in of the day can hit it
   * while it starts. Only those failures (see `isWaking`) are tried again, with a pause
   * between tries, with no overall time limit: the call waits until the server answers. A
   * try with no reply after `WAKE_ATTEMPT_MS` is dropped and tried again, so a dead
   * connection cannot hang the call. A wrong PIN, a lock or any other answer from the
   * server is never retried.
   *
   * Aborting `signal` cancels the request in flight, stops the retries and ends the call
   * as `cancelled`. */
  async createSession(phone: string, pin: string, signal?: AbortSignal): Promise<SessionOutcome> {
    const body: SessionRequest = { phone, pin };
    for (let attempt = 0; ; attempt++) {
      if (signal?.aborted) return { status: 'cancelled' };
      try {
        const resp = await this.httpService.post<SessionResponse>('/auth/session', body, {
          showLoader: false,
          errorToast: false,
          timeoutMs: WAKE_ATTEMPT_MS,
          signal,
        });
        return { status: 'ok', result: { token: resp.token, farmer: mapFarmer(resp.farmer) } };
      } catch (err) {
        if (signal?.aborted) return { status: 'cancelled' };
        if (err instanceof HttpErrorResponse) {
          if (err.status === 404) return { status: 'no-account' };
          if (err.status === 401) return { status: 'wrong-pin' };
          if (err.status === 429) return { status: 'locked' };
        }
        if (!isWaking(err) && !(err instanceof TimeoutError)) return { status: 'unreachable' };
        const pause = WAKE_RETRY_DELAYS_MS[Math.min(attempt, WAKE_RETRY_DELAYS_MS.length - 1)];
        await sleep(pause, signal);
      }
    }
  }

  /** Create a PIN account and return its session. */
  async register(req: RegisterRequest): Promise<RegisterOutcome> {
    try {
      const body: RegisterBody = {
        phone: req.phone,
        full_name: req.fullName,
        pin: req.pin,
        preferred_language: req.preferredLanguage ?? DEFAULT_LANGUAGE,
      };
      const resp = await this.httpService.post<SessionResponse>('/auth/register', body);
      return { status: 'ok', result: { token: resp.token, farmer: mapFarmer(resp.farmer) } };
    } catch (err) {
      if (err instanceof HttpErrorResponse && err.status === 409) {
        return { status: 'phone-taken' };
      }
      return { status: 'unreachable' };
    }
  }
}
