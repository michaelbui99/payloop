import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type MoneyPeriod = 'month' | 'year';

/** FR-1: the only place an amount is formatted. Integer minor units in, text out. */
@Component({
  selector: 'pl-money',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pl-num' },
  template: `{{ formatted() }}
    @if (periodLabel(); as label) {
      <span class="period">/{{ label }}</span>
    }`,
  styles: `
    :host {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .period {
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class PlMoney {
  public readonly amountMinor = input.required<number>();
  public readonly currency = input.required<string>();
  public readonly per = input<MoneyPeriod | null>(null);

  protected readonly formatted = computed(() => {
    const currency = this.currency();
    const digits = this.fractionDigits(currency);
    const padded = String(Math.abs(Math.trunc(this.amountMinor()))).padStart(digits + 1, '0');
    const major = padded.slice(0, padded.length - digits);
    const minor = padded.slice(-digits);
    const value = digits > 0 ? Number(`${major}.${minor}`) : Number(major);

    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  });

  protected readonly periodLabel = computed(() => {
    const per = this.per();
    return per === null ? '' : per === 'month' ? 'mo' : 'yr';
  });

  private fractionDigits(currency: string): number {
    return (
      new Intl.NumberFormat(undefined, { style: 'currency', currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
    );
  }
}
