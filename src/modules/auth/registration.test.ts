import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { prisma } from '../../config/database';
import app from '../../index';
import { cleanupTestContext, createTestContext, type TestContext } from '../../test/factory';
import { getSystemStats } from '../admin/admin.service';
import { GITHUB_INTEGRATION_USER_ID } from '../github/integration-user';
import { createInvitation } from '../invitations/invitations.service';

import * as authService from './auth.service';

const stamp = Date.now().toString(36);

/**
 * Register through the API, as the web app does.
 * @param name - The username, which also makes the email address
 * @param extra - More fields of the body
 */
function register(name: string, extra: Record<string, unknown> = {}) {
  return request(app)
    .post('/api/auth/register')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({
      email: `${name}@test.dev`,
      username: name,
      displayName: name,
      password: 'testpassword123',
      ...extra,
    });
}

describe('the first account of a new server', () => {
  beforeEach(async () => {
    await prisma.user.deleteMany({ where: { kind: 'PERSON' } });
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { username: { startsWith: `first-${stamp}` } } });
  });

  it('becomes platform admin, and the next one needs an invitation', async () => {
    // The built-in GitHub user is there from the start, and is no person
    expect(await prisma.user.count({ where: { id: GITHUB_INTEGRATION_USER_ID } })).toBe(1);
    expect((await getSystemStats()).totalUsers).toBe(0);
    expect((await register(`first-${stamp}`)).status).toBe(201);
    const second = await register(`first-${stamp}-b`);
    expect([second.status, second.body.error.code]).toEqual([403, 'INVITE_REQUIRED']);
    const first = await prisma.user.findUniqueOrThrow({ where: { username: `first-${stamp}` } });
    expect(first.isAdmin).toBe(true);
  });

  it('is one account when several register at once', async () => {
    // Straight to the service: over HTTP the requests arrive one after the other
    const answers = await Promise.allSettled(
      [1, 2, 3, 4].map((n) => {
        const username = `first-${stamp}-${n}`;
        return authService.register({
          email: `${username}@test.dev`,
          username,
          displayName: username,
          password: 'testpassword123',
        });
      }),
    );
    expect(answers.filter((answer) => answer.status === 'fulfilled')).toHaveLength(1);
    expect(await prisma.user.count({ where: { kind: 'PERSON' } })).toBe(1);
  });
});

describe('registering through an invitation', () => {
  let ctx: TestContext;
  const made: string[] = [];

  beforeAll(async () => {
    ctx = await createTestContext();
  });
  afterAll(async () => {
    await prisma.user.deleteMany({ where: { username: { in: made } } });
    await cleanupTestContext(ctx);
  });

  /**
   * An open invitation to the team for one person.
   * @param name - The username the invitation is meant for
   * @param data - Fields that differ
   */
  async function invite(name: string, data: Record<string, unknown> = {}) {
    made.push(name);
    return prisma.invitation.create({
      data: {
        email: `${name}@test.dev`,
        orgId: ctx.orgId,
        teamId: ctx.teamId,
        role: 'VIEWER',
        invitedBy: ctx.owner.id,
        expiresAt: new Date(Date.now() + 60_000),
        ...data,
      },
    });
  }

  it('gives an account in the team, without platform rights, and uses the invitation up', async () => {
    const name = `inv-${stamp}-a`;
    const { id, token } = await invite(name);
    expect((await register(name, { invitationToken: token })).status).toBe(201);
    const user = await prisma.user.findUniqueOrThrow({
      where: { username: name },
      include: { teamMemberships: true, orgMemberships: true },
    });
    expect(user.isAdmin).toBe(false);
    expect(user.teamMemberships.map((m) => [m.teamId, m.role])).toEqual([[ctx.teamId, 'VIEWER']]);
    expect(user.orgMemberships.map((m) => [m.orgId, m.role])).toEqual([[ctx.orgId, 'MEMBER']]);
    expect((await prisma.invitation.findUniqueOrThrow({ where: { id } })).status).toBe('ACCEPTED');
  });

  it('takes the address in other capitals', async () => {
    const name = `inv-${stamp}-caps`;
    const { token } = await invite(name, { email: `${name.toUpperCase()}@Test.dev` });
    expect((await register(name, { invitationToken: token })).status).toBe(201);
  });

  it('makes no account when joining fails', async () => {
    const name = `inv-${stamp}-half`;
    const { token } = await invite(name, { role: 'NO_SUCH_ROLE' });
    expect((await register(name, { invitationToken: token })).status).toBeGreaterThanOrEqual(400);
    expect(await prisma.user.count({ where: { username: name } })).toBe(0);
  });

  it('gives each invitation a long random token', async () => {
    const made = await createInvitation(ctx.orgId, ctx.owner.id, {
      email: `inv-${stamp}-token@test.dev`,
      teamId: ctx.teamId,
    });
    expect(made.token).toMatch(/^[a-f0-9]{64}$/);
  });

  it.each([
    ['of someone else', { email: 'other@test.dev' }],
    ['that expired', { expiresAt: new Date(Date.now() - 60_000) }],
    ['that was revoked', { status: 'REVOKED' }],
  ])('refuses an invitation %s and makes no account', async (_what, data) => {
    const name = `inv-${stamp}-${made.length}`;
    const { token } = await invite(name, data);
    const res = await register(name, { invitationToken: token });
    expect([res.status, res.body.error.code]).toEqual([403, 'INVALID_INVITE']);
    expect(await prisma.user.count({ where: { username: name } })).toBe(0);
  });
});
