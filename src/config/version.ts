import { readFileSync } from 'node:fs';
import path from 'node:path';

/** The version of this build. Two folders up holds for src/config and dist/config alike. */
export const APP_VERSION: string = JSON.parse(
  readFileSync(path.join(__dirname, '../../package.json'), 'utf8'),
).version;
