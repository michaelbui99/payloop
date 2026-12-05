import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Api } from '../../api/generated/api';
import { getHealth } from '../../api/generated/functions';
import { ApiError } from '../../core/api-error.interceptor';

export type HealthView =
  { kind: 'loading' } | { kind: 'ok' } | { kind: 'degraded' } | { kind: 'error'; message: string };

@Component({
  selector: 'app-health',
  imports: [MatButtonModule, MatCardModule, MatProgressSpinnerModule],
  templateUrl: './health.html',
  styleUrl: './health.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthScreen implements OnInit {
  private readonly api = inject(Api);

  protected readonly view = signal<HealthView>({ kind: 'loading' });

  protected readonly errorMessage = computed(() => {
    const view = this.view();
    return view.kind === 'error' ? view.message : '';
  });

  protected readonly canRetry = computed(() => {
    const kind = this.view().kind;
    return kind === 'degraded' || kind === 'error';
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
