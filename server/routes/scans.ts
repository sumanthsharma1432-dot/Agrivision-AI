import { Router, Response } from 'express';
import { db } from '../db/database.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  computePrevious30DaysRange,
  getHistoricalWeather,
  getHistoricalWind
} from '../services/weather/weather-service.ts';
import { buildWeatherAnalysis } from '../services/weather/build-weather-analysis.ts';

export const scansRouter = Router();

// GET /api/scans - List ONLY current user's scans
scansRouter.get('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const fieldId = req.query.field_id as string | undefined;

  const scans = db.getUserScans(userId, fieldId);
  res.json({
    userId,
    count: scans.length,
    scans
  });
});

// GET /api/scans/:id - Get specific scan with ownership verification & joins
scansRouter.get('/:id', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const scanId = req.params.id;

  const result = db.getScanById(scanId, userId);

  if (result.error === 'NOT_FOUND') {
    return res.status(404).json({
      error: 'Not Found',
      message: `Scan '${scanId}' was not found in database.`
    });
  }

  if (result.error === 'FORBIDDEN') {
    return res.status(403).json({
      error: 'Forbidden',
      message: `Access denied: Scan '${scanId}' belongs to another user. Users must only access their own scans.`
    });
  }

  res.json({ scan: result.scan });
});

// POST /api/scans - Create a scan (validates field ownership & foreign keys, retrieves 30-day weather)
scansRouter.post('/', async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { field_id, image_url, crop_id, disease_id, confidence, status, weather, risk, scan_date } = req.body;

  if (!field_id || !image_url || !crop_id) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'field_id, image_url, and crop_id are required fields.'
    });
  }

  // Verify field ownership and coordinates
  const fieldResult = db.getFieldById(field_id, userId);
  if (fieldResult.error === 'NOT_FOUND') {
    return res.status(400).json({ error: 'Database Constraint Error', message: `Field ID '${field_id}' does not exist.` });
  }
  if (fieldResult.error === 'FORBIDDEN') {
    return res.status(403).json({ error: 'Forbidden', message: `Cannot create scan for field '${field_id}' belonging to another user.` });
  }

  const field = fieldResult.field!;

  try {
    let resolvedWeather: any = weather;

    // If weather analysis is not pre-supplied, retrieve the actual historical 30-day weather & wind
    if (!resolvedWeather) {
      const scanDateToUse = scan_date || new Date().toISOString();
      try {
        const { startDate, endDate } = computePrevious30DaysRange(scanDateToUse);
        const [weatherResult, windResult] = await Promise.all([
          getHistoricalWeather(field.latitude, field.longitude, startDate, endDate),
          getHistoricalWind(field.latitude, field.longitude, startDate, endDate)
        ]);

        resolvedWeather = buildWeatherAnalysis(weatherResult, windResult, startDate, endDate);
      } catch (weatherErr: any) {
        console.warn('Weather service fetch error, persisting UNAVAILABLE status:', weatherErr.message);
        const { startDate, endDate } = computePrevious30DaysRange(scanDateToUse);
        resolvedWeather = {
          start_date: startDate,
          end_date: endDate,
          status: 'UNAVAILABLE',
          average_temperature: null,
          max_temperature: null,
          min_temperature: null,
          average_humidity: null,
          total_rainfall: null,
          rainy_days: null,
          average_wind_speed: null,
          max_wind_speed: null,
          dominant_wind_direction: null,
          dominant_wind_degrees: null,
          wind_analysis: null,
          analysis_summary: `Historical weather data unavailable for the requested 30-day period ending ${endDate}. Strict anti-fabrication policy active.`,
          error_message: weatherErr.message
        };
      }
    }

    const scan = db.createScan(userId, {
      field_id,
      image_url,
      crop_id,
      disease_id: disease_id || null,
      confidence: confidence !== undefined ? Number(confidence) : 0.92,
      status: status || 'completed',
      weather: resolvedWeather,
      risk
    });

    res.status(201).json({ scan });
  } catch (err: any) {
    const status = err.message.includes('Authorization') ? 403 : 400;
    res.status(status).json({
      error: status === 403 ? 'Forbidden' : 'Database Constraint Error',
      message: err.message
    });
  }
});

// DELETE /api/scans/:id - Cascade delete scan and associated weather & risk records
scansRouter.delete('/:id', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const scanId = req.params.id;

  const result = db.deleteScan(scanId, userId);

  if (result.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Not Found', message: `Scan '${scanId}' not found.` });
  }

  if (result.error === 'FORBIDDEN') {
    return res.status(403).json({
      error: 'Forbidden',
      message: `Access denied: Cannot delete scan '${scanId}' belonging to another user.`
    });
  }

  res.json({
    success: true,
    message: `Scan '${scanId}' and associated WEATHER_ANALYSIS & SCAN_RISK records deleted.`
  });
});
