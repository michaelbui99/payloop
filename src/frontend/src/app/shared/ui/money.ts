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
    try {
      const digits = this.fractionDigits(currency);
      const value = Number(this.decimalString(this.amountMinor(), digits));
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value);
    } catch {
      // An invalid ISO 4217 code (from a malformed statement) must not break the view.
      const value = Number(this.decimalString(this.amountMinor(), 2));
      const number = new Intl.NumberFormat(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
      return `${number} ${currency}`.trim();
    }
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

  /** Integer minor units -> decimal string, without floating point. */
  private decimalString(amountMinor: number, digits: number): string {
    const padded = String(Math.abs(Math.trunc(amountMinor))).padStart(digits + 1, '0');
    const major = padded.slice(0, padded.length - digits);
    const minor = padded.slice(-digits);
    return digits > 0 ? `${major}.${minor}` : major;
  }
}
