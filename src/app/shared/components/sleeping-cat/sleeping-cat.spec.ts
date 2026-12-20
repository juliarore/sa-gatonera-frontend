import { TestBed } from '@angular/core/testing';
import { SleepingCat } from './sleeping-cat';

describe('SleepingCat', () => {
  it('renders a decorative svg hidden from assistive technology', async () => {
    const fixture = TestBed.createComponent(SleepingCat);
    await fixture.whenStable();
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;

    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.querySelectorAll('#cat, #ear, #zzz')).toHaveLength(3);
  });
});
