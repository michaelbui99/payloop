import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'payloop.theme';

/** BR-5: anything other than `light` or `dark` means `system`. */
export function parseThemePreference(value: string | null): ThemePreference {
  return value === 'light' || value === 'dark' ? value : 'system';
}

/** Theme preference (US-2). The stored value is applied by index.html before boot. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storage = this.openStorage();
  private readonly preferenceState = signal<ThemePreference>(
    parseThemePreference(this.readStoredPreference()),
  );
  private readonly systemDark = signal(this.prefersDark());

  public readonly preference = this.preferenceState.asReadonly();
  public readonly resolved = computed<ResolvedTheme>(() => {
    const preference = this.preferenceState();
    return preference === 'system' ? (this.systemDark() ? 'dark' : 'light') : preference;
  });

  public constructor() {
    this.applyPreference();
    this.watchSystemTheme();
  }

  public set(preference: ThemePreference): void {
    this.preferenceState.set(preference);
    this.persist(preference);
    this.applyPreference();
  }

  private applyPreference(): void {
    const root = this.document.documentElement;
    const preference = this.preferenceState();
    root.classList.toggle('theme-light', preference === 'light');
    root.classList.toggle('theme-dark', preference === 'dark');
  }

  private watchSystemTheme(): void {
    const media = this.matchMedia();
    media?.addEventListener('change', (event) => this.systemDark.set(event.matches));
  }

  private prefersDark(): boolean {
    return this.matchMedia()?.matches ?? false;
  }

  private matchMedia(): MediaQueryList | null {
    return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
  }

  private openStorage(): Storage | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
      return null;
    }
  }

  private readStoredPreference(): string | null {
    try {
      return this.storage?.getItem(THEME_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  private persist(preference: ThemePreference): void {
    try {
      this.storage?.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // AC-10: storage unavailable, the choice still applies for this session.
    }
  }
}
