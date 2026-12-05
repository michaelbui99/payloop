import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PlEmptyState } from './empty-state';

@Component({
  imports: [PlEmptyState],
  template: ` <pl-empty-state icon="explore_off" title="Nothing here" text="Try again later." /> `,
})
class PlainHost {}

@Component({
  imports: [PlEmptyState],
  template: `
    <pl-empty-state
      icon="upload_file"
      title="No imports"
      text="Upload one."
      actionLabel="Upload statement"
      actionLink="/imports"
    />
  `,
})
class LinkHost {}

// FR-6: one filled action, either an output or a router link.
describe('PlEmptyState', () => {
  it('renders icon, title and text without an action', async () => {
    // Arrange / Act
    const fixture = TestBed.createComponent(PlainHost);
    fixture.detectChanges();

    // Assert
    expect(fixture.nativeElement.textContent).toContain('Nothing here');
    expect(fixture.nativeElement.textContent).toContain('Try again later.');
    expect(fixture.nativeElement.querySelector('button, a')).toBeNull();
  });

  it('renders the action as a filled router link', async () => {
    // Arrange
    TestBed.configureTestingModule({ providers: [provideRouter([])] });

    // Act
    const fixture = TestBed.createComponent(LinkHost);
    fixture.detectChanges();
    const action = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    // Assert
    expect(action.textContent).toContain('Upload statement');
    expect(action.classList).toContain('mat-mdc-unelevated-button');
    expect(action.getAttribute('href')).toBe('/imports');
  });
});
