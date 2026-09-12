import { Router, Response } from 'express';
import { db } from '../db/database.ts';
import { authMiddleware, requireCatalogEditor } from '../middleware/auth.ts';

export const cropsRouter = Router();

// GET /api/crops - List all crops in catalog
cropsRouter.get('/', (req, res: Response) => {
  const crops = db.getAllCrops();
  res.json({ crops });
});

// GET /api/crops/:id - Get crop with linked diseases
cropsRouter.get('/:id', (req, res: Response) => {
  const crop = db.getCropById(req.params.id);
  if (!crop) {
    return res.status(404).json({ error: 'Not Found', message: `Crop '${req.params.id}' not found.` });
  }
  res.json({ crop });
});

// POST /api/crops - Expand catalog with new crop
cropsRouter.post('/', authMiddleware, requireCatalogEditor, (req, res: Response) => {
  try {
    const { crop_name, scientific_name, description } = req.body;
    const newCrop = db.createCrop({ crop_name, scientific_name, description });
    res.status(201).json({ crop: newCrop, message: 'Crop registered successfully in AgriVision AI Catalog.' });
  } catch (err: any) {
    res.status(400).json({ error: 'Validation Error', message: err.message });
  }
});

// DELETE /api/crops/:id - Delete crop (guarded by foreign key constraints)
cropsRouter.delete('/:id', authMiddleware, requireCatalogEditor, (req, res: Response) => {
  const result = db.deleteCrop(req.params.id);
  if (!result.success) {
    return res.status(400).json({ error: 'Deletion Failed', message: result.error });
  }
  res.json({ success: true, message: `Crop '${req.params.id}' deleted successfully.` });
});
