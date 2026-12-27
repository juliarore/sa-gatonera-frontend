import { Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { focusFieldAfterRender } from './focus-heading';

describe('focusFieldAfterRender', () => {
  let header: HTMLElement;
  let field: HTMLInputElement;
  let reducedMotion: boolean;
  const scrollIntoView = vi.fn();

  beforeEach(() => {
    reducedMotion = false;
    scrollIntoView.mockReset();
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
    header = document.createElement('header');
    header.style.position = 'sticky';
    header.getBoundingClientRect = () => new DOMRect(0, 0, 100, 64);
    field = document.createElement('input');
    field.scrollIntoView = scrollIntoView;
    document.body.append(header, field);
  });

  afterEach(() => {
    header.remove();
    field.remove();
    vi.unstubAllGlobals();
  });

  function focusAt(top: number) {
    field.getBoundingClientRect = () => new DOMRect(0, top, 100, 48);
    const focus = vi.spyOn(field, 'focus');
    focusFieldAfterRender(TestBed.inject(Injector), () => field);
    TestBed.tick();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(document.activeElement).toBe(field);
  }

  it('does not scroll when the field is fully visible', () => {
    focusAt(200);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it.each([
    ['above the viewport', -300],
    ['below the viewport', window.innerHeight + 300],
    ['cut off at the bottom', window.innerHeight - 20],
    ['under the fixed header', 40],
  ])('centers a field %s', (_, top) => {
    focusAt(top);

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'smooth' });
  });

  it('scrolls without animation when reduced motion is preferred', () => {
    reducedMotion = true;

    focusAt(-300);

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'instant' });
  });

  it('ignores headers that are not fixed', () => {
    header.style.position = 'static';

    focusAt(40);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
