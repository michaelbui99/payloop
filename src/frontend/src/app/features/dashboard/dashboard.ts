import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlEmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlEmptyState],
  template: `
    <h1 class="page-title" tabindex="-1">Dashboard</h1>
    <pl-empty-state
      icon="space_dashboard"
      title="Your overview will be here"
      text="Upload a bank statement and payloop will show what you pay each month."
      actionLabel="Upload statement"
      actionLink="/imports"
    />
  `,
})
export class DashboardPage {}
