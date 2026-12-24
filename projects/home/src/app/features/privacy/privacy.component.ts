import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { AuthService } from '../../core/auth/auth.service';
import { environment } from '../../../environments/environment';

/** The six questions, in order. Keys live under `privacy.q.*` and `privacy.a.*`. */
const QUESTIONS = ['keep', 'who', 'retention', 'delete', 'trust', 'pin'] as const;

/**
 * Privacy and terms: what the app keeps, who sees it and how to reach a person. Opens without
 * signing in. Signed in, the shell's header carries Back (route `data.parent`); signed out
 * there is no shell, so the page draws its own Back.
 */
@Component({
  selector: 'app-privacy',
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    summary {
      list-style: none;
      cursor: pointer;
      min-height: 44px;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    details[open] .privacy__chevron {
      transform: rotate(180deg);
    }
    .privacy__chevron {
      transition: transform 0.2s ease-out;
    }
    @media (prefers-reduced-motion: reduce) {
      .privacy__chevron {
        transition: none;
      }
    }
  `,
  template: `
    <div class="mf-page-container">
      @if (!signedIn()) {
        <button type="button" class="btn btn-link px-0 mb-2" (click)="back()">
          <i class="bi bi-chevron-left" aria-hidden="true"></i>
          {{ 'privacy.back' | translate }}
        </button>
      }
      <h1 class="h3 mb-1">{{ 'privacy.title' | translate }}</h1>
      <p class="text-body-secondary mb-1">{{ 'privacy.subtitle' | translate }}</p>
      <p class="small text-body-secondary mb-3">{{ 'privacy.updated' | translate }}</p>

      @for (id of questions; track id; let first = $first) {
        <details class="card mb-2" [open]="first">
          <summary
            class="d-flex justify-content-between align-items-center gap-3 px-3 py-2 fw-semibold"
          >
            <span>{{ 'privacy.q.' + id | translate }}</span>
            <i
              class="bi bi-chevron-down privacy__chevron text-body-secondary"
              aria-hidden="true"
            ></i>
          </summary>
          <p class="px-3 pb-3 mb-0 text-body-secondary">{{ 'privacy.a.' + id | translate }}</p>
        </details>
      }

      @if (phone) {
        <div class="sticky-bottom bg-body border-top mt-3 pt-2 pb-2">
          <p class="small text-body-secondary text-center mb-2">
            <span>{{ 'privacy.helpLabel' | translate }}</span> ·
            <strong class="text-body">{{ phone }}</strong>
          </p>
          <div class="d-flex gap-2">
            <a class="btn btn-lg btn-primary flex-fill" [href]="telHref()">
              {{ 'privacy.call' | translate }}
            </a>
            <a
              class="btn btn-lg btn-outline-secondary flex-fill"
              [href]="whatsAppHref()"
              target="_blank"
              rel="noopener"
            >
              {{ 'privacy.whatsapp' | translate }}
            </a>
          </div>
        </div>
      }
    </div>
  `,
})
export class PrivacyComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  protected readonly questions = QUESTIONS;
  protected readonly phone = environment.supportPhone;
  protected readonly signedIn = this.auth.isLoggedIn;

  /** Digits only, with a leading + kept, for the dialler. */
  protected readonly telHref = computed(
    () => `tel:${environment.supportPhone.replace(/[^\d+]/g, '')}`,
  );

  /** wa.me wants digits only with the country code; a bare 10-digit number is Indian. */
  protected readonly whatsAppHref = computed(() => {
    const digits = environment.supportPhone.replace(/\D/g, '');
    return `https://wa.me/${digits.length === 10 ? '91' + digits : digits}`;
  });

  /** Back to the screen that opened this page; a direct visit goes to sign-in. */
  protected back(): void {
    const navigationId =
      (this.location.getState() as { navigationId?: number } | null)?.navigationId ?? 0;
    if (navigationId > 1) {
      this.location.back();
    } else {
      void this.router.navigateByUrl('/login');
    }
  }
}
