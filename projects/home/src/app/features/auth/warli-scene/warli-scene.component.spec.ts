import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WarliSceneComponent } from './warli-scene.component';

function render(compact: boolean): SVGSVGElement {
  const fixture = TestBed.createComponent(WarliSceneComponent);
  fixture.componentRef.setInput('compact', compact);
  fixture.detectChanges();
  return fixture.nativeElement.querySelector('svg');
}

const ids = (svg: SVGSVGElement) => Array.from(svg.querySelectorAll('[id]'), (el) => el.id);

describe('WarliSceneComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  it('gives the phone and wide copies their own ids', () => {
    const phone = ids(render(true));
    const wide = ids(render(false));

    expect(phone.length).toBe(4);
    expect(wide.filter((id) => phone.includes(id))).toEqual([]);
  });

  it('points every reference at its own copy', () => {
    for (const svg of [render(true), render(false)]) {
      const refs = Array.from(svg.querySelectorAll('[fill^="url("], use'), (el) =>
        (el.getAttribute('href') ?? el.getAttribute('fill')!).replace(/^(url\()?#|\)$/g, ''),
      );

      expect(refs.length).toBe(6);
      refs.forEach((ref) => expect(ids(svg)).toContain(ref));
    }
  });
});
