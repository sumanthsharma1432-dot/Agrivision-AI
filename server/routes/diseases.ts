import { Router, Request, Response } from 'express';
import { db } from '../db/database.ts';
import { authMiddleware, requireCatalogEditor } from '../middleware/auth.ts';

export const diseasesRouter = Router();

// GET /api/diseases - List diseases with verified source citations (supports ?crop_id= & ?q=)
diseasesRouter.get('/', (req: Request, res: Response) => {
  const cropId = req.query.crop_id as string | undefined;
  const query = req.query.q as string | undefined;

  let diseases;
  if (query) {
    diseases = db.searchVerifiedKnowledge(cropId, query);
  } else {
    diseases = db.getAllDiseases(cropId);
  }
  res.json({ count: diseases.length, diseases });
});

// GET /api/diseases/:id - Get disease with treatments
diseasesRouter.get('/:id', (req: Request, res: Response) => {
  const disease = db.getDiseaseById(req.params.id);
  if (!disease) {
    return res.status(404).json({ error: 'Not Found', message: `Disease '${req.params.id}' not found.` });
  }
  res.json({ disease });
});

// POST /api/diseases - Add verified disease to knowledge base
diseasesRouter.post('/', authMiddleware, requireCatalogEditor, (req: Request, res: Response) => {
  try {
    const { crop_id, disease_name, description, symptoms, severity, prevention, source } = req.body;
    const newDisease = db.createDisease({
      crop_id,
      disease_name,
      description: description || '',
      symptoms,
      severity: severity || 'moderate',
      prevention: prevention || '',
      source
    });
    res.status(201).json({ disease: newDisease, message: 'Verified disease record added to AgriVision AI Knowledge Base.' });
  } catch (err: any) {
    res.status(400).json({ error: 'Validation Error', message: err.message });
  }
});

// DELETE /api/diseases/:id - Delete disease record and cascade delete treatments
diseasesRouter.delete('/:id', authMiddleware, requireCatalogEditor, (req: Request, res: Response) => {
  const result = db.deleteDisease(req.params.id);
  if (!result.success) {
    return res.status(400).json({ error: 'Deletion Failed', message: result.error });
  }
  res.json({ success: true, message: `Disease '${req.params.id}' deleted successfully.` });
});
