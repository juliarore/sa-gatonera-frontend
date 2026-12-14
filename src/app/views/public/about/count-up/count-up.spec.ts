import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { CountUp } from './count-up';

describe('CountUp', () => {
  let notify: (isIntersecting: boolean) => void;
  let frames: FrameRequestCallback[];
  const disconnect = vi.fn();
  const observe = vi.fn();

  function stubView(reducedMotion: boolean): void {
    const view = TestBed.inject(DOCUMENT).defaultView!;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          notify = (isIntersecting) => callback([{ isIntersecting }]);
        }
        observe = observe;
        disconnect = disconnect;
      },
    );
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
    vi.spyOn(view, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame));
  }

  async function create() {
    const fixture = TestBed.createComponent(CountUp);
    fixture.componentRef.setInput('value', 1000);
    fixture.componentRef.setInput('prefix', '~');
    await fixture.whenStable();
    const [accessible, shown] = fixture.nativeElement.querySelectorAll('span');
    return { fixture, accessible, shown };
  }

  beforeEach(() => {
    frames = [];
    disconnect.mockClear();
    observe.mockClear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the final value with reduced motion', async () => {
    stubView(true);
    const { fixture, shown } = await create();

    expect(shown.textContent).toBe('~1.000');
    expect(fixture.nativeElement.classList).toContain('count-up--ready');
    expect(observe).not.toHaveBeenCalled();
  });

  it('counts down from a starting value without thousands separator', async () => {
    stubView(false);
    const fixture = TestBed.createComponent(CountUp);
    fixture.componentRef.setInput('value', 2016);
    fixture.componentRef.setInput('from', 2026);
    fixture.componentRef.setInput('grouping', false);
    await fixture.whenStable();
    const [accessible, shown] = fixture.nativeElement.querySelectorAll('span');

    expect(accessible.textContent).toBe('2016');
    expect(shown.textContent).toBe('2026');

    notify(true);
    for (const time of [0, 5000]) {
      frames.splice(0).forEach((frame) => frame(time));
    }
    await fixture.whenStable();

    expect(shown.textContent).toBe('2016');
  });

  it('counts up once when it enters the viewport', async () => {
    stubView(false);
    const { fixture, shown, accessible } = await create();

    expect(shown.textContent).toBe('~0');
    notify(false);
    await fixture.whenStable();
    expect(shown.textContent).toBe('~0');
    expect(shown.getAttribute('aria-hidden')).toBe('true');
    expect(accessible.textContent).toBe('~1.000');

    notify(true);
    expect(disconnect).toHaveBeenCalledTimes(1);
    for (const time of [0, 5000]) {
      frames.splice(0).forEach((frame) => frame(time));
    }
    await fixture.whenStable();

    expect(shown.textContent).toBe('~1.000');
  });
});
