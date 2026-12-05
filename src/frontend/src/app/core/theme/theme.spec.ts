import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { parseThemePreference, THEME_STORAGE_KEY, ThemeService } from './theme';

function stubMatchMedia(matches: boolean): void {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches,
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  });
}

function createService(): ThemeService {
  TestBed.configureTestingModule({});
  return TestBed.inject(ThemeService);
}

// US-2 / AC-8, AC-9, AC-10 / BR-5: the theme preference is System by default.
describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    stubMatchMedia(false);
  });

  afterEach(() => vi.restoreAllMocks());

  it('defaults to system and follows prefers-color-scheme (AC-8)', () => {
    // Arrange
    stubMatchMedia(true);

    // Act
    const service = createService();

    // Assert
    expect(service.preference()).toBe('system');
    expect(service.resolved()).toBe('dark');
    expect(document.documentElement.classList.contains('theme-dark')).toBe(false);
  });

  it('applies and stores an explicit theme immediately (AC-9)', () => {
    // Arrange
    const service = createService();

    // Act
    service.set('dark');

    // Assert
    expect(document.documentElement.classList.contains('theme-dark')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('reapplies a stored theme on the next start (AC-9)', () => {
    // Arrange
    localStorage.setItem(THEME_STORAGE_KEY, 'light');

    // Act
    const service = createService();

    // Assert
    expect(service.preference()).toBe('light');
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
  });

  it('applies the stored theme before Angular boots (AC-9, NFR-4)', () => {
    // Arrange / Act
    const index = readFileSync('src/index.html', 'utf8');

    // Assert
    expect(index).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
    expect(index.indexOf('localStorage.getItem')).toBeLessThan(index.indexOf('<app-root'));
  });

  it('treats storage failures as system without raising (AC-10)', () => {
    // Arrange
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    // Act
    const service = createService();
    service.set('light');

    // Assert
    expect(service.preference()).toBe('light');
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
  });

  it('treats an unknown stored value as system (AC-10, BR-5)', () => {
    // Arrange
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia');

    // Act
    const service = createService();

    // Assert
    expect(service.preference()).toBe('system');
    expect(parseThemePreference('sepia')).toBe('system');
    expect(parseThemePreference(null)).toBe('system');
  });
});
