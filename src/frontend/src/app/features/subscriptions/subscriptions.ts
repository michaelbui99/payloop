import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlEmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'app-subscriptions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlEmptyState],
  template: `
    <h1 class="page-title" tabindex="-1">Subscriptions</h1>
    <pl-empty-state
      icon="autorenew"
      title="No subscriptions yet"
      text="Upload a bank statement and payloop will find the payments that come round every month."
      actionLabel="Upload statement"
      actionLink="/imports"
    />
  `,
})
export class SubscriptionsPage {}
