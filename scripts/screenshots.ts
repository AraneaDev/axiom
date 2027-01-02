/**
 * Takes a picture of every screen, in both themes and at two widths, from the seeded dev stack.
 *
 *   npm run screenshots -- --out <folder>          every route, to look at after a change in style
 *   npm run screenshots -- --out <folder> --only board,wiki
 *   npm run screenshots -- --docs                  the named pictures in docs/images/app/
 *
 * It fails when a route has no entry here, when a page logs an error and when one scrolls sideways.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

import { chromium, type Page } from '@playwright/test';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import ts from 'typescript';

const BASE = process.env.SCREENSHOT_URL ?? 'http://localhost:7000';
const LOGIN = { login: 'tim', password: 'password123' };
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://axiom:axiom_dev@localhost:5432/axiom?schema=public';
const ROOT = path.join(__dirname, '..');
const PROJECT = '/aranea-dev/axiom/axiom-mvp';
const DUTCH = '/voorbeeld/team-ai/ai-assistent';
const DASHBOARD = 'Release overview';

/** What the script made or found, for the routes that need an id. */
interface Ids {
  dashboard: string;
  approval: string;
  bot: string;
  sprint: string;
  form: string;
  issue: string;
}

/** Every route in the router and the address that shows it. Null: not a screen of its own. */
const ROUTES: Record<string, string | ((ids: Ids) => string) | null> = {
  '/': null,
  '*': '/no/such/page/here',
  '/f/:formSlug': '/f/feature-aanvraag',
  '/login': '/login',
  '/register': '/register',
  '/forgot-password': '/forgot-password',
  '/reset-password/:token': '/reset-password/demo',
  '/invitations/:token/accept': '/invitations/demo/accept',
  '/setup-2fa': '/setup-2fa',
  '/dashboard': '/dashboard',
  '/dashboards': '/dashboards',
  '/dashboards/:id': (ids) => `/dashboards/${ids.dashboard}`,
  '/dashboards/:id/edit': (ids) => `/dashboards/${ids.dashboard}/edit`,
  '/orgs/new': '/orgs/new',
  '/:org': '/aranea-dev',
  '/:org/teams': '/aranea-dev/teams',
  '/:org/teams/new': '/aranea-dev/teams/new',
  '/:org/:team': '/aranea-dev/axiom',
  '/:org/:team/members': '/aranea-dev/axiom/members',
  '/:org/:team/members/:username': '/aranea-dev/axiom/members/tim',
  '/:org/:team/projects': '/aranea-dev/axiom/projects',
  '/:org/:team/projects/new': '/aranea-dev/axiom/projects/new',
  '/notifications': '/notifications',
  '/approvals/agent': '/approvals/agent',
  '/approvals/agent/:id': (ids) => `/approvals/agent/${ids.approval}`,
  '/search': '/search?q=wiki',
  '/:org/approvals': '/aranea-dev/approvals',
  '/:org/analytics': '/voorbeeld/analytics',
  '/:org/:team/analytics': '/voorbeeld/team-ai/analytics',
  '/:org/:team/roadmap': '/voorbeeld/team-ai/roadmap',
  '/:org/settings': '/aranea-dev/settings',
  '/:org/settings/service-accounts': '/aranea-dev/settings/service-accounts',
  '/:org/settings/service-accounts/:id': (ids) =>
    `/aranea-dev/settings/service-accounts/${ids.bot}`,
  '/:org/settings/agent-approvals': '/aranea-dev/settings/agent-approvals',
  '/settings': '/settings',
  '/settings/profile': '/settings/profile',
  '/settings/security': '/settings/security',
  '/settings/tokens': '/settings/tokens',
  '/settings/connect-agent': '/settings/connect-agent',
  '/settings/notifications': '/settings/notifications',
  '/settings/agent-approvals': '/settings/agent-approvals',
  '/settings/github': '/settings/github',
  '/settings/github/callback': null,
  '/admin': '/admin',
  '/admin/users': '/admin/users',
  '/admin/settings': '/admin/settings',
  '/admin/audit-logs': '/admin/audit-logs',
  '/admin/landing': '/admin/landing',
  '/admin/security': '/admin/security',
  '/admin/github': '/admin/github',
  '/admin/github/created': null,
  '/admin/github/installed': null,
  '/:org/:team/:project': PROJECT,
  '/:org/:team/:project/board': `${PROJECT}/board`,
  '/:org/:team/:project/issues': `${PROJECT}/issues`,
  '/:org/:team/:project/issues/new': `${PROJECT}/issues/new`,
  '/:org/:team/:project/issues/:num': (ids) => `${PROJECT}/issues/${ids.issue}`,
  '/:org/:team/:project/backlog': `${PROJECT}/backlog`,
  '/:org/:team/:project/sprints/:sprintId/report': (ids) =>
    `${PROJECT}/sprints/${ids.sprint}/report`,
  '/:org/:team/:project/roadmap': `${DUTCH}/roadmap`,
  '/:org/:team/:project/milestones': `${DUTCH}/milestones`,
  '/:org/:team/:project/analytics': `${PROJECT}/analytics`,
  '/:org/:team/:project/time-report': `${DUTCH}/time-report`,
  '/:org/:team/:project/intake': `${DUTCH}/intake`,
  '/:org/:team/:project/settings': `${PROJECT}/settings`,
  '/:org/:team/:project/settings/labels': `${PROJECT}/settings/labels`,
  '/:org/:team/:project/settings/fields': `${DUTCH}/settings/fields`,
  '/:org/:team/:project/settings/templates': `${DUTCH}/settings/templates`,
  '/:org/:team/:project/settings/automation': `${PROJECT}/settings/automation`,
  '/:org/:team/:project/settings/workflow': `${PROJECT}/settings/workflow`,
  '/:org/:team/:project/settings/approvals': `${PROJECT}/settings/approvals`,
  '/:org/:team/:project/settings/github': `${PROJECT}/settings/github`,
  '/:org/:team/:project/settings/forms': `${DUTCH}/settings/forms`,
  '/:org/:team/:project/settings/forms/:formId': (ids) => `${DUTCH}/settings/forms/${ids.form}`,
  '/:org/:team/wiki': '/aranea-dev/axiom/wiki',
  '/:org/:team/wiki/new': '/aranea-dev/axiom/wiki/new',
  '/:org/:team/wiki/:space': '/aranea-dev/axiom/wiki/docs',
  '/:org/:team/wiki/:space/new': '/aranea-dev/axiom/wiki/docs/new',
  '/:org/:team/wiki/:space/:page': '/aranea-dev/axiom/wiki/docs/architecture',
  '/:org/:team/wiki/:space/:page/edit': '/aranea-dev/axiom/wiki/docs/getting-started/edit',
  '/:org/:team/wiki/:space/:page/history': '/aranea-dev/axiom/wiki/docs/architecture/history',
  '/:org/:team/wiki/:space/:page/diff': '/aranea-dev/axiom/wiki/docs/architecture/diff?from=1&to=1',
};

