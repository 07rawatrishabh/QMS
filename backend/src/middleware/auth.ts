import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface JwtPayload {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  organizationId: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') 
    ? authHeader.slice(7) 
    : req.headers['x-access-token'] as string;

  if (!token) {
    res.status(401).json({ error: 'No token provided', message: 'Authentication required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as JwtPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token', message: 'Token is invalid or expired' });
  }
}

/** Optional auth — populates req.user if token present but doesn't block */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : req.headers['x-access-token'] as string;

  if (token) {
    try {
      req.user = jwt.verify(token, config.jwtSecret) as JwtPayload;
    } catch {
      // ignore
    }
  }
  next();
}
