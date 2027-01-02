import crypto from 'crypto';

import { OrgRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createGuardrails, generateSecret, generateURI, verifySync } from 'otplib';

import { prisma } from '../../config/database';
import { env } from '../../config/env';
import {
  SecretBoxError,
  decryptSecret,
  encryptSecret,
  isEncrypted,
  secretContext,
} from '../../lib/secret-box';
import type { AuthPayload } from '../../middleware/auth';
import { AppError } from '../../middleware/errorHandler';
import { ERR } from '../../utils/error-messages';
import { findOrThrow } from '../../utils/find-or-throw';
import { logger } from '../../utils/logger';
import { logAudit } from '../audit/audit.service';
import { acceptInvitation } from '../invitations/invitations.service';
import { redeemableInviteRole } from '../orgs/org-roles';
import { isPerson } from '../service-accounts/person';

const SALT_ROUNDS = 12;

let refusedHash: Promise<string> | undefined;
/** A bcrypt hash nobody knows the password of, made once: what a refused account is compared with */
function refusedAccountHash(): Promise<string> {
  refusedHash ??= bcrypt.hash(crypto.randomBytes(16).toString('hex'), SALT_ROUNDS);
  return refusedHash;
}
// Made at startup, so the first refused sign-in costs no more than later ones
void refusedAccountHash();
const ACCESS_TOKEN_TTL = '4h';
const REFRESH_TOKEN_TTL_DAYS = 30;

/**
 * The context a user's 2FA secret is sealed with.
 * @param userId - The user
 * @returns The context
 */
function twoFactorContext(userId: string): string {
  return secretContext('user', 'twoFactorSecret', userId);
}

// otplib 13 refuses secrets under 16 bytes, but otplib 12 generated 10-byte secrets, and
// users who set up 2FA before the upgrade still hold one. Verification accepts them; new
// secrets keep otplib 13's default length.
const LEGACY_MIN_SECRET_BYTES = 10;
const MAX_SECRET_BYTES = 64;
const TOTP_GUARDRAILS = createGuardrails({ MIN_SECRET_BYTES: LEGACY_MIN_SECRET_BYTES });

/**
 * Whether a TOTP secret is base32 of a length verification accepts.
 * @param secret - The plain secret
 * @returns Whether otplib can check a code against it
 */
function usableTotpSecret(secret: string): boolean {
  const match = /^([A-Z2-7]+)=*$/i.exec(secret);
  if (!match) return false;
  const bytes = Math.floor((match[1].length * 5) / 8);
  return bytes >= LEGACY_MIN_SECRET_BYTES && bytes <= MAX_SECRET_BYTES;
}

const UNREADABLE_ADMIN =
  '2FA cannot be checked for this account. Ask an administrator to reset it.';
const UNREADABLE_SETUP = 'This 2FA setup cannot be read. Start the setup again.';

/**
 * Answers a stored 2FA secret that does not open: a log line naming the user and the
 * reason, never the value, and a defined 500.
 * @param userId - The user the secret belongs to
 * @param reason - Why it did not open
 * @param message - What the user is told to do
 * @throws {AppError} 500 TWO_FACTOR_UNREADABLE
 */
function unreadableTwoFactor(userId: string, reason: string, message: string): never {
  logger.error('2FA secret cannot be opened', { userId, reason });
  throw new AppError(500, message, 'TWO_FACTOR_UNREADABLE');
}

/**
 * Checks and spends a code against a stored 2FA secret. A sealed value is opened with the
 * user's context. A value still in plain text (a setup that finished while the migration
 * ran) is checked as is and, on a right code, sealed in the same request; the write is
 * conditional on the plain value, so two requests racing can't seal it twice. A value that
 * does not open answers a defined 500 (see unreadableTwoFactor).
 * @param user - The user, with the step of their last accepted code
 * @param user.id
 * @param user.twoFactorLastStep
 * @param stored - The value as the database keeps it
 * @param code - The six-digit code the user typed
 * @param unreadable - What the user is told when the value does not open
 * @returns Whether the code was valid and not used before
 */