/** The pictures of the documentation site, by file name. */
const DOCS: Record<string, string | ((ids: Ids) => string)> = {
  board: `${PROJECT}/board`,
  issue: (ids) => `${PROJECT}/issues/${ids.issue}`,
  issues: `${PROJECT}/issues`,
  backlog: `${PROJECT}/backlog`,
  'sprint-report': (ids) => `${PROJECT}/sprints/${ids.sprint}/report`,
  wiki: '/aranea-dev/axiom/wiki/docs/architecture',
  dashboard: (ids) => `/dashboards/${ids.dashboard}`,
  automation: `${PROJECT}/settings/automation`,
  'connect-agent': '/settings/connect-agent',
  approval: (ids) => `/approvals/agent/${ids.approval}`,
  'service-accounts': '/aranea-dev/settings/service-accounts',
};

const SIGNED_OUT = new Set([
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password/:token',
  '/f/:formSlug',
]);

/** The routes as the router has them, with the nested ones written out. */
function routesInRouter(): string[] {
  const found = new Set<string>();
  for (const file of ['App.tsx', 'routes/project-routes.tsx', 'routes/admin-routes.tsx']) {
    const name = path.join(ROOT, 'frontend/src', file);
    const source = ts.createSourceFile(
      name,
      readFileSync(name, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const visit = (node: ts.Node, parent: string): void => {
      const tag = ts.isJsxElement(node)
        ? node.openingElement
        : ts.isJsxSelfClosingElement(node)
          ? node
          : undefined;
      let at = parent;
      if (tag?.tagName.getText() === 'Route') {
        const attribute = tag.attributes.properties.find(
          (one): one is ts.JsxAttribute => ts.isJsxAttribute(one) && one.name.getText() === 'path',
        );
        if (attribute?.initializer && ts.isStringLiteral(attribute.initializer)) {
          const own = attribute.initializer.text;
          at = own.startsWith('/') || own === '*' ? own : `${parent}/${own}`;
          found.add(at);
        }
      }
      node.forEachChild((child) => visit(child, at));
    };
    visit(source, '');
  }
  return [...found];
}

const WIDGETS = [
  { type: 'COUNT', title: 'Open bugs', query: 'type = Bug AND status != Done' },
  { type: 'COUNT', title: 'High priority', query: 'priority = HIGH' },
  { type: 'BAR', title: 'Issues by status', query: 'project = AXM GROUP BY status' },
  { type: 'TABLE', title: 'Latest changes', query: 'project = AXM ORDER BY updated DESC' },
];

type Session = { accessToken: string; refreshToken: string };

async function call<T>(method: string, url: string, token?: string, data?: unknown): Promise<T> {
  const response = await fetch(`${BASE}${url}`, {
    method,
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'Content-Type': 'application/json',
      ...(token && { Authorization: token }),
    },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${url}: ${response.status} ${text}`);
  return JSON.parse(text) as T;
}

/** Finds the ids in the seeded database, and makes what the seed doesn't have through the API. */
async function prepare(): Promise<{ session: Session; ids: Ids }> {
  const session = await call<Session>('POST', '/api/auth/login', undefined, LOGIN);
  const token = `Bearer ${session.accessToken}`;
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });
  try {
    const project = await prisma.project.findFirstOrThrow({ where: { prefix: 'AXM' } });
    const inProject = { projectId: project.id };
    const issue = await prisma.issue.findFirstOrThrow({
      where: inProject,
      orderBy: { number: 'asc' },
    });
    const sprint = await prisma.sprint.findFirstOrThrow({
      where: { ...inProject, status: 'COMPLETED' },
    });
    const form = await prisma.form.findFirstOrThrow({ where: { slug: 'ai-model-evaluatie' } });
    const bot = await prisma.serviceAccount.findFirstOrThrow();

    let dashboard = (await prisma.dashboard.findFirst({ where: { name: DASHBOARD } }))?.id;
    if (!dashboard) {
      dashboard = (
        await call<{ id: string }>('POST', '/api/dashboards', token, { name: DASHBOARD })
      ).id;
      for (const widget of WIDGETS) {
        await call('POST', `/api/dashboards/${dashboard}/widgets`, token, widget);
      }
    }

    const waiting = { status: 'PENDING' as const, expiresAt: { gt: new Date() } };
    if (!(await prisma.agentApproval.findFirst({ where: waiting }))) {
      const agent = await call<{ token: string }>('POST', '/api/users/me/tokens', token, {
        name: 'Release agent',
        scopes: ['issues:write', 'approvals:read'],
        expiresInDays: 1,
      });
      // A delete by an agent waits for a person, so nothing is removed here
      await call('POST', '/api/act', `Token ${agent.token}`, {
        action: 'issue.delete',
        key: `AXM-${issue.number}`,
      });
    }
    const approval = await prisma.agentApproval.findFirstOrThrow({ where: waiting });
    return {
      session,
      ids: {
        dashboard,
        approval: approval.id,
        bot: bot.userId,
        sprint: sprint.id,
        form: form.id,
        issue: String(issue.number),
      },
    };
  } finally {
    await prisma.$disconnect();
  }
}

/** A crashed tab can leave a call waiting for ever. */
function within<T>(ms: number, work: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer in ${ms} ms`)), ms);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

const PER_BROWSER = 12;

const calls: number[] = [];

/** The API answers 300 requests a minute, so wait for room before a page that asks a lot. */
async function pace(): Promise<void> {
  const recent = () => calls.filter((at) => at > Date.now() - 60_000);
  while (recent().length > 250) await new Promise((done) => setTimeout(done, 1000));
}

async function open(page: Page, url: string): Promise<void> {
  await pace();
  await page.goto(`${BASE}${url}`);
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => undefined);
  // Else a picture can catch a colour on its way to the other theme
  await page.addStyleTag({ content: '* { transition: none !important }' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

const setTheme = (page: Page, theme: string) =>
  page.evaluate(
    (dark) => document.documentElement.classList.toggle('dark', dark),
    theme === 'dark',
  );

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { out: { type: 'string' }, docs: { type: 'boolean' }, only: { type: 'string' } },
  });
  const out = path.resolve(values.out ?? path.join(ROOT, 'docs/images/app'));
  if (!values.docs && !values.out) throw new Error('Say where the pictures go: --out <folder>');
  const problems: string[] = [];
  for (const route of routesInRouter()) {
    if (!(route in ROUTES)) problems.push(`${route}: no entry in scripts/screenshots.ts`);
  }

  const { session, ids } = await prepare();
  const wanted = values.only?.split(',');
  const shots = Object.entries(values.docs ? DOCS : ROUTES)
    .filter(([, at]) => at !== null)
    .map(([key, at]) => ({
      key,
      url: typeof at === 'function' ? at(ids) : at!,
      file: key.replaceAll(/[/:*]+/g, '-').replace(/^-|-$/g, '') || 'not-found',
    }))
    .filter(({ file }) => !wanted || wanted.some((part) => file.includes(part)));
  const widths = values.docs ? [1280] : [1280, 2560];

  mkdirSync(out, { recursive: true });
  const contextFor = async (signedIn: boolean) => {
    const browser = await chromium.launch();
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    if (signedIn) {
      await context.addInitScript((tokens: Session) => {
        if (localStorage.getItem('accessToken')) return;
        localStorage.setItem('accessToken', tokens.accessToken);
        localStorage.setItem('refreshToken', tokens.refreshToken);
      }, session);
    }
    const newPage = async () => {
      const page = await context.newPage();
      page.on('request', (request) => {
        // Vite serves the app's own source under /src/api/, which the limiter never sees
        if (new URL(request.url()).pathname.startsWith('/api/')) calls.push(Date.now());
      });
      if (values.docs) {
        // The Dutch demo organization is there for the other screens, not for the documentation
        await page.route('**/api/orgs', async (route) => {
          const response = await route.fetch();
          const orgs = (await response.json()) as { slug: string }[];
          await route.fulfill({ response, json: orgs.filter((org) => org.slug !== 'voorbeeld') });
        });
      }
      return page;
    };
    return { newPage, close: () => browser.close() };
  };

  const shoot = async (page: Page, { key, url, file }: (typeof shots)[number]) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await open(page, url);
    // Over the request limit the app takes you for signed out, and that is a picture of nothing
    if (!SIGNED_OUT.has(key) && (await page.getByRole('link', { name: 'Sign in' }).count()) > 0) {
      await new Promise((done) => setTimeout(done, 30_000));
      throw new Error('signed out, most likely by the request limit');
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: Math.round((width * 10) / 16) });
      for (const theme of ['dark', 'light']) {
        await setTheme(page, theme);
        await page.waitForTimeout(250);
        const name = values.docs ? `${file}-${theme}.png` : `${file}-${width}-${theme}.png`;
        await page.screenshot({ path: path.join(out, name) });
      }
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (over > 0) problems.push(`${key}: scrolls ${over} px sideways at ${width}`);
    }
    for (const error of errors) problems.push(`${key}: ${error}`);
    console.log(file);
  };

  const signedIn = shots.filter(({ key }) => !SIGNED_OUT.has(key));
  const signedOut = shots.filter(({ key }) => SIGNED_OUT.has(key));
  // Every screen gets a fresh tab, and two or three are open at once
  const lane = async (queue: typeof shots, withSession: boolean) => {
    let browser = await contextFor(withSession);
    let taken = 0;
    const attempt = async (shot: (typeof shots)[number]) => {
      // A fresh browser now and then keeps the memory down
      if (++taken % PER_BROWSER === 0) {
        await within(5000, browser.close()).catch(() => undefined);
        browser = await contextFor(withSession);
      }
      const page = await browser.newPage();
      try {
        await within(60_000, shoot(page, shot));
      } finally {
        await within(5000, page.close()).catch(() => undefined);
      }
    };
    for (let next = queue.shift(); next; next = queue.shift()) {
      const shot = next;
      await attempt(shot)
        .catch((error: unknown) => {
          console.warn(`${shot.key}: once more, after ${String(error).split('\n')[0]}`);
          taken = PER_BROWSER - 1;
          return attempt(shot);
        })
        .catch((error: unknown) => problems.push(`${shot.key}: ${String(error).split('\n')[0]}`));
    }
    await within(5000, browser.close()).catch(() => undefined);
  };
  await Promise.all([lane(signedIn, true), lane(signedIn, true), lane(signedOut, false)]);
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
