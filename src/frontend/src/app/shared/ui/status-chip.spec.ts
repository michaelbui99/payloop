import { TestBed } from '@angular/core/testing';
import { PlStatusChip, SeriesStatus } from './status-chip';

// FR-4: icon + word, never colour alone.
describe('PlStatusChip', () => {
  const cases: { status: SeriesStatus; icon: string; word: string }[] = [
    { status: 'active', icon: 'check_circle', word: 'Active' },
    { status: 'ended', icon: 'history', word: 'Ended' },
    { status: 'price-changed', icon: 'swap_vert', word: 'Price changed' },
    { status: 'needs-review', icon: 'warning', word: 'Needs review' },
  ];

  for (const { status, icon, word } of cases) {
    it(`renders ${word} with its icon`, async () => {
      // Arrange / Act
      const fixture = TestBed.createComponent(PlStatusChip);
      fixture.componentRef.setInput('status', status);
      fixture.detectChanges();

      // Assert
      expect((fixture.nativeElement as HTMLElement).textContent).toContain(word);
      expect((fixture.nativeElement as HTMLElement).textContent).toContain(icon);
    });
  }
});
