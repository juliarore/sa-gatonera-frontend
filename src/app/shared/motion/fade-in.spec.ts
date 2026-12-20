import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FadeIn, FadeInObserver } from './fade-in';

@Component({
  imports: [FadeIn],
  template: `
    <div appFadeIn id="a"></div>
    <div appFadeIn id="b"></div>
    <div appFadeIn id="c"></div>
    <div appFadeIn id="d"></div>
    <div appFadeIn id="e"></div>
    <div appFadeIn id="f"></div>
  `,
})
class Host {}

@Component({
  imports: [FadeIn],
  template: `
    <div [appFadeIn]="false" id="a"></div>
    <div [appFadeIn]="true" id="b"></div>
  `,
})
class SwitchHost {}

class FakeObserver {
  static instances: FakeObserver[] = [];
  observed = new Set<Element>();
  disconnected = false;
  constructor(
    readonly callback: (entries: IntersectionObserverEntry[]) => void,
    readonly options: IntersectionObserverInit,
  ) {
    FakeObserver.instances.push(this);
  }
  observe(element: Element) {
    this.observed.add(element);
  }
  unobserve(element: Element) {
    this.observed.delete(element);
  }
  disconnect() {
    this.disconnected = true;
    this.observed.clear();
  }
  emit(entries: Partial<IntersectionObserverEntry>[]) {
    this.callback(entries as IntersectionObserverEntry[]);
  }
}

