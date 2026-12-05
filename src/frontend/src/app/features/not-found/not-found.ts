import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlEmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlEmptyState],
  template: `
    <h1 class="page-title" tabindex="-1">Not found</h1>
    <pl-empty-state
      icon="explore_off"
      title="We couldn't find that page"
      text="The link may be old or mistyped."
      actionLabel="Go to dashboard"
      actionLink="/dashboard"
    />
  `,
})
export class NotFoundPage {}
