import { TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { routes } from '../../app.routes';
import { PayloopTitleStrategy } from '../title/payloop-title-strategy';
import { Shell } from './shell';
import {
  COMPACT_QUERY,
  EXPANDED_QUERY,
  LARGE_QUERY,
  MEDIUM_QUERY,
  WindowClass,
} from './window-class';

function provideWindow(windowClass: WindowClass) {
  const matches: Record<string, boolean> = {
    [COMPACT_QUERY]: windowClass === 'compact',
    [MEDIUM_QUERY]: windowClass === 'medium',
    [EXPANDED_QUERY]: windowClass === 'expanded',
    [LARGE_QUERY]: windowClass === 'large',
  };
  return {
    provide: BreakpointObserver,
    useValue: { observe: () => of({ matches: true, breakpoints: matches }) },
  };
}

// US-1, US-2 / AC-1..AC-5, AC-7, AC-8: shell navigation, routing and theme menu.
describe('Shell', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }),
    });
  });

  async function render(windowClass: WindowClass, url = '/dashboard') {
    TestBed.configureTestingModule({
      imports: [Shell],
      providers: [
        provideRouter(routes),
        { provide: TitleStrategy, useClass: PayloopTitleStrategy },
        provideWindow(windowClass),
      ],
    });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();
    await router.navigateByUrl(url);
    await fixture.whenStable();
    fixture.detectChanges();
    return { fixture, router };
  }

  function labels(element: HTMLElement): string[] {
    return Array.from(element.querySelectorAll('.nav-item .label')).map(
      (label) => label.textContent?.trim() ?? '',
    );
  }

  it('shows a navigation rail with the five destinations in medium (AC-1)', async () => {
    // Arrange / Act
    const { fixture } = await render('medium');

    // Assert
    const nav = fixture.nativeElement.querySelector('nav[aria-label="Main"]') as HTMLElement;
    expect(nav).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.bottom-nav')).toBeNull();
    expect(labels(nav)).toEqual(['Dashboard', 'Subscriptions', 'History', 'Imports', 'Settings']);

    const selected = nav.querySelector('.nav-item.selected') as HTMLElement;
    expect(selected.textContent).toContain('Dashboard');
    expect(selected.getAttribute('aria-current')).toBe('page');
    expect(selected.querySelector('.material-symbols-rounded')?.textContent).toContain(
      'space_dashboard',
    );
  });

  it('shows a permanent drawer with the wordmark in large (AC-2)', async () => {
    // Arrange / Act
    const { fixture } = await render('large');

    // Assert
    const drawer = fixture.nativeElement.querySelector('.side-nav.drawer') as HTMLElement;
    expect(drawer).not.toBeNull();
    expect(drawer.querySelector('.wordmark')?.textContent).toContain('payloop');
    expect(labels(drawer)).toEqual([
      'Dashboard',
      'Subscriptions',
      'History',
      'Imports',
      'Settings',
    ]);
    expect(drawer.querySelector('.nav-item.selected')?.getAttribute('aria-current')).toBe('page');
  });

  it('shows a top app bar and bottom navigation in compact (AC-3)', async () => {
    // Arrange / Act
    const { fixture } = await render('compact');

    // Assert
    const topBar = fixture.nativeElement.querySelector('.top-bar') as HTMLElement;
    const bottomBar = fixture.nativeElement.querySelector('.bottom-nav') as HTMLElement;
    expect(topBar).not.toBeNull();
    expect(topBar.querySelector('.wordmark')?.textContent).toContain('payloop');
    expect(topBar.querySelector('button[aria-label="Theme"]')).not.toBeNull();
    expect(bottomBar).not.toBeNull();
    expect(labels(bottomBar)).toEqual([
      'Dashboard',
      'Subscriptions',
      'History',
      'Imports',
      'Settings',
    ]);
  });

  it('moves the URL, title and focus to the heading on navigation (AC-4)', async () => {
    // Arrange
    const { fixture, router } = await render('medium');

    // Act
    const subscriptions = Array.from(fixture.nativeElement.querySelectorAll('.nav-item')).find(
      (item) => (item as HTMLElement).textContent?.includes('Subscriptions'),
    ) as HTMLElement;
    subscriptions.click();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();

    // Assert
    expect(router.url).toBe('/subscriptions');
    expect(document.title).toBe('Subscriptions · payloop');
    expect(document.activeElement?.tagName).toBe('H1');
    expect(document.activeElement?.textContent).toContain('Subscriptions');
  });

  it('redirects / to the dashboard and renders not-found without a selected item (AC-5)', async () => {
    // Arrange
    const { fixture, router } = await render('medium', '/');

    // Assert
    expect(router.url).toBe('/dashboard');

    // Act
    await router.navigateByUrl('/does-not-exist');
    await fixture.whenStable();
    fixture.detectChanges();

    // Assert
    expect(fixture.nativeElement.textContent).toContain("We couldn't find that page");
    expect(fixture.nativeElement.querySelector('[aria-current="page"]')).toBeNull();
  });

  it('makes the skip link the first focusable element and focuses main (AC-7)', async () => {
    // Arrange
    const { fixture } = await render('medium');
    const firstLink = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    // Assert
    expect(firstLink.textContent).toContain('Skip to content');

    // Act
    firstLink.click();
    fixture.detectChanges();

    // Assert
    expect(document.activeElement?.id).toBe('main-content');
  });

  it('keeps the routed page alive when the window class changes (AC-1, AC-3)', async () => {
    // Arrange
    const state = new BehaviorSubject<{
      matches: boolean;
      breakpoints: Record<string, boolean>;
    }>({ matches: true, breakpoints: { [COMPACT_QUERY]: true } });
    TestBed.configureTestingModule({
      imports: [Shell],
      providers: [
        provideRouter(routes),
        { provide: TitleStrategy, useClass: PayloopTitleStrategy },
        { provide: BreakpointObserver, useValue: { observe: () => state } },
      ],
    });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();
    await router.navigateByUrl('/settings');
    await fixture.whenStable();
    fixture.detectChanges();
    const page = fixture.nativeElement.querySelector('app-settings');
    expect(page).not.toBeNull();

    // Act
    state.next({ matches: true, breakpoints: { [MEDIUM_QUERY]: true } });
    fixture.detectChanges();
    await fixture.whenStable();

    // Assert
    expect(fixture.nativeElement.querySelector('app-settings')).toBe(page);
    expect(fixture.nativeElement.querySelector('.bottom-nav')).toBeNull();
  });

  it('marks System in the theme menu and switches to a picked theme (AC-8, AC-9)', async () => {
    // Arrange
    const { fixture } = await render('medium');
    const trigger = fixture.nativeElement.querySelector(
      'button[aria-label="Theme"]',
    ) as HTMLButtonElement;

    // Act
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    const items = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'));

    // Assert
    expect(
      items.map((item) => (item.textContent ?? '').replace(/radio_button_(un)?checked/, '').trim()),
    ).toEqual(['System', 'Light', 'Dark']);
    expect(items[0].getAttribute('aria-checked')).toBe('true');

    // Act
    items[1].click();
    fixture.detectChanges();
    await fixture.whenStable();

    // Assert
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
    expect(localStorage.getItem('payloop.theme')).toBe('light');
  });
});
