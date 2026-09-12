import { Router, Response } from 'express';
import { db } from '../db/database.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';

export const fieldsRouter = Router();

// GET /api/fields - List ONLY current user's fields
fieldsRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const fields = db.getUserFields(userId);
  res.json({
    userId,
    count: fields.length,
    fields
  });
});

// GET /api/fields/:id - Get specific field with ownership verification
fieldsRouter.get('/:id', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const fieldId = req.params.id;

  const result = db.getFieldById(fieldId, userId);

  if (result.error === 'NOT_FOUND') {
    return res.status(404).json({
      error: 'Not Found',
      message: `Field '${fieldId}' was not found.`
    });
  }

  if (result.error === 'FORBIDDEN') {
    return res.status(403).json({
      error: 'Forbidden',
      message: `Access denied: Field '${fieldId}' belongs to another user. Users may only access their own fields.`
    });
  }

  res.json({ field: result.field });
});

// POST /api/fields - Create a field under current user
fieldsRouter.post('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { field_name, crop_id, latitude, longitude, location_name } = req.body;

  if (!field_name || !crop_id || latitude === undefined || longitude === undefined || !location_name) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'field_name, crop_id, latitude, longitude, and location_name are required.'
    });
  }

  try {
    const field = db.createField(userId, {
      field_name,
      crop_id,
      latitude: Number(latitude),
      longitude: Number(longitude),
      location_name
    });
    res.status(201).json({ field });
  } catch (err: any) {
    res.status(400).json({
      error: 'Database Constraint Error',
      message: err.message
    });
  }
});

// DELETE /api/fields/:id - Delete field with ownership verification
fieldsRouter.delete('/:id', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const fieldId = req.params.id;

  const result = db.deleteField(fieldId, userId);

  if (result.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Not Found', message: `Field '${fieldId}' not found.` });
  }

  if (result.error === 'FORBIDDEN') {
    return res.status(403).json({
      error: 'Forbidden',
      message: `Access denied: Cannot delete field '${fieldId}' belonging to another user.`
    });
  }

  res.json({ success: true, message: `Field '${fieldId}' and cascaded records deleted.` });
});
