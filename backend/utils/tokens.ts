import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { env } from '../config/env.ts';

export interface AccessTokenPayload {
  sub: string;
  role: 'user' | 'admin';
  email: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  remember: boolean;
  type: 'refresh';
}

export const REFRESH_COOKIE_NAME = 'vanta_rt';

export function signAccessToken(user: { id: string; role: 'user' | 'admin'; email: string }): string {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
      type: 'access',
    },
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenTtl as jwt.SignOptions['expiresIn'] }
  );
}

export function signRefreshToken(userId: string, remember: boolean): string {
  const days = remember ? env.rememberMeDays : env.refreshTokenTtlDays;
  return jwt.sign(
    {
      sub: userId,
      jti: crypto.randomUUID(),
      remember,
      type: 'refresh',
    },
    env.jwtRefreshSecret,
    { expiresIn: `${days}d` }
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;
  if (!decoded || decoded.type !== 'access' || !decoded.sub) {
    throw new Error('Invalid access token');
  }
  return decoded;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as RefreshTokenPayload;
  if (!decoded || decoded.type !== 'refresh' || !decoded.sub) {
    throw new Error('Invalid refresh token');
  }
  return decoded;
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateResetToken(): { raw: string; hashed: string } {
  const raw = crypto.randomBytes(32).toString('hex');
  return { raw, hashed: hashToken(raw) };
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

export function setRefreshCookie(req: Request, res: Response, token: string, remember: boolean): void {
  const days = remember ? env.rememberMeDays : env.refreshTokenTtlDays;
  const maxAge = days * 24 * 60 * 60 * 1000;
  const secure = isHttpsRequest(req);

  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    partitioned: secure,
    path: '/api/auth',
    maxAge,
  });
}

export function clearRefreshCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    partitioned: secure,
    path: '/api/auth',
  });
}
