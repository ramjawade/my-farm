import { provideTranslateService } from '@ngx-translate/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SunPathComponent } from './sun-path.component';

describe('SunPathComponent', () => {
  let component: SunPathComponent;
  let fixture: ComponentFixture<SunPathComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SunPathComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(SunPathComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a dash, not a fixed time, when sunrise and sunset are unknown', () => {
    const times = fixture.nativeElement.querySelectorAll('.time-val');
    expect([...times].map((t: Element) => t.textContent?.trim())).toEqual(['—', '—']);
  });

  it('shows the sunrise it is given', () => {
    fixture.componentRef.setInput('sunrise', new Date(2026, 6, 1, 6, 12).getTime());
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.time-val').textContent).toContain('6:12');
  });
});
