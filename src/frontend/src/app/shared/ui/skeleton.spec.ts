import { TestBed } from '@angular/core/testing';
import { PlSkeleton } from './skeleton';

// FR-7: decorative loading block in the shape requested.
describe('PlSkeleton', () => {
  async function render(shape: 'text' | 'block' | 'circle', width?: string) {
    const fixture = TestBed.createComponent(PlSkeleton);
    fixture.componentRef.setInput('shape', shape);
    if (width) {
      fixture.componentRef.setInput('width', width);
    }
    fixture.detectChanges();
    return fixture;
  }

  it('is hidden from assistive technology and carries the shape', async () => {
    // Arrange / Act
    const fixture = await render('block');

    // Assert
    const element = fixture.nativeElement as HTMLElement;
    expect(element.getAttribute('aria-hidden')).toBe('true');
    expect(element.getAttribute('data-shape')).toBe('block');
  });

  it('accepts a size', async () => {
    // Arrange / Act
    const fixture = await render('text', '12rem');

    // Assert
    expect((fixture.nativeElement as HTMLElement).style.width).toBe('12rem');
  });
});
