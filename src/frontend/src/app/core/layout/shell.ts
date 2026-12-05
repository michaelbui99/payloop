import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  Injector,
  afterNextRender,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { DESTINATIONS } from '../navigation/destinations';
import { ThemePreference, ThemeService } from '../theme/theme';
import { resolveWindowClass, WINDOW_CLASS_QUERIES } from './window-class';

/** US-1: responsive shell with bottom bar, rail or drawer plus the theme menu. */
@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatMenuModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly theme = inject(ThemeService);
  protected readonly destinations = DESTINATIONS;
  protected readonly themeOptions: readonly { value: ThemePreference; label: string }[] = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  protected readonly windowClass = toSignal(
    this.breakpoints
      .observe(WINDOW_CLASS_QUERIES)
      .pipe(map((state) => resolveWindowClass(state.breakpoints))),
    { initialValue: 'large' as const },
  );

  protected readonly markSrc = computed(() =>
    this.theme.resolved() === 'dark' ? 'payloop-mark-dark.svg' : 'payloop-mark.svg',
  );

  private firstNavigation = true;

  public constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        if (this.firstNavigation) {
          this.firstNavigation = false;
          return;
        }
        afterNextRender(() => this.document.querySelector<HTMLElement>('main h1')?.focus(), {
          injector: this.injector,
        });
      });
  }

  protected isSelected(preference: ThemePreference): boolean {
    return this.theme.preference() === preference;
  }

  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.document.getElementById('main-content')?.focus();
  }
}
