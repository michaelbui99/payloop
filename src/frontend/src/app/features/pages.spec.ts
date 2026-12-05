import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardPage } from './dashboard/dashboard';
import { HistoryPage } from './history/history';
import { ImportsPage } from './imports/imports';
import { NotFoundPage } from './not-found/not-found';
import { SubscriptionsPage } from './subscriptions/subscriptions';

interface PageCase {
  page: Type<unknown>;
  heading: string;
  title: string;
  text: string;
  action?: string;
}

// AC-6 / AC-5: every destination shows its title and designed empty state.
describe('placeholder pages', () => {
  const cases: PageCase[] = [
    {
      page: DashboardPage,
      heading: 'Dashboard',
      title: 'Your overview will be here',
      text: 'Upload a bank statement and payloop will show what you pay each month.',
      action: 'Upload statement',
    },
    {
      page: SubscriptionsPage,
      heading: 'Subscriptions',
      title: 'No subscriptions yet',
      text: 'Upload a bank statement and payloop will find the payments that come round every month.',
      action: 'Upload statement',
    },
    {
      page: HistoryPage,
      heading: 'History',
      title: 'No history yet',
      text: "Once payloop finds recurring payments, you'll see when each one started and ended.",
      action: 'Upload statement',
    },
    {
      page: ImportsPage,
      heading: 'Imports',
      title: 'Statement upload is coming',
      text: "Soon you'll upload bank statements here.",
    },
    {
      page: NotFoundPage,
      heading: 'Not found',
      title: "We couldn't find that page",
      text: 'The link may be old or mistyped.',
      action: 'Go to dashboard',
    },
  ];

  for (const testCase of cases) {
    it(`renders the ${testCase.heading} page`, async () => {
      // Arrange
      TestBed.configureTestingModule({ providers: [provideRouter([])] });
      const fixture = TestBed.createComponent(testCase.page);
      fixture.detectChanges();
      const element = fixture.nativeElement as HTMLElement;

      // Act
      const heading = element.querySelector('h1');
      const action = element.querySelector('pl-empty-state a');

      // Assert
      expect(heading?.textContent).toContain(testCase.heading);
      expect(element.textContent).toContain(testCase.title);
      expect(element.textContent).toContain(testCase.text);
      if (testCase.action) {
        expect(action?.textContent).toContain(testCase.action);
      } else {
        expect(action).toBeNull();
      }
    });
  }

  it('sends Dashboard, Subscriptions and History to /imports', async () => {
    // Arrange
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    for (const page of [DashboardPage, SubscriptionsPage, HistoryPage]) {
      // Act
      const fixture = TestBed.createComponent(page);
      fixture.detectChanges();
      const link = fixture.nativeElement.querySelector('pl-empty-state a') as HTMLAnchorElement;

      // Assert
      expect(link.getAttribute('href')).toBe('/imports');
    }
  });
});
