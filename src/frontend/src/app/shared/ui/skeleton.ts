import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SkeletonShape = 'text' | 'block' | 'circle';

/** FR-7: loading placeholder. Decorative; loading regions set aria-busy. */
@Component({
  selector: 'pl-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
      background: var(--mat-sys-surface-container);
      border-radius: var(--mat-sys-corner-small);
    }

    :host([data-shape='text']) {
      height: 1em;
      width: 100%;
    }

    :host([data-shape='block']) {
      height: 6rem;
      width: 100%;
      border-radius: var(--mat-sys-corner-medium);
    }

    :host([data-shape='circle']) {
      height: 40px;
      width: 40px;
      border-radius: var(--mat-sys-corner-full);
    }

    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, var(--pl-shimmer), transparent);
      transform: translateX(-100%);
      animation: pl-shimmer 1.4s var(--pl-ease-standard) infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      :host::after {
        animation: none;
      }
    }

    @keyframes pl-shimmer {
      to {
        transform: translateX(100%);
      }
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[attr.data-shape]': 'shape()',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
  },
})
export class PlSkeleton {
  public readonly shape = input<SkeletonShape>('text');
  public readonly width = input<string | null>(null);
  public readonly height = input<string | null>(null);
}
