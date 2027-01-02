import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BrandMark } from './BrandMark';

const root = join(import.meta.dirname, '../../../..');
const strokesIn = (file: string) =>
  / d="([^"]+)"/.exec(readFileSync(join(root, file), 'utf8'))?.[1];

describe('BrandMark', () => {
  it('draws the same strokes as the mark in the docs', () => {
    const { container } = render(<BrandMark />);
    expect(container.querySelector('path')?.getAttribute('d')).toBe(
      strokesIn('docs/images/mark.svg'),
    );
  });

  it('matches the favicon', () => {
    expect(strokesIn('frontend/public/favicon.svg')).toBe(strokesIn('docs/images/mark.svg'));
  });

  it('is hidden from screen readers', () => {
    const { container } = render(<BrandMark className="h-6" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('svg')).toHaveClass('h-6');
  });
});
