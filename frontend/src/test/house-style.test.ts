import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { describe, expect, it } from 'vitest';

import { readTokens } from './tokens';

const src = join(import.meta.dirname, '..');
const sources = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.(tsx?|css)$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => ({
    file: relative(src, join(src, file)),
    text: readFileSync(join(src, file), 'utf8'),
  }));

const COLOR_CLASS =
  /(?<![\w-])(?:bg|text|border(?:-[lrtbxy])?|ring|fill|stroke|from|to|divide)-((?:surface|text|muted|foreground|on|danger|info|primary|accent|success|warning|border|card|error|brand|background|secondary|destructive|status)(?:-[a-z]+)*)(?![\w-])/g;

describe('the house style', () => {
  it('only uses colour classes that have a token', () => {
    const tokens = readTokens('light');
    const missing = sources.flatMap(({ file, text }) =>
      [...text.matchAll(COLOR_CLASS)]
        .filter(([, name]) => tokens[`color-${name}`] === undefined)
        .map(([name]) => `${file}: ${name}`),
    );
    expect([...new Set(missing)]).toEqual([]);
  });

  it('leaves nothing of the old look behind', () => {
    const root = join(src, '../..');
    const others = ['frontend/index.html', 'frontend/public/favicon.svg', 'src/email/templates.ts'];
    const all = [
      ...sources,
      ...others.map((file) => ({ file, text: readFileSync(join(root, file), 'utf8') })),
    ];
    const old =
      /#(?:7c3aed|6d28d9|a78bfa|c4b5fd|6366f1|4f46e5|8b5cf6)|124, 58, 237|167, 139, 250|geist/gi;
    const left = all.flatMap(({ file, text }) =>
      [...text.matchAll(old)].map(([hit]) => `${file}: ${hit}`),
    );
    expect(left).toEqual([]);
  });

  it('shows added code in green and removed code in red', () => {
    const css = sources.find(({ file }) => file === 'index.css')!.text;
    const colorOf = (name: string) =>
      new RegExp(`\\.hljs-${name}[^{}]*\\{[^}]*color: var\\(--color-([\\w-]+)\\)`).exec(css)?.[1];
    expect(colorOf('addition')).toBe('success');
    expect(colorOf('deletion')).toBe('danger');
  });
});
