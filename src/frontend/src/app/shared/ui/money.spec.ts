import { TestBed } from '@angular/core/testing';
import { PlMoney } from './money';

// FR-1 / BR-2: amount in integer minor units, formatted for display only.
describe('PlMoney', () => {
  async function render(amountMinor: number, currency: string, per?: 'month' | 'year') {
    const fixture = TestBed.createComponent(PlMoney);
    fixture.componentRef.setInput('amountMinor', amountMinor);
    fixture.componentRef.setInput('currency', currency);
    if (per) {
      fixture.componentRef.setInput('per', per);
    }
    fixture.detectChanges();
    return fixture;
  }

  function expected(amount: number, currency: string): string {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
    }).format(amount);
  }

  it('formats minor units with the currency digits and the pl-num class', async () => {
    // Arrange / Act
    const fixture = await render(12900, 'EUR');

    // Assert
    expect(fixture.nativeElement.textContent).toContain(expected(129, 'EUR'));
    expect((fixture.nativeElement as HTMLElement).classList).toContain('pl-num');
  });

  it('shows a negative amount as a positive cost (BR-2)', async () => {
    // Arrange / Act
    const fixture = await render(-12900, 'EUR');

    // Assert
    expect(fixture.nativeElement.textContent).toContain(expected(129, 'EUR'));
    expect(fixture.nativeElement.textContent).not.toContain('-');
  });

  it('uses the currency minor digits (zero-decimal currency)', async () => {
    // Arrange / Act
    const fixture = await render(4800, 'JPY');

    // Assert
    expect(fixture.nativeElement.textContent).toContain(expected(4800, 'JPY'));
  });

  it('falls back to a plain number and the raw code for an invalid currency', async () => {
    // Arrange / Act
    const fixture = await render(12900, 'EURO');

    // Assert
    expect(fixture.nativeElement.textContent).toContain('EURO');
    expect(fixture.nativeElement.textContent).toContain(
      new Intl.NumberFormat(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(129),
    );
  });

  it('appends a muted /mo or /yr for recurring amounts', async () => {
    // Arrange / Act
    const monthly = await render(9900, 'EUR', 'month');
    const yearly = await render(9900, 'EUR', 'year');

    // Assert
    expect(monthly.nativeElement.querySelector('.period')?.textContent).toBe('/mo');
    expect(yearly.nativeElement.querySelector('.period')?.textContent).toBe('/yr');
  });
});
