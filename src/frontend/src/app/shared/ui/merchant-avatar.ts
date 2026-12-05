import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { categoryColor } from './category-color';

/** FR-2: merchant initials in a coloured circle. Decorative; the name is always shown. */
@Component({
  selector: 'pl-merchant-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[style.--avatar-colour]': 'background()',
  },
  template: `{{ initials() }}`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      border-radius: var(--mat-sys-corner-full);
      background: color-mix(in srgb, var(--avatar-colour) 18%, transparent);
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-title-small);
      flex: none;
    }
  `,
})
export class PlMerchantAvatar {
  public readonly name = input.required<string>();
  public readonly categoryIndex = input<number | null>(null);

  protected readonly initials = computed(() => initialsOf(this.name()));
  protected readonly background = computed(() => categoryColor(this.categoryIndex()));
}

/** BR-3: first letter of the first two trimmed words, upper-cased. */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (words.length === 0) {
    return '?';
  }
  return words.map((word) => Array.from(word)[0]?.toLocaleUpperCase() ?? '').join('');
}
