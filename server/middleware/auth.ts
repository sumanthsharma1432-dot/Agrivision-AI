/**
 * AgriVision AI - User Scoping & Authentication Middleware
 * Enforces the rule: "Users must only access their own fields and scans."
 */

import { NextFunction, Request, Response } from 'express';
import { db } from '../db/database.ts';
import { User, UserRole } from '../db/schema.ts';

// Extend Express Request type
export interface AuthenticatedRequest extends Request {
  userId?: string;
  user?: User;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  // Extract user identity from headers, Authorization header, or query param
  const headerUserId = req.headers['x-user-id'] as string | undefined;
  const authHeader = req.headers['authorization'] as string | undefined;
  const queryUserId = req.query.userId as string | undefined;

  let resolvedUserId: string | undefined = headerUserId;

  if (!resolvedUserId && authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      resolvedUserId = authHeader.substring(7).trim();
    }
  }

  if (!resolvedUserId && queryUserId) {
    resolvedUserId = queryUserId;
  }

  if (!resolvedUserId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Provide x-user-id header or Authorization Bearer token.'
    });
  }

  const user = db.getUserById(resolvedUserId);
  if (!user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: `User '${resolvedUserId}' is not recognized in AgriVision AI database.`
    });
  }

  req.userId = resolvedUserId;
  req.user = user;
  next();
}

/**
 * Strict authentication guard
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.userId || !req.user) {
    return res.status(401).json({
      error: 'Authentication Required',
      message: 'Provide x-user-id header or Authorization Bearer token.'
    });
  }
  next();
}

export function isAdmin(req: AuthenticatedRequest): boolean {
  return req.user?.role === 'admin';
}

export function requireRoles(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.userId || !req.user) {
      return res.status(401).json({
        error: 'Authentication Required',
        message: 'Provide x-user-id header or Authorization Bearer token.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `This operation requires one of these roles: ${roles.join(', ')}.`
      });
    }

    next();
  };
}

export const requireAdmin = requireRoles('admin');
export const requireCatalogEditor = requireRoles('admin', 'curator');
