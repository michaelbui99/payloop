import { TestBed } from '@angular/core/testing';
import { PlCategoryChip } from './category-chip';

// FR-3 / BR-4: colour dot plus label.
describe('PlCategoryChip', () => {
  async function render(label: string, categoryIndex?: number) {
    const fixture = TestBed.createComponent(PlCategoryChip);
    fixture.componentRef.setInput('label', label);
    if (categoryIndex !== undefined) {
      fixture.componentRef.setInput('categoryIndex', categoryIndex);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('renders the label and a colour dot from the category index', async () => {
    // Arrange / Act
    const fixture = await render('Streaming', 4);

    // Assert
    expect(fixture.nativeElement.textContent).toContain('Streaming');
    expect(fixture.nativeElement.querySelector('.dot')).not.toBeNull();
    expect((fixture.nativeElement as HTMLElement).style.getPropertyValue('--category-colour')).toBe(
      'var(--pl-cat-4)',
    );
  });

  it('wraps indexes above 8 (BR-4)', async () => {
    // Arrange / Act
    const fixture = await render('Other', 17);

    // Assert
    expect((fixture.nativeElement as HTMLElement).style.getPropertyValue('--category-colour')).toBe(
      'var(--pl-cat-1)',
    );
  });

  it('uses the outline colour when there is no category', async () => {
    // Arrange / Act
    const fixture = await render('Uncategorized');

    // Assert
    expect((fixture.nativeElement as HTMLElement).style.getPropertyValue('--category-colour')).toBe(
      'var(--mat-sys-outline)',
    );
  });
});
