import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { contrast } from '@/test/tokens';

import { LabelBadge } from './LabelBadge';

const hex = (rgb: string) =>
  `#${rgb
    .match(/\d+/g)!
    .map((part) => Number(part).toString(16).padStart(2, '0'))
    .join('')}`;

describe('LabelBadge', () => {
  // Its ground is the label's own colour, so this holds in both themes
  it.each(['#ffff00', '#000000', '#3bff9e', '#ef4444', '#5b3fe0', '#808080'])(
    'keeps the name readable on %s',
    (color) => {
      render(<LabelBadge color={color}>backend</LabelBadge>);
      const style = screen.getByText('backend').style;
      expect(hex(style.backgroundColor)).toBe(color);
      expect(contrast(hex(style.color), color)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('looks like a plain badge without a usable colour', () => {
    render(<LabelBadge color="tomato">old</LabelBadge>);
    expect(screen.getByText('old')).not.toHaveAttribute('style');
  });
});
