import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlEmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'app-imports',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlEmptyState],
  template: `
    <h1 class="page-title" tabindex="-1">Imports</h1>
    <pl-empty-state
      icon="upload_file"
      title="Statement upload is coming"
      text="Soon you'll upload bank statements here."
    />
  `,
})
export class ImportsPage {}
