/** One value's colour: as a badge, a small filled mark, text or an icon, and for a chart or an inline style. */
export interface Tone {
  badge: string;
  dot: string;
  text: string;
  cssVar: string;
}

/** Priorities, from loud to quiet. The word or an icon always stands beside the colour. */
export const PRIORITY_TONE = {
  CRITICAL: {
    badge: 'bg-danger-light text-danger',
    dot: 'bg-danger',
    text: 'text-danger',
    cssVar: 'var(--color-danger)',
  },
  HIGH: {
    badge: 'bg-warning-light text-warning',
    dot: 'bg-warning',
    text: 'text-warning',
    cssVar: 'var(--color-warning)',
  },
  MEDIUM: {
    badge: 'bg-surface-tertiary text-text-secondary',
    dot: 'bg-text-secondary',
    text: 'text-text-secondary',
    cssVar: 'var(--color-text-secondary)',
  },
  LOW: {
    badge: 'bg-surface-secondary text-text-tertiary',
    dot: 'bg-text-tertiary',
    text: 'text-text-tertiary',
    cssVar: 'var(--color-text-tertiary)',
  },
} as const satisfies Record<string, Tone>;

/** Issue types. Green is left out, because it means done. */
export const ISSUE_TYPE_TONE = {
  STORY: {
    badge: 'bg-accent-light text-accent',
    dot: 'bg-accent',
    text: 'text-accent',
    cssVar: 'var(--color-accent)',
  },
  BUG: {
    badge: 'bg-danger-light text-danger',
    dot: 'bg-danger',
    text: 'text-danger',
    cssVar: 'var(--color-danger)',
  },
  TASK: {
    badge: 'bg-warning-light text-warning',
    dot: 'bg-warning',
    text: 'text-warning',
    cssVar: 'var(--color-warning)',
  },
  EPIC: {
    badge: 'bg-info-light text-info',
    dot: 'bg-info',
    text: 'text-info',
    cssVar: 'var(--color-info)',
  },
} as const satisfies Record<string, Tone>;

const PRIORITY_ORDER = Object.keys(PRIORITY_TONE);

/**
 * Sorts priorities from critical to low. One it doesn't know comes last.
 * @param a
 * @param b
 */
export function comparePriority(a: string, b: string): number {
  const rank = (priority: string) => {
    const at = PRIORITY_ORDER.indexOf(priority);
    return at < 0 ? PRIORITY_ORDER.length : at;
  };
  return rank(a) - rank(b);
}

/**
 * The colour of a milestone's gauge: under way, or done.
 * @param isOpen
 */
export const milestoneColor = (isOpen: boolean): string =>
  isOpen ? 'var(--color-info)' : 'var(--color-success)';
