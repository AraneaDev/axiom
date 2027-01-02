import { describe, expect, it } from 'vitest';

import { comparePriority, ISSUE_TYPE_TONE, milestoneColor, PRIORITY_TONE } from './issue-colors';

const tokens = (map: Record<string, { cssVar: string }>) =>
  Object.fromEntries(Object.entries(map).map(([key, tone]) => [key, tone.cssVar]));

describe('the colours of issues', () => {
  it('gives each priority its own token', () => {
    expect(tokens(PRIORITY_TONE)).toEqual({
      CRITICAL: 'var(--color-danger)',
      HIGH: 'var(--color-warning)',
      MEDIUM: 'var(--color-text-secondary)',
      LOW: 'var(--color-text-tertiary)',
    });
  });

  it('gives each type its own token', () => {
    expect(tokens(ISSUE_TYPE_TONE)).toEqual({
      STORY: 'var(--color-accent)',
      BUG: 'var(--color-danger)',
      TASK: 'var(--color-warning)',
      EPIC: 'var(--color-info)',
    });
  });

  it.each([PRIORITY_TONE, ISSUE_TYPE_TONE])('never gives two values the same look', (map) => {
    for (const part of ['badge', 'dot', 'text', 'cssVar'] as const) {
      const looks = Object.values(map).map((tone) => tone[part]);
      expect(new Set(looks).size).toBe(looks.length);
    }
  });

  it('sorts from critical to low, with what it does not know last', () => {
    const sorted = ['LOW', 'NONE', 'CRITICAL', 'MEDIUM', 'HIGH'].sort(comparePriority);
    expect(sorted).toEqual(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'NONE']);
  });

  it('tells an open milestone from a completed one', () => {
    expect(milestoneColor(true)).toBe('var(--color-info)');
    expect(milestoneColor(false)).toBe('var(--color-success)');
  });
});
