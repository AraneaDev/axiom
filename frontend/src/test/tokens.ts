import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(import.meta.dirname, '../index.css'), 'utf8');

export type Theme = 'light' | 'dark';

/**
 * The declarations of the first rule that starts with `head`.
 * @param head
 */
function block(head: string): Record<string, string> {
  const start = css.indexOf(`\n${head} {`);
  const body = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );
}

/**
 * The design tokens as a theme shows them, by name without the leading dashes.
 * @param theme - Dark is the light set with the values of `.dark` over it.
 */
export function readTokens(theme: Theme): Record<string, string> {
  return theme === 'light' ? block('@theme') : { ...block('@theme'), ...block('.dark') };
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * The WCAG contrast of two colours written as #rrggbb.
 * @param a
 * @param b
 */
export function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}
