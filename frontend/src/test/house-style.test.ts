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
});
