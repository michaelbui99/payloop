/** BR-4: category index 1-8, wrapping, or null when uncategorized. */
export function categorySlot(index: number | null | undefined): number | null {
  if (index === null || index === undefined || Number.isNaN(index)) {
    return null;
  }
  const whole = Math.trunc(index);
  return ((((whole - 1) % 8) + 8) % 8) + 1;
}

export function categoryColor(index: number | null | undefined): string {
  const slot = categorySlot(index);
  return slot === null ? 'var(--mat-sys-outline)' : `var(--pl-cat-${slot})`;
}