async function checkTwoFactorCode(
  user: { id: string; twoFactorLastStep: number | null },
  stored: string,
  code: string,
  unreadable: string,
): Promise<boolean> {
  if (isEncrypted(stored)) {
    let secret: string;
    try {
      secret = decryptSecret(stored, twoFactorContext(user.id));
    } catch (err) {
      if (!(err instanceof SecretBoxError)) throw err;
      return unreadableTwoFactor(user.id, err.reason, unreadable);
    }
    if (!usableTotpSecret(secret)) {
      return unreadableTwoFactor(user.id, 'secret-unusable', unreadable);
    }
    return spendTotp(user, secret, code);
  }

  if (!usableTotpSecret(stored)) {
    return unreadableTwoFactor(user.id, 'plaintext-unusable', unreadable);
  }
  const spent = await spendTotp(user, stored, code);
  if (spent) {
    const { count } = await prisma.user.updateMany({
      where: { id: user.id, twoFactorSecret: stored },
      data: { twoFactorSecret: encryptSecret(stored, twoFactorContext(user.id)) },
    });
    if (count === 1) logger.info('Plain 2FA secret sealed on use', { userId: user.id });
  }
  return spent;
}

/**
 * Check a TOTP code against a user's secret and spend it, so it can't be used again.
 * otplib 13's verifySync returns `{ valid }`, not a boolean: an object is always truthy,
 * so the field is what decides. The tolerance reaches one period back and none ahead, for a code
 * typed at the edge of one. A code of the step last accepted, or of an earlier one, is refused, and
 * the step is stored with a conditional update so two requests racing with one code can't both pass.
 * @param user - The user, with the step of their last accepted code
 * @param user.id
 * @param user.twoFactorLastStep
 * @param secret - The user's TOTP secret, opened
 * @param token - The six-digit code the user typed
 * @returns Whether the code was valid and not used before
 */
async function spendTotp(
  user: { id: string; twoFactorLastStep: number | null },
  secret: string,
  token: string,
): Promise<boolean> {
  // otplib throws for a token of another shape; for the user it is simply a wrong code
  if (!/^\d{6}$/.test(token)) return false;
  const result = verifySync({
    token,
    secret,
    guardrails: TOTP_GUARDRAILS,
    epochTolerance: [30, 0],
    ...(user.twoFactorLastStep !== null && { afterTimeStep: user.twoFactorLastStep }),
  });
  // The union also holds the HOTP result, which has no time step
  if (result.valid !== true || !('timeStep' in result)) return false;
  const { count } = await prisma.user.updateMany({
    where: {
      id: user.id,
      OR: [{ twoFactorLastStep: null }, { twoFactorLastStep: { lt: result.timeStep } }],
    },
    data: { twoFactorLastStep: result.timeStep },
  });
  return count === 1;
}

function generateTokens(userId: string) {
  const accessToken = jwt.sign({ userId } as AuthPayload, env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  });
  const refreshToken = crypto.randomBytes(48).toString('hex');
  return { accessToken, refreshToken };
}

/**
 * Register a new user account. Requires an invite code unless this is the first user (admin bootstrap).
 * @param data - Registration data including email, username, displayName, password, and optional inviteCode
 * @param data.email
 * @param data.username
 * @param data.displayName
 * @param data.password
 * @param data.inviteCode
 * @param data.invitationToken
 * @returns The created user with access and refresh tokens
 * @throws {AppError} 403 if invite code is missing, invalid, expired, or exhausted
 * @throws {AppError} 409 if email or username already taken
 */
