import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { GaugeChart } from './GaugeChart';

/**
 * The two ends of the track behind the value: x and y of the first and the last point.
 * @param arc
 */
function ends(arc: 180 | 270) {
  const { container } = render(<GaugeChart value={0} size={100} arc={arc} />);
  const numbers = container
    .querySelector('svg path')!
    .getAttribute('d')!
    .match(/-?[\d.]+(e-?\d+)?/g)!;
  const [x1, y1] = numbers.map(Number);
  const [x2, y2] = numbers.slice(-2).map(Number);
  return { x1, y1, x2, y2 };
}

describe('GaugeChart', () => {
  it('runs a half gauge from the left to the right, over the top', () => {
    const { x1, y1, x2, y2 } = ends(180);
    expect(x1).toBeLessThan(50);
    expect(x2).toBeGreaterThan(50);
    expect(y1).toBeCloseTo(50);
    expect(y2).toBeCloseTo(50);
  });

  it('leaves the gap of a three quarter gauge at the bottom', () => {
    const { x1, y1, x2, y2 } = ends(270);
    expect(x1 + x2).toBeCloseTo(100);
    expect(y1).toBeCloseTo(y2);
    expect(y1).toBeGreaterThan(50);
  });
});
