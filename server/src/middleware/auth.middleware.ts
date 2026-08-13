import { Request, Response, NextFunction } from 'express';
import { Role } from '../types/enums';
import { verifyAccessToken } from '../utils/token.utils';
import { prisma } from '../config/prisma';
import { AppError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    role: Role;
    avatarUrl?: string | null;
    sellerProfile?: {
      id: string;
      storeName: string;
      isVerified: boolean;
    } | null;
  };
}

export async function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Invalid authentication token format', 401));
    }

    const payload = verifyAccessToken(token);
    let user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            isVerified: true,
          },
        },
      },
    });

    // Fallback: If database was re-seeded or user ID migrated, lookup by email from JWT payload
    if (!user && payload.email) {
      user = await prisma.user.findUnique({
        where: { email: payload.email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
          sellerProfile: {
            select: {
              id: true,
              storeName: true,
              isVerified: true,
            },
          },
        },
      });
    }

    if (!user) {
      return next(new AppError('User belonging to this token no longer exists. Please log in again.', 401));
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
      avatarUrl: user.avatarUrl,
      sellerProfile: user.sellerProfile,
    };
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Access token expired. Please refresh your session.', 401));
    }
    return next(new AppError('Invalid authentication token', 401));
  }
}

export function requireRoles(...allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(`Access denied: Requires ${allowedRoles.join(' or ')} permissions`, 403)
      );
    }

    next();
  };
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = req.cookies?.accessToken || req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return next();
  }

  try {
    const decoded = verifyAccessToken(token);
    prisma.user
      .findFirst({
        where: {
          OR: [{ id: decoded.userId }, ...(decoded.email ? [{ email: decoded.email }] : [])],
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
          sellerProfile: { select: { id: true, storeName: true, isVerified: true } },
        },
      })
      .then((user) => {
        if (user) {
          req.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role as Role,
            avatarUrl: user.avatarUrl,
            sellerProfile: user.sellerProfile,
          };
        }
        next();
      })
      .catch(() => next());
  } catch {
    next();
  }
}