export async function register(data: {
  email: string;
  username: string;
  displayName: string;
  password: string;
  inviteCode?: string;
  invitationToken?: string;
}) {
  // Validate invite code (required unless no users exist — first user is admin)
  const { getSiteSettings } = await import('../site-settings/site-settings.service');
  const settings = await getSiteSettings();

  if (settings.registrationMode === 'DISABLED') {
    throw new AppError(403, 'Registration is currently disabled', 'REGISTRATION_DISABLED');
  }

  // The built-in integration user is no person: it never ends the first-user bootstrap
  const userCount = await prisma.user.count({ where: { kind: 'PERSON' } });
  let invite: {
    id: string;
    orgId: string;
    role: string;
    createdBy: string;
    expiresAt: Date | null;
    uses: number;
    maxUses: number;
  } | null = null;

  if (data.invitationToken) {
    const invitation = await prisma.invitation.findUnique({
      where: { token: data.invitationToken },
    });
    if (
      invitation?.status !== 'PENDING' ||
      invitation.expiresAt < new Date() ||
      invitation.email.toLowerCase() !== data.email.toLowerCase()
    ) {
      throw new AppError(
        403,
        'This invitation is not valid, or it is for another email address',
        'INVALID_INVITE',
      );
    }
  } else if (userCount > 0 && settings.registrationMode === 'INVITE_ONLY') {
    if (!data.inviteCode) {
      throw new AppError(403, 'Registration requires an invite link', 'INVITE_REQUIRED');
    }
    invite = await prisma.inviteLink.findUnique({ where: { code: data.inviteCode } });
    if (!invite) {
      throw new AppError(403, 'Invalid invite code', 'INVALID_INVITE');
    }
    if (invite.expiresAt && invite.expiresAt < new Date()) {
      throw new AppError(403, 'Invite link has expired', 'INVITE_EXPIRED');
    }
    if (invite.uses >= invite.maxUses) {
      throw new AppError(403, 'Invite link has been fully used', 'INVITE_EXHAUSTED');
    }
  } else if (userCount > 0 && data.inviteCode) {
    // OPEN mode: still process invite code if provided (for org assignment)
    invite = await prisma.inviteLink.findUnique({ where: { code: data.inviteCode } });
    if (invite && invite.expiresAt && invite.expiresAt < new Date()) {
      invite = null;
    }
    if (invite && invite.uses >= invite.maxUses) {
      invite = null;
    }
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: data.email }, { username: data.username }] },
  });
  if (existing) {
    throw new AppError(409, 'Email or username already taken', 'CONFLICT');
  }

  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
  const account = {
    data: {
      email: data.email,
      username: data.username,
      displayName: data.displayName,
      passwordHash,
      // The first account of a new server runs it
      isAdmin: userCount === 0,
    },
    select: { id: true, email: true, username: true, displayName: true, createdAt: true },
  };
  const user = await prisma.$transaction(async (tx) => {
    if (userCount === 0) {
      // Of several who register at once, one is first
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('first-account'))`;
      if ((await tx.user.count({ where: { kind: 'PERSON' } })) > 0) {
        throw new AppError(403, 'Registration requires an invite link', 'INVITE_REQUIRED');
      }
    }
    const created = await tx.user.create(account);
    // Together with the account, so nobody ends up with one and no team
    if (data.invitationToken) await acceptInvitation(data.invitationToken, created.id, tx);
    return created;
  });

  // If invite was used, add user to the org and increment usage
  if (invite) {
    // Never more than the link's creator holds now (see redeemableInviteRole)
    const role = await redeemableInviteRole(invite.orgId, invite.createdBy, invite.role as OrgRole);
    await prisma.orgMembership.create({
      data: { userId: user.id, orgId: invite.orgId, role },
    });
    await prisma.inviteLink.update({
      where: { id: invite.id },
      data: { uses: { increment: 1 } },
    });
  }

  const { accessToken, refreshToken } = generateTokens(user.id);
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
    },
  });

  return { user, accessToken, refreshToken };
}

/**
 * Authenticate a user by email/username and password, with optional 2FA verification.
 * @param data - Login credentials including login (email or username), password, and optional twoFactorCode
 * @param data.login
 * @param data.password
 * @param data.twoFactorCode
 * @returns The authenticated user with access and refresh tokens
 * @throws {AppError} 401 if credentials invalid, 2FA code required, or 2FA code invalid
 */
export async function login(data: { login: string; password: string; twoFactorCode?: string }) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: data.login }, { username: data.login }],
    },
  });
  if (!user) {
    // Same cost as a known account, so timing doesn't show which logins exist
    await bcrypt.compare(data.password, await refusedAccountHash());
    throw new AppError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');
  }

  // The integration user and bots have no password hash to compare with: it is checked against a
  // real bcrypt hash, so the refusal takes as long as a wrong password and reads the same
  let valid: boolean;
  if (user.kind !== 'PERSON') {
    await bcrypt.compare(data.password, await refusedAccountHash());
    valid = false;
  } else {
    valid = await bcrypt.compare(data.password, user.passwordHash);
  }
  if (!valid) {
    logAudit({
      userId: user.id,
      action: 'login_failed',
      resourceType: 'user',
      resourceId: user.id,
      details: { reason: 'invalid_password', username: user.username },
    }).catch(() => {
      /* fire-and-forget */
    });
    throw new AppError(401, 'Invalid credentials', 'INVALID_CREDENTIALS');
  }

  // 2FA check
  if (user.twoFactorEnabled) {
    if (!data.twoFactorCode) {
      throw new AppError(401, '2FA code required', 'TWO_FACTOR_REQUIRED');
    }
    if (!user.twoFactorSecret) {
      throw new AppError(500, '2FA misconfigured');
    }
    if (
      !(await checkTwoFactorCode(user, user.twoFactorSecret, data.twoFactorCode, UNREADABLE_ADMIN))
    ) {
      throw new AppError(401, 'Invalid 2FA code', 'INVALID_TWO_FACTOR');
    }
  }

  const { accessToken, refreshToken } = generateTokens(user.id);
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
    },
  });

  // Audit: log successful login
  logAudit({
    userId: user.id,
    action: 'login',
    resourceType: 'user',
    resourceId: user.id,
    details: { username: user.username },
  }).catch(() => {
    /* fire-and-forget */
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
    },
    accessToken,
    refreshToken,
  };
}

/**
 * Rotate a refresh token, issuing a new access/refresh token pair and invalidating the old one.
 * @param refreshTokenValue - The current refresh token to rotate
 * @returns New access and refresh tokens
 * @throws {AppError} 401 if refresh token is invalid or expired
 */
export async function refresh(refreshTokenValue: string) {
  const tokenHash = crypto.createHash('sha256').update(refreshTokenValue).digest('hex');

  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored || stored.expiresAt < new Date() || !(await isPerson(stored.userId))) {
    throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH');
  }

  // Rotate: delete old, issue new
  await prisma.refreshToken.delete({ where: { id: stored.id } });

  const { accessToken, refreshToken: newRefreshToken } = generateTokens(stored.userId);
  const newHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');

  await prisma.refreshToken.create({
    data: {
      userId: stored.userId,
      tokenHash: newHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken: newRefreshToken };
}

/**
 * Log out by deleting the refresh token and recording an audit event.
 * @param userId - The user logging out
 * @param refreshTokenValue - Optional refresh token to invalidate
 * @returns Success indicator
 */
export async function logout(userId: string, refreshTokenValue?: string) {
  if (refreshTokenValue) {
    const tokenHash = crypto.createHash('sha256').update(refreshTokenValue).digest('hex');
    await prisma.refreshToken.deleteMany({ where: { tokenHash } });
  }

  // Audit: log logout
  logAudit({
    userId,
    action: 'logout',
    resourceType: 'user',
    resourceId: userId,
  }).catch(() => {
    /* fire-and-forget */
  });

  return { success: true };
}

/**
 * Begin 2FA setup by generating a TOTP secret and otpauth URL for QR code display.
 * @param userId - The user ID
 * @returns The TOTP secret and otpauth URL for authenticator app enrollment
 * @throws {AppError} 404 if user not found
 * @throws {AppError} 400 if 2FA is already enabled
 */
export async function enableTwoFactor(userId: string) {
  const user = await findOrThrow(
    prisma.user.findUnique({ where: { id: userId } }),
    ERR.USER_NOT_FOUND,
  );
  if (user.kind !== 'PERSON') throw new AppError(400, 'Only a person can set up 2FA');
  if (user.twoFactorEnabled) throw new AppError(400, '2FA already enabled');

  const secret = generateSecret();
  const otpauthUrl = generateURI({ label: user.email, issuer: 'Axiom', secret });

  // Store secret (not yet enabled — user must verify first)
  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorSecret: encryptSecret(secret, twoFactorContext(userId)),
      twoFactorLastStep: null,
    },
  });

  return { secret, otpauthUrl };
}

/**
 * Verify a TOTP code and activate 2FA on the user's account.
 * @param userId - The user ID
 * @param code - The TOTP code from the authenticator app
 * @returns Object indicating 2FA is now enabled
 * @throws {AppError} 400 if enable-2fa was not called first or code is invalid
 */
export async function verifyAndActivateTwoFactor(userId: string, code: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.twoFactorSecret) {
    throw new AppError(400, 'Call enable-2fa first');
  }

  if (!(await checkTwoFactorCode(user, user.twoFactorSecret, code, UNREADABLE_SETUP))) {
    throw new AppError(400, 'Invalid 2FA code');
  }

  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: true },
  });

  logAudit({
    userId,
    action: '2fa_enabled',
    resourceType: 'user',
    resourceId: userId,
  }).catch(() => {
    /* fire-and-forget */
  });

  return { enabled: true };
}

/**
 * Disable 2FA on a user's account after verifying a valid TOTP code.
 * @param userId - The user ID
 * @param code - The TOTP code to verify before disabling
 * @returns Object indicating 2FA is now disabled
 * @throws {AppError} 400 if 2FA is not enabled
 * @throws {AppError} 401 if TOTP code is invalid
 */
export async function disableTwoFactor(userId: string, code: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !user.twoFactorSecret) {
    throw new AppError(400, '2FA not enabled');
  }

  if (!(await checkTwoFactorCode(user, user.twoFactorSecret, code, UNREADABLE_ADMIN))) {
    throw new AppError(401, 'Invalid 2FA code');
  }

  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorLastStep: null },
  });

  logAudit({
    userId,
    action: '2fa_disabled',
    resourceType: 'user',
    resourceId: userId,
  }).catch(() => {
    /* fire-and-forget */
  });

  return { enabled: false };
}

const PASSWORD_RESET_TTL_HOURS = 1;

/**
 *
 * @param email
 */
export async function requestPasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.kind !== 'PERSON') return { success: true };

  logAudit({
    userId: user.id,
    action: 'password_reset_requested',
    resourceType: 'user',
    resourceId: user.id,
    details: { email: user.email },
  }).catch(() => {
    /* fire-and-forget */
  });

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

  const token = crypto.randomBytes(48).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_HOURS * 60 * 60 * 1000),
    },
  });

  const { emailQueue } = await import('../../email/queue');
  await emailQueue.add('password-reset', {
    to: user.email,
    recipientName: user.displayName,
    type: 'password_reset',
    title: 'Password Reset',
    body: 'You requested a password reset. Click the link below to set a new password. This link expires in 1 hour.',
    link: `/reset-password/${token}`,
  });

  return { success: true };
}

/**
 *
 * @param token
 * @param newPassword
 */
export async function resetPassword(token: string, newPassword: string) {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const stored = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });

  if (!stored || stored.expiresAt < new Date() || !(await isPerson(stored.userId))) {
    throw new AppError(400, 'Invalid or expired reset token', 'INVALID_RESET_TOKEN');
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await prisma.$transaction([
    prisma.user.update({ where: { id: stored.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.delete({ where: { id: stored.id } }),
    prisma.refreshToken.deleteMany({ where: { userId: stored.userId } }),
  ]);

  return { success: true };
}
