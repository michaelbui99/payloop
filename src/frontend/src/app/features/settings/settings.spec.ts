import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { apiErrorInterceptor } from '../../core/api-error.interceptor';
import { SettingsPage } from './settings';

// US-3 / AC-11: System status with loading, ok, degraded and error.
describe('SettingsPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function render(): Promise<ComponentFixture<SettingsPage>> {
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  async function settle(fixture: ComponentFixture<SettingsPage>): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function text(fixture: ComponentFixture<SettingsPage>): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  it('shows skeleton loading while the health check runs', async () => {
    // Arrange / Act
    const fixture = await render();

    // Assert
    expect(fixture.nativeElement.querySelectorAll('pl-skeleton').length).toBeGreaterThan(0);
    expect(fixture.nativeElement.querySelector('[aria-busy="true"]')).not.toBeNull();
    http.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });
  });

  it('shows the ok state with an icon and a word', async () => {
    // Arrange
    const fixture = await render();

    // Act
    http.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });
    await settle(fixture);

    // Assert
    expect(text(fixture)).toContain('payloop is working');
    expect(text(fixture)).toContain('check_circle');
    expect(fixture.nativeElement.querySelector('pl-banner')).toBeNull();
  });

  it('keeps one status region across state changes', async () => {
    // Arrange
    const fixture = await render();
    const region = fixture.nativeElement.querySelector('[role="status"]');
    expect(region).not.toBeNull();

    // Act
    http.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });
    await settle(fixture);

    // Assert
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBe(region);
    expect(fixture.nativeElement.querySelectorAll('[role="status"], [role="alert"]').length).toBe(
      1,
    );
  });

  it('shows degraded as a banner with a Retry action that reloads', async () => {
    // Arrange
    const fixture = await render();

    // Act
    http
      .expectOne('/api/v1/health')
      .flush(
        { status: 'degraded', database: 'down' },
        { status: 503, statusText: 'Service Unavailable' },
      );
    await settle(fixture);

    // Assert
    const banner = fixture.nativeElement.querySelector('pl-banner') as HTMLElement;
    expect(banner.getAttribute('role')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
    expect(text(fixture)).toContain('database is unreachable');
    const retry = banner.querySelector('button') as HTMLButtonElement;
    expect(retry.textContent).toContain('Retry');

    // Act
    retry.click();
    await settle(fixture);
    http.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });
    await settle(fixture);

    // Assert
    expect(text(fixture)).toContain('payloop is working');
  });

  it('shows an error banner with the ProblemDetails detail and Retry', async () => {
    // Arrange
    const fixture = await render();

    // Act
    http
      .expectOne('/api/v1/health')
      .flush(
        { title: 'Server error', detail: 'Something broke.' },
        { status: 500, statusText: 'Server Error' },
      );
    await settle(fixture);

    // Assert
    const banner = fixture.nativeElement.querySelector('pl-banner') as HTMLElement;
    expect(banner.getAttribute('role')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="status"]')).not.toBeNull();
    expect(text(fixture)).toContain('Something broke.');
    expect(banner.querySelector('button')?.textContent).toContain('Retry');
  });

  it('treats a non-ok 2xx response as degraded', async () => {
    // Arrange
    const fixture = await render();

    // Act
    http.expectOne('/api/v1/health').flush({ status: 'degraded', database: 'down' });
    await settle(fixture);

    // Assert
    expect(fixture.nativeElement.querySelector('pl-banner')).not.toBeNull();
    expect(text(fixture)).toContain('database is unreachable');
  });
});