describe('FadeIn', () => {
  let tops: Record<string, number>;

  function mockEnvironment(reducedMotion = false) {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    vi.stubGlobal('innerHeight', 800);
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('no-preference') && !reducedMotion,
    }));
  }

  function create(platform = 'browser') {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
    const fixture = TestBed.createComponent(Host);
    const element = fixture.nativeElement as HTMLElement;
    for (const child of Array.from(element.children)) {
      child.getBoundingClientRect = () => ({ top: tops[child.id] }) as DOMRect;
    }
    fixture.detectChanges();
    return { fixture, element, items: Array.from(element.children) as HTMLElement[] };
  }

  beforeEach(() => {
    FakeObserver.instances = [];
    tops = { a: 1200, b: 1500, c: 1800, d: 2100, e: 2400, f: 2700 };
    mockEnvironment();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('does nothing on the server', async () => {
    for (const name of [
      'addEventListener',
      'removeEventListener',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'matchMedia',
      'IntersectionObserver',
    ]) {
      vi.stubGlobal(name, undefined);
    }
    const { fixture, items } = create('server');
    await fixture.whenStable();

    expect(items.every((item) => item.className === 'fade-in-on-load')).toBe(true);
    expect(FakeObserver.instances).toHaveLength(0);
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('does nothing with reduced motion', async () => {
    vi.unstubAllGlobals();
    mockEnvironment(true);
    const { fixture, items } = create();
    await fixture.whenStable();

    expect(items.every((item) => item.className === 'fade-in-on-load')).toBe(true);
    expect(FakeObserver.instances).toHaveLength(0);
  });

  it('does nothing without IntersectionObserver', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { fixture, items } = create();
    await fixture.whenStable();

    expect(items.every((item) => item.className === 'fade-in-on-load')).toBe(true);
  });

  it('leaves visible what is on screen or above the top edge', async () => {
    tops = { a: 100, b: -300, c: 1800, d: 2100, e: 2400, f: 2700 };
    const { fixture, items } = create();
    await fixture.whenStable();

    expect(items[0].className).toBe('fade-in-on-load');
    expect(items[1].className).toBe('fade-in-on-load');
    expect(items[2].classList).toContain('fade-in--hidden');
    expect(items[2].classList).not.toContain('fade-in-on-load');
  });

  it('can be switched off with a false binding', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    const fixture = TestBed.createComponent(SwitchHost);
    const items = Array.from((fixture.nativeElement as HTMLElement).children) as HTMLElement[];
    for (const item of items) {
      item.getBoundingClientRect = () => ({ top: 1200 }) as DOMRect;
    }
    fixture.detectChanges();
    await fixture.whenStable();

    expect(items[0].className).toBe('');
    expect(items[0].style.getPropertyValue('--fade-in-index')).toBe('');
    expect(items[1].style.getPropertyValue('--fade-in-index')).toBe('2');
    expect(items[1].classList).toContain('fade-in--hidden');
  });

  it('hides what is below the fold and shows it on entering', async () => {
    const { fixture, items } = create();
    await fixture.whenStable();
    const observer = FakeObserver.instances[0];

    expect(observer.options).toEqual({ threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    expect(items.every((item) => item.classList.contains('fade-in--hidden'))).toBe(true);

    observer.emit([{ target: items[0], isIntersecting: true }]);

    expect(items[0].classList).not.toContain('fade-in--hidden');
    expect(items[0].classList).not.toContain('fade-in--instant');
    expect(items[0].classList).toContain('fade-in');
    expect(observer.observed.has(items[0])).toBe(false);
    expect(observer.observed.has(items[1])).toBe(true);
  });

  it('shows without animation what was scrolled past', async () => {
    const { fixture, items } = create();
    await fixture.whenStable();

    FakeObserver.instances[0].emit([
      { target: items[0], isIntersecting: false, boundingClientRect: { top: -50 } as DOMRect },
    ]);

    expect(items[0].classList).not.toContain('fade-in--hidden');
    expect(items[0].classList).toContain('fade-in--instant');
  });

  it('shows what a jump in scroll left above the top edge, and stops listening', async () => {
    const { fixture, items } = create();
    await fixture.whenStable();
    const observer = FakeObserver.instances[0];
    const bottoms: Record<string, number> = { a: -10, b: -10, c: 300, d: 900, e: 1200, f: 1500 };
    for (const item of items) {
      item.getBoundingClientRect = () => ({ top: 0, bottom: bottoms[item.id] }) as DOMRect;
    }

    dispatchEvent(new Event('scroll'));

    expect(items.map((item) => item.classList.contains('fade-in--hidden'))).toEqual([
      false,
      false,
      true,
      true,
      true,
      true,
    ]);
    expect(items[0].classList).toContain('fade-in--instant');
    expect(observer.observed.has(items[0])).toBe(false);

    for (const item of items.slice(2)) {
      bottoms[item.id] = -1;
    }
    dispatchEvent(new Event('scroll'));
    expect(items.some((item) => item.classList.contains('fade-in--hidden'))).toBe(false);

    bottoms['a'] = 0;
    items[0].classList.add('fade-in--hidden');
    dispatchEvent(new Event('scroll'));
    expect(items[0].classList).toContain('fade-in--hidden');
  });

  it('numbers the elements in page order after the two hero steps, without a cap', async () => {
    tops = { a: 100, b: 200, c: 300, d: 400, e: 500, f: 600 };
    const { fixture, items } = create();
    await fixture.whenStable();

    expect(items.every((item) => item.classList.contains('fade-in-on-load'))).toBe(true);
    expect(items.map((item) => item.style.getPropertyValue('--fade-in-index'))).toEqual([
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
    ]);
  });

  it('keeps the on-load animation of elements already in view and drops it from the rest', async () => {
    tops = { a: 100, b: 1500, c: 1800, d: 2100, e: 2400, f: 2700 };
    const { fixture, items } = create();
    await fixture.whenStable();

    expect(items[0].classList).toContain('fade-in-on-load');
    expect(items[0].classList).not.toContain('fade-in--hidden');
    expect(items[1].classList).not.toContain('fade-in-on-load');
    expect(items[1].classList).toContain('fade-in--hidden');
  });

  it('staggers elements entering together by order from zero, without a cap', async () => {
    const { fixture, items } = create();
    await fixture.whenStable();

    FakeObserver.instances[0].emit(
      [...items].reverse().map((target) => ({ target, isIntersecting: true })),
    );

    expect(items.map((item) => item.style.getPropertyValue('--fade-in-index'))).toEqual([
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
    ]);
  });

  it('shows immediately when a hidden element receives keyboard focus', async () => {
    const { fixture, items } = create();
    await fixture.whenStable();
    const observer = FakeObserver.instances[0];

    items[1].dispatchEvent(new Event('focusin'));

    expect(items[1].classList).not.toContain('fade-in--hidden');
    expect(items[1].classList).toContain('fade-in--instant');
    expect(observer.observed.has(items[1])).toBe(false);
  });

  it('waits for the load event so a restored scroll position counts', async () => {
    const readyState = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => callback());
    const { fixture, items } = create();
    await fixture.whenStable();

    expect(items.every((item) => item.className === 'fade-in-on-load')).toBe(true);

    tops = { a: 100, b: -300, c: 1800, d: 2100, e: 2400, f: 2700 };
    dispatchEvent(new Event('load'));

    expect(items.map((item) => item.classList.contains('fade-in--hidden'))).toEqual([
      false,
      false,
      true,
      true,
      true,
      true,
    ]);
    readyState.mockRestore();
  });

  it('does not arm after destroy if the page had not loaded yet', async () => {
    const readyState = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
    const { fixture, items } = create();
    await fixture.whenStable();

    fixture.destroy();
    dispatchEvent(new Event('load'));

    expect(items.every((item) => item.className === 'fade-in-on-load')).toBe(true);
    expect(FakeObserver.instances).toHaveLength(0);
    readyState.mockRestore();
  });

  it('stops observing and cleans up on destroy', async () => {
    const { fixture, items } = create();
    await fixture.whenStable();
    const observer = FakeObserver.instances[0];

    fixture.destroy();

    expect(observer.observed.size).toBe(0);
    items[0].dispatchEvent(new Event('focusin'));
    expect(items[0].classList).toContain('fade-in--hidden');

    TestBed.resetTestingModule();
    expect(observer.disconnected).toBe(true);
  });

  it('creates and destroys the shared observer on the server without browser globals', () => {
    for (const name of ['addEventListener', 'removeEventListener', 'IntersectionObserver']) {
      vi.stubGlobal(name, undefined);
    }
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const observer = TestBed.inject(FadeInObserver);

    expect(() => observer.ngOnDestroy()).not.toThrow();
    expect(() => TestBed.resetTestingModule()).not.toThrow();
  });
});
