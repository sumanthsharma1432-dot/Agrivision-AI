import { Router, Response } from 'express';
import { db } from '../db/database.ts';
import { AuthenticatedRequest, authMiddleware, requireAdmin } from '../middleware/auth.ts';

export const usersRouter = Router();

// GET /api/users - List all users in system
usersRouter.get('/', authMiddleware, requireAdmin, (req, res: Response) => {
  const users = db.getAllUsers();
  res.json({ users });
});

// GET /api/users/me - Current user context
usersRouter.get('/me', (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.user });
});

// POST /api/users - Create new user
usersRouter.post('/', (req, res: Response) => {
  const { name, phone_number, id } = req.body;
  if (!name || !phone_number) {
    return res.status(400).json({ error: 'Validation Error', message: 'name and phone_number are required' });
  }

  const user = db.createUser({ name, phone_number, id });
  res.status(201).json({ user });
});
