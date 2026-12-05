import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PlBanner } from './banner';

@Component({
  imports: [PlBanner],
  template: ` <pl-banner kind="info" title="A title">Body text</pl-banner> `,
})
class InfoHost {}

@Component({
  imports: [PlBanner],
  template: ` <pl-banner kind="error" title="Boom">Body text</pl-banner> `,
})
class ErrorHost {}

@Component({
  imports: [PlBanner],
  template: `
    <pl-banner kind="warning" title="Careful" actionLabel="Retry" (action)="actions = actions + 1">
      Body text
    </pl-banner>
  `,
})
class ActionHost {
  public actions = 0;
}

@Component({
  imports: [PlBanner],
  template: ` <pl-banner kind="error" title="Boom" [announce]="false">Body text</pl-banner> `,
})
class SilentHost {}

// FR-5: role, icon and optional action.
describe('PlBanner', () => {
  it('uses role status for non-error kinds and shows the kind icon', async () => {
    // Arrange / Act
    const fixture = TestBed.createComponent(InfoHost);
    fixture.detectChanges();

    // Assert
    const banner = fixture.nativeElement.querySelector('pl-banner') as HTMLElement;
    expect(banner.getAttribute('role')).toBe('status');
    expect(banner.textContent).toContain('info');
    expect(banner.textContent).toContain('A title');
    expect(banner.textContent).toContain('Body text');
  });

  it('uses role alert for errors', async () => {
    // Arrange / Act
    const fixture = TestBed.createComponent(ErrorHost);
    fixture.detectChanges();

    // Assert
    const banner = fixture.nativeElement.querySelector('pl-banner') as HTMLElement;
    expect(banner.getAttribute('role')).toBe('alert');
    expect(banner.textContent).toContain('error');
  });

  it('omits its own live region when announce is false', async () => {
    // Arrange / Act
    const fixture = TestBed.createComponent(SilentHost);
    fixture.detectChanges();

    // Assert
    const banner = fixture.nativeElement.querySelector('pl-banner') as HTMLElement;
    expect(banner.getAttribute('role')).toBeNull();
  });

  it('renders an optional action and emits on click', async () => {
    // Arrange
    const fixture = TestBed.createComponent(ActionHost);
    fixture.detectChanges();

    // Act
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    // Assert
    expect(fixture.nativeElement.querySelector('button')?.textContent).toContain('Retry');
    expect(fixture.componentInstance.actions).toBe(1);
  });
});
