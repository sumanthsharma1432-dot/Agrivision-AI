import { Router, Request, Response } from 'express';
import { db } from '../db/database.ts';
import { authMiddleware, requireCatalogEditor } from '../middleware/auth.ts';

export const treatmentsRouter = Router();

// GET /api/treatments - List treatments (optional disease_id filter)
treatmentsRouter.get('/', (req: Request, res: Response) => {
  const diseaseId = req.query.disease_id as string | undefined;
  const treatments = db.getAllTreatments(diseaseId);
  res.json({ count: treatments.length, treatments });
});

// GET /api/treatments/disease/:diseaseId - Retrieve verified treatments for disease or strict fallback
treatmentsRouter.get('/disease/:diseaseId', (req: Request, res: Response) => {
  const { diseaseId } = req.params;
  const result = db.getVerifiedTreatmentsForDisease(diseaseId);
  if (!result.hasVerifiedTreatments) {
    return res.status(200).json({
      disease_id: diseaseId,
      hasVerifiedTreatments: false,
      treatments: [],
      notice: 'No verified treatment information is currently available.',
      source_policy: 'Strict non-fabrication guardrail enforced: AI and system models must not invent treatment recipes.'
    });
  }
  res.json({
    disease_id: diseaseId,
    hasVerifiedTreatments: true,
    count: result.treatments.length,
    treatments: result.treatments
  });
});

// GET /api/treatments/:id - Get single treatment by ID
treatmentsRouter.get('/:id', (req: Request, res: Response) => {
  const treatment = db.getTreatmentById(req.params.id);
  if (!treatment) {
    return res.status(404).json({ error: 'Not Found', message: `Treatment '${req.params.id}' not found.` });
  }
  res.json({ treatment });
});

// POST /api/treatments - Add structured treatment record
treatmentsRouter.post('/', authMiddleware, requireCatalogEditor, (req: Request, res: Response) => {
  try {
    const {
      disease_id,
      treatment_name,
      treatment_type,
      ingredients,
      preparation,
      application_method,
      frequency,
      precautions,
      source
    } = req.body;

    const newTreatment = db.createTreatment({
      disease_id,
      treatment_name,
      treatment_type: treatment_type || 'chemical',
      ingredients,
      preparation: preparation || '',
      application_method: application_method || '',
      frequency: frequency || 'As recommended by regional agricultural extension advisory',
      precautions: precautions || '',
      source
    });
    res.status(201).json({
      treatment: newTreatment,
      message: 'Structured verified treatment record created successfully in knowledge base.'
    });
  } catch (err: any) {
    res.status(400).json({ error: 'Validation Error', message: err.message });
  }
});

// PUT /api/treatments/:id - Update editable treatment record
treatmentsRouter.put('/:id', authMiddleware, requireCatalogEditor, (req: Request, res: Response) => {
  try {
    const updated = db.updateTreatment(req.params.id, req.body);
    res.json({
      treatment: updated,
      message: 'Verified treatment record updated successfully.'
    });
  } catch (err: any) {
    res.status(400).json({ error: 'Update Failed', message: err.message });
  }
});

// DELETE /api/treatments/:id - Delete treatment record
treatmentsRouter.delete('/:id', authMiddleware, requireCatalogEditor, (req: Request, res: Response) => {
  const result = db.deleteTreatment(req.params.id);
  if (!result.success) {
    return res.status(400).json({ error: 'Deletion Failed', message: result.error });
  }
  res.json({ success: true, message: `Treatment '${req.params.id}' deleted successfully.` });
});

