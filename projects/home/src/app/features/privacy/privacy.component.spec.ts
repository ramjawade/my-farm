import { Location } from '@angular/common';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth/auth.service';
import { PrivacyComponent } from './privacy.component';

describe('PrivacyComponent', () => {
  function render(options: { signedIn?: boolean; navigationId?: number } = {}) {
    const location = jasmine.createSpyObj<Location>('Location', ['getState', 'back']);
    location.getState.and.returnValue({ navigationId: options.navigationId ?? 1 });
    TestBed.configureTestingModule({
      imports: [PrivacyComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService(),
        { provide: AuthService, useValue: { isLoggedIn: signal(options.signedIn ?? false) } },
        { provide: Location, useValue: location },
      ],
    });
    const navigateByUrl = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    const fixture = TestBed.createComponent(PrivacyComponent);
    fixture.detectChanges();
    return { el: fixture.nativeElement as HTMLElement, location, navigateByUrl };
  }

  it('shows the six questions with only the first open', () => {
    const { el } = render();
    const items = Array.from(el.querySelectorAll('details'));

    expect(items.length).toBe(6);
    expect(items.map((d) => d.open)).toEqual([true, false, false, false, false, false]);
    expect(el.querySelector('h1')?.textContent).toContain('privacy.title');
  });

  it('opens another question without closing the first', () => {
    const { el } = render();
    const items = Array.from(el.querySelectorAll('details'));

    items[2].querySelector('summary')!.click();

    expect(items.map((d) => d.open)).toEqual([true, false, true, false, false, false]);
  });

  it('makes each question a summary control at least 44 px tall', () => {
    const { el } = render();
    const summary = el.querySelector('summary')!;

    expect(getComputedStyle(summary).minHeight).toBe('44px');
  });

  it('builds the Call and WhatsApp links from the configured number', () => {
    const { el } = render();
    const [call, whatsApp] = Array.from(el.querySelectorAll<HTMLAnchorElement>('a.btn'));
    const digits = environment.supportPhone.replace(/\D/g, '');

    expect(call.getAttribute('href')).toBe(
      `tel:${environment.supportPhone.replace(/[^\d+]/g, '')}`,
    );
    expect(whatsApp.getAttribute('href')).toBe(`https://wa.me/${digits}`);
    expect(el.textContent).toContain(environment.supportPhone);
  });

  it('hides the help bar when no support number is configured', () => {
    const configured = environment.supportPhone;
    environment.supportPhone = '';
    try {
      const { el } = render();

      expect(el.querySelector('.sticky-bottom')).toBeNull();
      expect(el.querySelectorAll('a.btn').length).toBe(0);
    } finally {
      environment.supportPhone = configured;
    }
  });

  it('keeps the help bar at the bottom of the page', () => {
    const { el } = render();

    expect(el.querySelector('.sticky-bottom')?.textContent).toContain('privacy.helpLabel');
  });

  describe('signed out', () => {
    it('goes back to the previous screen when the page was opened from the app', () => {
      const { el, location, navigateByUrl } = render({ navigationId: 3 });

      el.querySelector<HTMLButtonElement>('button.btn-link')!.click();

      expect(location.back).toHaveBeenCalled();
      expect(navigateByUrl).not.toHaveBeenCalled();
    });

    it('goes to sign-in when the page was opened directly', () => {
      const { el, location, navigateByUrl } = render({ navigationId: 1 });

      el.querySelector<HTMLButtonElement>('button.btn-link')!.click();

      expect(navigateByUrl).toHaveBeenCalledWith('/login');
      expect(location.back).not.toHaveBeenCalled();
    });
  });

  it('leaves Back to the shell header when signed in', () => {
    const { el } = render({ signedIn: true });

    expect(el.querySelector('button.btn-link')).toBeNull();
  });
});
