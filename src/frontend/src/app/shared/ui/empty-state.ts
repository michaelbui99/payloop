import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

/** FR-6: designed empty state with one filled action. */
@Component({
  selector: 'pl-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, RouterLink],
  template: `
    <span class="material-symbols-rounded icon" aria-hidden="true">{{ icon() }}</span>
    <h2 class="title">{{ title() }}</h2>
    <p class="text">{{ text() }}</p>
    @if (actionLabel(); as label) {
      @if (actionLink(); as link) {
        <a matButton="filled" [routerLink]="link">{{ label }}</a>
      } @else {
        <button matButton="filled" type="button" (click)="action.emit()">{{ label }}</button>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--pl-space-2);
      padding: var(--pl-space-7) var(--pl-space-4);
      color: var(--mat-sys-on-surface);
    }

    .icon {
      font-size: var(--pl-space-7);
      color: var(--mat-sys-on-surface-variant);
    }

    .title {
      font: var(--mat-sys-title-medium);
    }

    .text {
      margin: 0 0 var(--pl-space-2);
      max-width: 32rem;
      color: var(--mat-sys-on-surface-variant);
      font: var(--mat-sys-body-medium);
    }
  `,
})
export class PlEmptyState {
  public readonly icon = input.required<string>();
  public readonly title = input.required<string>();
  public readonly text = input.required<string>();
  public readonly actionLabel = input<string | null>(null);
  public readonly actionLink = input<string | null>(null);
  public readonly action = output<void>();
}
