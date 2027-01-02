import type { ReactNode } from 'react';

import { labelStyle } from '@/lib/label-color';

import { Badge } from './Badge';

/**
 * A label in the colour someone chose for it, with text that stays readable.
 * @param root0 - Props.
 * @param root0.color - The chosen colour as #rrggbb. Anything else gives a plain badge.
 * @param root0.children - The name of the label.
 */
export function LabelBadge({ color, children }: { color?: string | null; children: ReactNode }) {
  return (
    <Badge size="sm" style={labelStyle(color)}>
      {children}
    </Badge>
  );
}
