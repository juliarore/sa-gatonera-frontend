import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { REDUCED_MOTION_QUERY } from '../../../../shared/navigation/breakpoints';

const DURATION = 1200;
const GROUPED_FORMAT = new Intl.NumberFormat('ca', { useGrouping: true });
const PLAIN_FORMAT = new Intl.NumberFormat('ca', { useGrouping: false });

@Component({
  selector: 'app-count-up',
  template: `
    <span class="visually-hidden">{{ finalText() }}</span>
    <span class="count-up__value" aria-hidden="true">{{ shownText() }}</span>
  `,
  styles: `
    @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
      :host:not(.count-up--ready) .count-up__value {
        visibility: hidden;
        animation: count-up-reveal 0s 3s forwards;
      }
    }

    @keyframes count-up-reveal {
      to {
        visibility: visible;
      }
    }
  `,
  host: { '[class.count-up--ready]': 'ready()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountUp {
  readonly value = input.required<number>();
  readonly prefix = input('');
  readonly from = input(0);
  readonly grouping = input(true);

  private readonly progress = signal(1);
  protected readonly ready = signal(false);

  protected readonly finalText = computed(() => this.format(this.value()));
  protected readonly shownText = computed(() =>
    this.format(Math.round(this.from() + (this.value() - this.from()) * this.progress())),
  );

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const view = inject(DOCUMENT).defaultView;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      this.ready.set(true);
      if (!view?.IntersectionObserver || view.matchMedia?.(REDUCED_MOTION_QUERY).matches) {
        return;
      }
      this.progress.set(0);
      let frame = 0;
      const observer = new view.IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        observer.disconnect();
        let start: number | undefined;
        const step = (time: number) => {
          start ??= time;
          const elapsed = Math.min((time - start) / DURATION, 1);
          this.progress.set(1 - (1 - elapsed) ** 3);
          if (elapsed < 1) {
            frame = view.requestAnimationFrame(step);
          }
        };
        frame = view.requestAnimationFrame(step);
      });
      observer.observe(host);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        view.cancelAnimationFrame(frame);
      });
    });
  }

  private format(value: number): string {
    const formatter = this.grouping() ? GROUPED_FORMAT : PLAIN_FORMAT;
    return `${this.prefix()}${formatter.format(value)}`;
  }
}
