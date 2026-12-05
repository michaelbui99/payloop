import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { apiErrorInterceptor } from '../../core/api-error.interceptor';
import { HealthScreen } from './health';

// AC-9: ok, degraded and error states render through the generated client,
// with a retry action for degraded and error.
describe('HealthScreen', () => {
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

  async function render(): Promise<ComponentFixture<HealthScreen>> {
    const fixture = TestBed.createComponent(HealthScreen);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  async function settle(fixture: ComponentFixture<HealthScreen>): Promise<void> {
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function text(fixture: ComponentFixture<HealthScreen>): string {
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  it('renders the ok state through the generated client', async () => {
    const fixture = await render();

    http.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });
    await settle(fixture);

    expect(text(fixture)).toContain('API and database are reachable.');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('renders the degraded state with a retry action on 503', async () => {
    const fixture = await render();

    http
      .expectOne('/api/v1/health')
      .flush(
        { status: 'degraded', database: 'down' },
        { status: 503, statusText: 'Service Unavailable' },
      );
    await settle(fixture);

    expect(text(fixture)).toContain('database is unreachable');
    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain('Retry');
  });

  it('renders the ProblemDetails message with a retry action on error', async () => {
    const fixture = await render();

    http
      .expectOne('/api/v1/health')
      .flush(
        { title: 'Server error', detail: 'Something broke.' },
        { status: 500, statusText: 'Server Error' },
      );
    await settle(fixture);

    expect(text(fixture)).toContain('Something broke.');
    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain('Retry');
  });

  it('treats a 2xx response with a non-ok status as degraded', async () => {
    const fixture = await render();

    http.expectOne('/api/v1/health').flush({ status: 'degraded', database: 'down' });
    await settle(fixture);

    expect(text(fixture)).toContain('database is unreachable');
    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain('Retry');
  });

  it('retries through the generated client', async () => {
    const fixture = await render();

    http
      .expectOne('/api/v1/health')
      .flush(
        { status: 'degraded', database: 'down' },
        { status: 503, statusText: 'Service Unavailable' },
      );
    await settle(fixture);

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    await settle(fixture);

    http.expectOne('/api/v1/health').flush({ status: 'ok', database: 'ok' });
    await settle(fixture);

    expect(text(fixture)).toContain('API and database are reachable.');
  });
});
