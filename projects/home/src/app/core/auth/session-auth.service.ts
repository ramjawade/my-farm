import { DEFAULT_LANGUAGE } from '../i18n/app-language';
import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { HttpService } from '../http/http.service';
import { roleLabel } from '../api/farmer-profile-api.service';
import { FarmerRegistrationData } from '../../features/farmer-registration/farmer-registration.models';
import {
  FarmerResponse,
  RegisterRequest as RegisterBody,
  SessionRequest,
  SessionResponse,
} from '../api/contracts';

export interface SessionResult {
  token: string;
  farmer: FarmerRegistrationData;
}

/** Outcome of a sign-in attempt (issue #50). `waking` and `unreachable` are
 * failures to talk to the server — never treated as "new user". `waking` is
 * worth retrying (see `isWakingError`); `unreachable` is any other failure. */
export type SessionOutcome =
  | { status: 'ok'; result: SessionResult }
  | { status: 'no-account' }
  | { status: 'wrong-pin' }
  | { status: 'locked' }
  | { status: 'waking' }
  | { status: 'unreachable' };

/** Outcome of a registration attempt. */
export type RegisterOutcome =
  | { status: 'ok'; result: SessionResult }
  | { status: 'phone-taken' }
  | { status: 'waking' }
  | { status: 'unreachable' };

/** HTTP statuses a sleeping free-tier server answers with while it starts up. */
const WAKING_STATUSES: ReadonlySet<number> = new Set([0, 502, 503, 504]);

/**
 * True for a failure that a server waking from sleep produces: no response at
 * all (status 0, which is also what the browser reports when the host's
 * "waking up" reply is blocked) or a gateway error. Retrying these is safe and
 * usually succeeds within a minute; any other error is not retried.
 */
export function isWakingError(err: unknown): boolean {
  return err instanceof HttpErrorResponse && WAKING_STATUSES.has(err.status);
}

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
 * to prove ownership on merge). A network failure returns `waking` (the
 * login screen retries it for about a minute) or `unreachable` (it asks the
 * user to retry) — it never falls through to creating a local account.
 */
@Injectable({ providedIn: 'root' })
export class SessionAuthService {
  private readonly httpService = inject(HttpService);

  /** Exchange phone + PIN for a session. The backend's status code maps
   * straight to the outcome — `404 -> no-account`, `401 -> wrong-pin`, `429 -> locked` — so
   * there is no separate "does this phone exist" pre-check. */
  async createSession(phone: string, pin: string): Promise<SessionOutcome> {
    try {
      const body: SessionRequest = { phone, pin };
      const resp = await this.httpService.post<SessionResponse>('/auth/session', body);
      return { status: 'ok', result: { token: resp.token, farmer: mapFarmer(resp.farmer) } };
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 404) return { status: 'no-account' };
        if (err.status === 401) return { status: 'wrong-pin' };
        if (err.status === 429) return { status: 'locked' };
      }
      return { status: isWakingError(err) ? 'waking' : 'unreachable' };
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
      return { status: isWakingError(err) ? 'waking' : 'unreachable' };
    }
  }
}
