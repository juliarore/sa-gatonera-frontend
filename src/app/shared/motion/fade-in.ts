import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injectable,
  input,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';

const HERO_STEPS = 2;

type FadeInHandler = (instant: boolean, order: number) => void;

@Injectable({ providedIn: 'root' })
export class FadeInObserver implements OnDestroy {
  private readonly handlers = new Map<Element, FadeInHandler>();
  private observer: IntersectionObserver | null = null;
  private listening = false;

  observe(element: Element, handler: FadeInHandler): void {
    this.observer ??= new IntersectionObserver((entries) => this.showEntering(entries), {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px',
    });
    if (!this.listening) {
      this.listening = true;
      addEventListener('scroll', this.showPassed, { passive: true });
    }
    this.handlers.set(element, handler);
    this.observer.observe(element);
  }

  unobserve(element: Element): void {
    this.handlers.delete(element);
    this.observer?.unobserve(element);
    if (this.handlers.size === 0) {
      this.stopListening();
    }
  }

  ngOnDestroy(): void {
    this.stopListening();
    this.observer?.disconnect();
    this.handlers.clear();
  }

  private stopListening(): void {
    if (this.listening) {
      this.listening = false;
      removeEventListener('scroll', this.showPassed);
    }
  }

  private readonly showPassed = (): void => {
    for (const element of [...this.handlers.keys()]) {
      if (element.getBoundingClientRect().bottom <= 0) {
        this.show(element, true, 0);
      }
    }
  };

  private showEntering(entries: IntersectionObserverEntry[]): void {
    const above = entries.filter(
      (entry) => !entry.isIntersecting && entry.boundingClientRect.top < 0,
    );
    const entering = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) =>
        a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );

    for (const entry of above) {
      this.show(entry.target, true, 0);
    }
    entering.forEach((entry, index) => this.show(entry.target, false, index));
  }

  private show(element: Element, instant: boolean, order: number): void {
    const handler = this.handlers.get(element);
    this.unobserve(element);
    handler?.(instant, order);
  }
}

@Injectable({ providedIn: 'root' })
export class FadeInOrder {
  private count = 0;

  next(): number {
    if (this.count === 0) {
      queueMicrotask(() => (this.count = 0));
    }
    return HERO_STEPS + this.count++;
  }
}

@Directive({
  selector: '[appFadeIn]',
  host: {
    '[class.fade-in-on-load]': 'active',
    '[style.--fade-in-index]': 'order',
  },
})
export class FadeIn implements OnInit {
  readonly enabled = input(true, {
    alias: 'appFadeIn',
    transform: (value: boolean | '' | undefined) => value !== false,
  });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly fadeInObserver = inject(FadeInObserver);
  private readonly fadeInOrder = inject(FadeInOrder);
  private armed = false;
  private frame = 0;

  protected active = false;
  protected order: number | null = null;

  constructor() {
    this.element.removeAttribute('appfadein');
    afterNextRender(() => this.armWhenLoaded());
    inject(DestroyRef).onDestroy(() => this.disarm());
  }

  ngOnInit(): void {
    this.active = this.enabled();
    if (this.active) {
      this.order = this.fadeInOrder.next();
    }
  }

  private armWhenLoaded(): void {
    if (this.isBrowser && document.readyState !== 'complete') {
      addEventListener('load', this.armAfterRestore, { once: true });
    } else {
      this.arm();
    }
  }

  private readonly armAfterRestore = (): void => {
    this.frame = requestAnimationFrame(() => this.arm());
  };

  private arm(): void {
    if (
      !this.isBrowser ||
      !this.active ||
      typeof IntersectionObserver === 'undefined' ||
      typeof matchMedia !== 'function' ||
      !matchMedia('(prefers-reduced-motion: no-preference)').matches ||
      this.element.getBoundingClientRect().top < innerHeight
    ) {
      return;
    }

    this.armed = true;
    this.element.classList.remove('fade-in-on-load');
    this.element.classList.add('fade-in', 'fade-in--hidden', 'fade-in--instant');
    this.element.addEventListener('focusin', this.showNow);
    this.fadeInObserver.observe(this.element, this.show);
  }

  private readonly show = (instant: boolean, order: number): void => {
    this.armed = false;
    this.element.removeEventListener('focusin', this.showNow);
    this.element.style.setProperty('--fade-in-index', `${order}`);
    this.element.classList.toggle('fade-in--instant', instant);
    this.element.classList.remove('fade-in--hidden');
  };

  private readonly showNow = (): void => {
    this.fadeInObserver.unobserve(this.element);
    this.show(true, 0);
  };

  private disarm(): void {
    if (!this.isBrowser) {
      return;
    }
    removeEventListener('load', this.armAfterRestore);
    cancelAnimationFrame(this.frame);
    if (this.armed) {
      this.element.removeEventListener('focusin', this.showNow);
      this.fadeInObserver.unobserve(this.element);
    }
  }
}
