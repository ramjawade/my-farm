import { I18n } from '../i18n/i18n.service';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom, fromEvent, takeUntil, timeout } from 'rxjs';
import { EnvironmentService } from '../services/environment.service';
import { LoaderService, ToastService } from 'shared';

/** Per-request options. The chat shows its own typing dots, so it turns the app-wide loader off. */
export interface RequestOptions {
  showLoader?: boolean;
  /** Skip the "server unreachable" toast. For callers that retry or show their own message. */
  errorToast?: boolean;
  /** Give up after this many milliseconds; the request then rejects with rxjs `TimeoutError`. */
  timeoutMs?: number;
  /** Aborting cancels the request in flight; it then rejects with rxjs `EmptyError`. */
  signal?: AbortSignal;
}

/**
 * Single entry point for backend HTTP calls. Every API-facing service
 * (the per-domain `*ApiService`s, `ReferenceDataService`, `SessionAuthService`,
 * `WeatherService`) goes through this instead of injecting `HttpClient`
 * directly, so the API host and the bearer token are set in exactly one
 * place — nothing else should read `EnvironmentService.getApiUrl()` or
 * hold its own auth token.
 */
@Injectable({ providedIn: 'root' })
export class HttpService {
  private readonly i18n = inject(I18n);
  private readonly http = inject(HttpClient);
  private readonly envService = inject(EnvironmentService);
  private readonly toast = inject(ToastService);
  private readonly loader = inject(LoaderService);

  private token: string | null = null;

  /** Set (or, with `null`, clear) the bearer token sent with every request. */
  setAuthToken(token: string | null): void {
    this.token = token;
  }

  private url(path: string): string {
    return `${this.envService.getApiUrl()}${path}`;
  }

  private headers(): HttpHeaders {
    const headers: Record<string, string> = {};
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return new HttpHeaders(headers);
  }

  get<T>(path: string, params?: Record<string, string>, options?: RequestOptions): Promise<T> {
    return this.withLoader(
      this.withErrorToast(
        firstValueFrom(
          this.http.get<T>(this.url(path), {
            headers: this.headers(),
            params: params ? new HttpParams({ fromObject: params }) : undefined,
          }),
        ),
      ),
      options,
    );
  }

  post<T>(path: string, body: unknown, options?: RequestOptions): Promise<T> {
    const request = firstValueFrom(
      this.withAbort(
        this.withTimeout(
          this.http.post<T>(this.url(path), body, { headers: this.headers() }),
          options,
        ),
        options,
      ),
    );
    return this.withLoader(
      options?.errorToast === false ? request : this.withErrorToast(request),
      options,
    );
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.withLoader(
      this.withErrorToast(
        firstValueFrom(this.http.put<T>(this.url(path), body, { headers: this.headers() })),
      ),
    );
  }

  patch<T>(path: string, body: unknown): Promise<T> {
    return this.withLoader(
      this.withErrorToast(
        firstValueFrom(this.http.patch<T>(this.url(path), body, { headers: this.headers() })),
      ),
    );
  }

  delete<T>(path: string, options?: RequestOptions): Promise<T> {
    return this.withLoader(
      this.withErrorToast(
        firstValueFrom(this.http.delete<T>(this.url(path), { headers: this.headers() })),
      ),
      options,
    );
  }

  private withTimeout<T>(request: Observable<T>, options?: RequestOptions): Observable<T> {
    return options?.timeoutMs ? request.pipe(timeout(options.timeoutMs)) : request;
  }

  private withAbort<T>(request: Observable<T>, options?: RequestOptions): Observable<T> {
    return options?.signal ? request.pipe(takeUntil(fromEvent(options.signal, 'abort'))) : request;
  }

  /** Shows the app-wide loader for the duration of one request, unless `showLoader` is false. */
  private async withLoader<T>(request: Promise<T>, options?: RequestOptions): Promise<T> {
    if (options?.showLoader === false) return request;
    const id = this.loader.show();
    try {
      return await request;
    } finally {
      this.loader.hide(id);
    }
  }

  /**
   * Surface a toast for failures the user has no other way of noticing --
   * network errors and 5xx responses (e.g. a Render free-tier cold-start
   * timeout) -- without changing behavior otherwise: the original error is
   * always rethrown so existing call-site catch blocks (which mostly
   * degrade to an empty list) run exactly as before. Ordinary 4xx responses
   * (401 during session checks, 404 "not registered" probes, etc.) are left
   * alone -- those are expected outcomes their own call sites already
   * handle, not silent failures.
   */
  private async withErrorToast<T>(request: Promise<T>): Promise<T> {
    try {
      return await request;
    } catch (error) {
      if (error instanceof HttpErrorResponse && (error.status === 0 || error.status >= 500)) {
        this.toast.error(this.i18n.t('common.serverUnreachable'));
      }
      throw error;
    }
  }
}
