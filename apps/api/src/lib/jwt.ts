import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import type { JWTPayload } from '@/types';

const ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET ?? 'gymflow-access-secret-change-in-production';
const REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ?? 'gymflow-refresh-secret-change-in-production';
const RESET_SECRET =
  process.env.JWT_RESET_SECRET ?? 'gymflow-reset-secret-change-in-production';

export function signAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
}

export function signRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyAccessToken(token: string): JWTPayload {
  return jwt.verify(token, ACCESS_SECRET) as JWTPayload;
}

export function verifyRefreshToken(token: string): JWTPayload {
  return jwt.verify(token, REFRESH_SECRET) as JWTPayload;
}

export function signResetToken(userId: string): string {
  return jwt.sign({ userId, purpose: 'password_reset' }, RESET_SECRET, { expiresIn: '1h' });
}

export function verifyResetToken(token: string): { userId: string; purpose: string } {
  return jwt.verify(token, RESET_SECRET) as { userId: string; purpose: string };
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function refreshTokenExpiry(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d;
}
