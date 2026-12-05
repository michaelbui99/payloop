import { readFileSync } from 'node:fs';

// FR-8: the styles foundation declares every --pl-* token.
describe('design tokens', () => {
  const tokens = [
    '--pl-success',
    '--pl-success-container',
    '--pl-warning',
    '--pl-warning-container',
    '--pl-info',
    '--pl-info-container',
    '--pl-cat-1',
    '--pl-cat-2',
    '--pl-cat-3',
    '--pl-cat-4',
    '--pl-cat-5',
    '--pl-cat-6',
    '--pl-cat-7',
    '--pl-cat-8',
    '--pl-space-1',
    '--pl-space-8',
    '--pl-elevation-1',
    '--pl-elevation-2',
    '--pl-motion-short',
    '--pl-motion-medium',
    '--pl-motion-long',
    '--pl-ease-standard',
    '--pl-ease-emphasized',
    '--pl-shimmer',
  ];

  it('enables Material strong focus indicators (NFR-1)', () => {
    // Arrange / Act
    const theme = readFileSync('src/styles/_theme.scss', 'utf8');

    // Assert
    expect(theme).toContain('mat.strong-focus-indicators');
    expect(theme).toContain('border-width: 2px');
    expect(theme).toContain('border-color: var(--mat-sys-primary)');
  });

  it('replaces the prebuilt Material theme and the Roboto/grey scaffold (FR-8)', () => {
    // Arrange
    const angular = readFileSync('angular.json', 'utf8');
    const styles = readFileSync('src/styles.scss', 'utf8');

    // Act / Assert
    expect(angular).not.toContain('prebuilt-themes');
    expect(styles).not.toContain('Roboto');
    expect(styles).not.toContain('#f7f7f7');
    expect(styles).toContain("@use './styles/tokens'");
    expect(styles).toContain("@use './styles/theme'");
    expect(styles).toContain("@use './styles/utilities'");
  });

  it('declares every token in the styles foundation', () => {
    // Arrange / Act
    const css = readFileSync('src/styles/_tokens.scss', 'utf8');

    // Assert
    for (const token of tokens) {
      expect(css, token).toContain(token);
    }
  });
});
