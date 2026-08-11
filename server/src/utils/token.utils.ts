import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { Role } from '../types/enums';

export interface TokenPayload {
  userId: string;
  email: string;
  role: Role;
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
}

export async function generateRefreshToken(payload: TokenPayload): Promise<string> {
  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });

  // Store refresh token in Redis with 7-day TTL (key: `refresh_token:<userId>:<token>`)
  const key = `refresh_token:${payload.userId}:${refreshToken}`;
  await redis.set(key, 'valid', 'EX', 7 * 24 * 60 * 60);

  return refreshToken;
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as TokenPayload;
    const key = `refresh_token:${payload.userId}:${token}`;
    const isValid = await redis.get(key);

    if (!isValid && redis.isReady()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function invalidateRefreshToken(userId: string, token: string): Promise<void> {
  const key = `refresh_token:${userId}:${token}`;
  await redis.del(key);
}

export function setRefreshTokenCookie(res: Response, token: string) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  });
}

export function clearRefreshTokenCookie(res: Response) {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/',
  });
}
