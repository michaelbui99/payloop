import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { Api } from '../../api/generated/api';
import { getHealth } from '../../api/generated/functions';
import { ApiError } from '../../core/api-error.interceptor';
import { PlBanner } from '../../shared/ui/banner';
import { PlSkeleton } from '../../shared/ui/skeleton';

type HealthView =
  { kind: 'loading' } | { kind: 'ok' } | { kind: 'degraded' } | { kind: 'error'; message: string };

/** Settings, with the system status moved here from the old health screen (AC-11). */
@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlBanner, PlSkeleton],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class SettingsPage implements OnInit {
  private readonly api = inject(Api);

  protected readonly view = signal<HealthView>({ kind: 'loading' });

  protected readonly errorMessage = computed(() => {
    const view = this.view();
    return view.kind === 'error' ? view.message : '';
  });

  public ngOnInit(): void {
    void this.load();
  }

  protected retry(): void {
    void this.load();
  }

  private async load(): Promise<void> {
    this.view.set({ kind: 'loading' });

    try {
      const response = await this.api.invoke$Response(getHealth);
      this.view.set(response.body.status === 'ok' ? { kind: 'ok' } : { kind: 'degraded' });
    } catch (error) {
      const apiError = error as ApiError;
      this.view.set(
        apiError.status === 503
          ? { kind: 'degraded' }
          : {
              kind: 'error',
              message: apiError.message ?? 'The payloop API is unreachable.',
            },
      );
    }
  }
}
