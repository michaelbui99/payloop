import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SeriesStatus = 'active' | 'ended' | 'price-changed' | 'needs-review';

const STATUS_META: Record<SeriesStatus, { icon: string; word: string; cssClass: string }> = {
  active: { icon: 'check_circle', word: 'Active', cssClass: 'active' },
  ended: { icon: 'history', word: 'Ended', cssClass: 'ended' },
  'price-changed': { icon: 'swap_vert', word: 'Price changed', cssClass: 'price-changed' },
  'needs-review': { icon: 'warning', word: 'Needs review', cssClass: 'needs-review' },
};

/** FR-4: icon + word, never colour alone. */
@Component({
  selector: 'pl-status-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="material-symbols-rounded" aria-hidden="true">{{ meta().icon }}</span>
    <span>{{ meta().word }}</span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--pl-space-1);
      padding: var(--pl-space-1) var(--pl-space-2);
      border-radius: var(--mat-sys-corner-full);
      color: var(--mat-sys-on-surface);
      font: var(--mat-sys-label-small);
    }

    :host(.active) {
      background: var(--pl-success-container);
    }

    :host(.active) .material-symbols-rounded {
      color: var(--pl-success);
    }

    :host(.ended) {
      background: var(--mat-sys-surface-container);
      color: var(--mat-sys-on-surface-variant);
    }

    :host(.price-changed) {
      background: var(--pl-info-container);
    }

    :host(.price-changed) .material-symbols-rounded {
      color: var(--pl-info);
    }

    :host(.needs-review) {
      background: var(--pl-warning-container);
    }

    :host(.needs-review) .material-symbols-rounded {
      color: var(--pl-warning);
    }

    .material-symbols-rounded {
      font-size: var(--mat-sys-label-large-size);
    }
  `,
  host: {
    '[class]': 'meta().cssClass',
  },
})
export class PlStatusChip {
  public readonly status = input.required<SeriesStatus>();

  protected readonly meta = computed(() => STATUS_META[this.status()]);
}
