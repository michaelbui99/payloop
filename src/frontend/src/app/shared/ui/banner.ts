import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

export type BannerKind = 'info' | 'success' | 'warning' | 'error';

const BANNER_ICONS: Record<BannerKind, string> = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
  error: 'error',
};

/** FR-5: persistent inline message with icon, title, body and an optional action. */
@Component({
  selector: 'pl-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule],
  template: `
    <span class="material-symbols-rounded" aria-hidden="true">{{ icon() }}</span>
    <div class="content">
      <p class="title">{{ title() }}</p>
      <div class="text"><ng-content /></div>
    </div>
    @if (actionLabel(); as label) {
      <button matButton type="button" (click)="action.emit()">{{ label }}</button>
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: flex-start;
      gap: var(--pl-space-3);
      padding: var(--pl-space-3) var(--pl-space-4);
      border-radius: var(--mat-sys-corner-medium);
      color: var(--mat-sys-on-surface);
      background: var(--banner-container);
    }

    :host(.info) {
      --banner-container: var(--pl-info-container);
      --banner-icon: var(--pl-info);
    }

    :host(.success) {
      --banner-container: var(--pl-success-container);
      --banner-icon: var(--pl-success);
    }

    :host(.warning) {
      --banner-container: var(--pl-warning-container);
      --banner-icon: var(--pl-warning);
    }

    :host(.error) {
      --banner-container: var(--mat-sys-error-container);
      --banner-icon: var(--mat-sys-error);
    }

    .material-symbols-rounded {
      color: var(--banner-icon);
    }

    .content {
      flex: 1;
      min-width: 0;
    }

    .title {
      margin: 0;
      font: var(--mat-sys-title-small);
    }

    .text {
      font: var(--mat-sys-body-medium);
    }
  `,
  host: {
    '[class]': 'kind()',
    '[attr.role]': 'role()',
  },
})
export class PlBanner {
  public readonly kind = input.required<BannerKind>();
  public readonly title = input.required<string>();
  public readonly actionLabel = input<string | null>(null);
  public readonly announce = input(true);
  public readonly action = output<void>();

  protected readonly icon = computed(() => BANNER_ICONS[this.kind()]);
  protected readonly role = computed(() => {
    if (!this.announce()) {
      return null;
    }
    return this.kind() === 'error' ? 'alert' : 'status';
  });
}
