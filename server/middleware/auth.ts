/**
 * AgriVision AI - User Scoping & Authentication Middleware
 * Enforces the rule: "Users must only access their own fields and scans."
 */

import { NextFunction, Response } from 'express';
import { db } from '../db/database.ts';
import { User, UserRole } from '../db/schema.ts';
import {
  requireSupabaseSession,
  SupabaseAuthenticatedRequest,
} from './supabaseAuth.ts';

// Extend Express Request type
export interface AuthenticatedRequest extends SupabaseAuthenticatedRequest {
  userId?: string;
  user?: User;
}

export function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  return requireSupabaseSession(req, res, () => {
    const supabaseUser = req.supabaseUser!;
    const resolvedUserId = supabaseUser.id;
    const user = db.getUserById(resolvedUserId) ?? db.createUser({
      id: resolvedUserId,
      name: supabaseUser.user_metadata?.full_name || supabaseUser.phone || 'Farmer',
      phone_number: supabaseUser.phone || '',
      role: 'farmer',
    });

    req.userId = resolvedUserId;
    req.user = user;
    next();
  });
}

/**
 * Strict authentication guard
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.userId || !req.user) {
    return res.status(401).json({
      error: 'Authentication Required',
      message: 'A valid signed-in Supabase session is required.'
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
        message: 'A valid signed-in Supabase session is required.'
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
