import { TestBed } from '@angular/core/testing';
import { initialsOf, PlMerchantAvatar } from './merchant-avatar';

// FR-2 / BR-3: initials in a decorative 40 px circle.
describe('PlMerchantAvatar', () => {
  async function render(name: string, categoryIndex?: number) {
    const fixture = TestBed.createComponent(PlMerchantAvatar);
    fixture.componentRef.setInput('name', name);
    if (categoryIndex !== undefined) {
      fixture.componentRef.setInput('categoryIndex', categoryIndex);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('renders the first letters of the first two words (BR-3)', async () => {
    // Arrange / Act
    const fixture = await render('  nordic  Streaming  service ');

    // Assert
    expect(fixture.nativeElement.textContent.trim()).toBe('NS');
  });

  it('gives one letter for one word and ? for an empty name', async () => {
    // Arrange / Act
    const oneWord = await render('Spotify');
    const empty = await render('   ');

    // Assert
    expect(oneWord.nativeElement.textContent.trim()).toBe('S');
    expect(empty.nativeElement.textContent.trim()).toBe('?');
    expect(initialsOf('')).toBe('?');
  });

  it('is decorative because the merchant name is shown next to it', async () => {
    // Arrange / Act
    const fixture = await render('Spotify', 2);

    // Assert
    expect((fixture.nativeElement as HTMLElement).getAttribute('aria-hidden')).toBe('true');
  });

  it('tints with the category colour and wraps indexes (BR-4)', async () => {
    // Arrange / Act
    const avatar = await render('Spotify', 2);
    const wrapped = await render('Spotify', 9);
    const none = await render('Spotify');

    // Assert
    expect((avatar.nativeElement as HTMLElement).style.getPropertyValue('--avatar-colour')).toBe(
      'var(--pl-cat-2)',
    );
    expect((wrapped.nativeElement as HTMLElement).style.getPropertyValue('--avatar-colour')).toBe(
      'var(--pl-cat-1)',
    );
    expect((none.nativeElement as HTMLElement).style.getPropertyValue('--avatar-colour')).toBe(
      'var(--mat-sys-outline)',
    );
  });
});
