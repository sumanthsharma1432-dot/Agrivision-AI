import { createClient, type User } from '@supabase/supabase-js';
import { NextFunction, Request, Response } from 'express';

export interface SupabaseAuthenticatedRequest extends Request {
  supabaseUser?: User;
}

let supabaseClient: ReturnType<typeof createClient> | null = null;

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  supabaseClient ??= createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  return supabaseClient;
}

export async function requireSupabaseSession(
  req: SupabaseAuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authorization = req.get('authorization');
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'A valid signed-in session is required.',
    });
  }

  const client = getSupabaseClient();
  if (!client) {
    return res.status(503).json({
      error: 'Authentication unavailable',
      message: 'Server authentication is not configured.',
    });
  }

  const { data, error } = await client.auth.getUser(match[1]);
  if (error || !data.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'The signed-in session is invalid or expired.',
    });
  }

  req.supabaseUser = data.user;
  return next();
}
