import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { APP_VERSION } from './version';

const SRC = path.join(__dirname, '..');

describe('APP_VERSION', () => {
  it('is the version of the package', () => {
    const manifest = JSON.parse(readFileSync(path.join(SRC, '../package.json'), 'utf8'));
    expect(APP_VERSION).toBe(manifest.version);
  });

  it('is written down nowhere else in the code', () => {
    const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(
      (file) => file.endsWith('.ts') && file !== path.join('config', 'version.test.ts'),
    );
    const fixed = files.filter((file) =>
      /version: '\d+\.\d+\.\d+(-[a-z]+)?', name: 'axiom'|'0\.1\.0-alpha'/.test(
        readFileSync(path.join(SRC, file), 'utf8'),
      ),
    );
    expect(fixed).toEqual([]);
  });
});
