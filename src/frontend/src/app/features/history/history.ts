import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlEmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'app-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlEmptyState],
  template: `
    <h1 class="page-title" tabindex="-1">History</h1>
    <pl-empty-state
      icon="timeline"
      title="No history yet"
      text="Once payloop finds recurring payments, you'll see when each one started and ended."
      actionLabel="Upload statement"
      actionLink="/imports"
    />
  `,
})
export class HistoryPage {}
