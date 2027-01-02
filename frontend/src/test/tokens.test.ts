import { describe, expect, it } from 'vitest';

import { contrast, readTokens, type Theme } from './tokens';

const VALUES: Record<string, [light: string, dark: string]> = {
  primary: ['#0b7d4c', '#3bff9e'],
  'primary-hover': ['#096a40', '#7dffc0'],
  accent: ['#5b3fe0', '#b8a8ff'],
  danger: ['#c2364a', '#ff8a80'],
  warning: ['#8f5a00', '#ffbd2e'],
  success: ['#0b7d4c', '#3bff9e'],
  info: ['#2f5fd0', '#5b8cff'],
  'surface-secondary': ['#f3f6f8', '#08090b'],
  surface: ['#ffffff', '#10151b'],
  'surface-elevated': ['#ffffff', '#151c24'],
  border: ['#d6dee4', '#293640'],
  'border-control': ['#7a8793', '#647480'],
  text: ['#0b1116', '#edf3f6'],
  'text-secondary': ['#3b4752', '#b4bec7'],
  'text-tertiary': ['#5d6b78', '#8b96a6'],
  'text-inverse': ['#ffffff', '#08090b'],
};
const STATES = ['primary', 'accent', 'info', 'danger', 'warning', 'success'];

describe.each<[Theme, number]>([
  ['light', 0],
  ['dark', 1],
])('the %s theme', (theme, column) => {
  const tokens = readTokens(theme);
  const ratio = (ink: string, ground: string) =>
    contrast(tokens[`color-${ink}`], tokens[`color-${ground}`]);

  it.each(Object.entries(VALUES))('has the house value for %s', (name, values) => {
    expect(tokens[`color-${name}`]).toBe(values[column]);
  });

  it.each(['text', 'text-secondary', 'text-tertiary', ...STATES])('keeps %s readable', (ink) => {
    for (const ground of ['surface', 'surface-secondary', 'surface-elevated']) {
      expect(ratio(ink, ground), ground).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(['primary', 'primary-hover', 'danger'])(
    'keeps the text of a %s button readable',
    (ground) => {
      expect(ratio('text-inverse', ground)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(STATES)('keeps %s readable on its own ground', (name) => {
    expect(ratio(name, `${name}-light`)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['border-control', ...Array.from({ length: 8 }, (_, i) => `chart-${i + 1}`)])(
    'shows %s clearly',
    (name) => {
      for (const ground of ['surface', 'surface-elevated']) {
        expect(ratio(name, ground), ground).toBeGreaterThanOrEqual(3);
      }
    },
  );
});
