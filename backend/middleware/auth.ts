import type { NextFunction, Request, Response } from 'express';
import { User } from '../models/User.ts';
import { verifyAccessToken } from '../utils/tokens.ts';

export interface AuthenticatedRequest extends Request {
  auth?: {
    userId: string;
    role: 'user' | 'admin';
    email: string;
  };
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Authentication required. Please sign in.' });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({ message: 'Invalid authorization header.' });
      return;
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select('role email');
    if (!user) {
      res.status(401).json({ message: 'Account no longer exists.' });
      return;
    }

    req.auth = {
      userId: String(user._id),
      role: user.role,
      email: user.email,
    };

    next();
  } catch {
    res.status(401).json({ message: 'Session expired or invalid. Please sign in again.' });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.auth) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }
  if (req.auth.role !== 'admin') {
    res.status(403).json({ message: 'Administrator privileges required.' });
    return;
  }
  next();
}

export function verifyCookieCsrf(req: Request, res: Response, next: NextFunction): void {
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'XMLHttpRequest') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through to 403
    }
  }

  res.status(403).json({ message: 'Cross-site request blocked.' });
}
