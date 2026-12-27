import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'app-responsive-image',
  templateUrl: './responsive-image.html',
  styleUrl: './responsive-image.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResponsiveImage {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly width = input.required<number>();
  readonly height = input.required<number>();
  readonly widths = input.required<readonly number[]>();
  readonly sizes = input('100vw');
  readonly priority = input(false, { transform: booleanAttribute });
  readonly avif = input(true, { transform: booleanAttribute });
  readonly loaded = output<Event>();
  readonly failed = output<Event>();

  protected readonly avifSrcset = computed(() => this.srcset('avif'));
  protected readonly webpSrcset = computed(() => this.srcset('webp'));
  protected readonly jpgSrcset = computed(() => this.srcset('jpg'));
  protected readonly fallbackSrc = computed(
    () => `${this.src()}-${Math.max(...this.widths())}.jpg`,
  );

  private srcset(extension: string): string {
    return this.widths()
      .map((width) => `${this.src()}-${width}.${extension} ${width}w`)
      .join(', ');
  }
}
