export type WindowClass = 'compact' | 'medium' | 'expanded' | 'large';

/** BR-6 / design-system §5 window classes. */
export const COMPACT_QUERY = '(max-width: 599.98px)';
export const MEDIUM_QUERY = '(min-width: 600px) and (max-width: 839.98px)';
export const EXPANDED_QUERY = '(min-width: 840px) and (max-width: 1199.98px)';
export const LARGE_QUERY = '(min-width: 1200px)';

export const WINDOW_CLASS_QUERIES = [COMPACT_QUERY, MEDIUM_QUERY, EXPANDED_QUERY, LARGE_QUERY];

export function resolveWindowClass(matches: Record<string, boolean>): WindowClass {
  if (matches[COMPACT_QUERY]) {
    return 'compact';
  }
  if (matches[MEDIUM_QUERY]) {
    return 'medium';
  }
  if (matches[EXPANDED_QUERY]) {
    return 'expanded';
  }
  return 'large';
}
