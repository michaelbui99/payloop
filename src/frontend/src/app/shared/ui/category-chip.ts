import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { categoryColor } from './category-color';

/** FR-3: category colour dot plus label. The label is never coloured. */
@Component({
  selector: 'pl-category-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="dot" aria-hidden="true"></span>
    <span class="label">{{ label() }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--pl-space-2);
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-label-small);
      border-radius: var(--mat-sys-corner-small);
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: var(--mat-sys-corner-full);
      background: var(--category-colour);
      flex: none;
    }
  `,
  host: {
    '[style.--category-colour]': 'colour()',
  },
})
export class PlCategoryChip {
  public readonly label = input.required<string>();
  public readonly categoryIndex = input<number | null>(null);

  protected readonly colour = computed(() => categoryColor(this.categoryIndex()));
}
