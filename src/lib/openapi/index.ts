import { createHash } from 'crypto';
import { existsSync } from 'fs';
import { createRequire } from 'module';
import path from 'path';

import { apiReference } from '@scalar/express-api-reference';
import express, { Router, type RequestHandler } from 'express';

import { buildOpenApi } from './build';

const router = Router();

router.get('/openapi.json', (_req, res) => {
  res.json(buildOpenApi());
});

/**
 * The Scalar bundle is served from the app's own origin, so the docs page loads no third-party
 * script (this origin holds the tokens in localStorage). `npm run build` copies it into dist, and
 * the package itself is a dev dependency, which is where running from source finds it.
 */
function scalarAssets(): string {
  const built = path.join(__dirname, '..', '..', 'docs-assets');
  if (existsSync(built)) return built;
  return path.join(
    path.dirname(createRequire(__filename).resolve('@scalar/api-reference')),
    'browser',
  );
}

const SCALAR_SCRIPT = '/api/docs/assets/standalone.js';
router.use(
  '/docs/assets',
  express.static(scalarAssets(), { index: false, dotfiles: 'deny' }),
  // Not on to the docs page below, which would answer any path with 200
  (_req, res) => {
    res.status(404).end();
  },
);

/** The colours of the app, on the variables that Scalar reads. */
const HOUSE_COLORS = `
.light-mode { --scalar-color-accent: #0b7d4c; --scalar-background-1: #ffffff; --scalar-background-2: #f3f6f8; --scalar-background-3: #e6ecf0; --scalar-border-color: #d6dee4; --scalar-color-1: #0b1116; --scalar-color-2: #3b4752; --scalar-color-3: #5d6b78; }
.dark-mode { --scalar-color-accent: #3bff9e; --scalar-background-1: #08090b; --scalar-background-2: #10151b; --scalar-background-3: #1d2731; --scalar-border-color: #293640; --scalar-color-1: #edf3f6; --scalar-color-2: #b4bec7; --scalar-color-3: #8b96a6; }
`;

const scalar = apiReference({
  url: '/api/openapi.json',
  cdn: SCALAR_SCRIPT,
  // The default fonts come from a third-party host; the system fonts do
  withDefaultFonts: false,
  customCss: HOUSE_COLORS,
  // Nothing may go to a third party from this origin
  telemetry: false,
  mcp: { disabled: true },
  agent: { disabled: true },
  hideClientButton: true,
  showDeveloperTools: 'never',
});

/**
 * Let the docs page run its inline start script, which the app's Content-Security-Policy
 * (script-src 'self') refuses. Only this response is widened, by the hash of that one script.
 * @param req - The request
 * @param res - The response
 * @param next - Passed on to Scalar's handler
 */
const docsPage: RequestHandler<never, string> = (req, res, next) => {
  const send = res.send.bind(res);
  res.send = (body) => {
    const html = body ?? '';
    const policy = res.getHeader('Content-Security-Policy');
    const hashes = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
      (script) => `'sha256-${createHash('sha256').update(script[1]).digest('base64')}'`,
    );
    if (typeof policy === 'string') {
      res.setHeader(
        'Content-Security-Policy',
        policy.replace(/(^|;)(\s*script-src\s)([^;]*)/, `$1$2$3 ${hashes.join(' ')}`),
      );
    }
    return send(body);
  };
  scalar(req, res, next);
};

router.use('/docs', docsPage);

export { router as openApiRouter };
