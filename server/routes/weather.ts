import { Router, Request, Response } from 'express';
import { db } from '../db/database.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import {
  computePrevious30DaysRange,
  getActiveWeatherProvider,
  getHistoricalWeather,
  getHistoricalWind
} from '../services/weather/weather-service.ts';
import { WeatherAnalysis } from '../db/schema.ts';
import { buildWeatherAnalysis } from '../services/weather/build-weather-analysis.ts';

export const weatherRouter = Router();

/**
 * GET /api/weather/provider
 * Returns metadata about the currently active historical weather provider
 */
weatherRouter.get('/provider', (_req: Request, res: Response) => {
  res.json({
    activeProvider: getActiveWeatherProvider(),
    antiFabricationPolicy: 'Strict non-fabrication enforced: Missing or future ranges return explicit UNAVAILABLE status. Forecast data is never substituted for historical records.',
    windEpidemiologyGuardrail: 'Do not claim that wind caused a disease. Wind should only be treated as a supporting environmental factor.'
  });
});

/**
 * POST /api/weather/historical
 * Public or programmatic endpoint to test getHistoricalWeather(latitude, longitude, startDate, endDate)
 */
weatherRouter.post('/historical', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, startDate, endDate } = req.body;

    if (latitude === undefined || longitude === undefined || !startDate || !endDate) {
      return res.status(400).json({
        error: 'Missing Parameters',
        message: 'latitude, longitude, startDate, and endDate (YYYY-MM-DD) are required.'
      });
    }

    const latNum = Number(latitude);
    const lonNum = Number(longitude);

    if (isNaN(latNum) || isNaN(lonNum)) {
      return res.status(400).json({
        error: 'Invalid Coordinates',
        message: 'latitude and longitude must be valid numeric coordinates.'
      });
    }

    const weatherResult = await getHistoricalWeather(latNum, lonNum, startDate, endDate);

    res.json({
      query: {
        latitude: latNum,
        longitude: lonNum,
        startDate,
        endDate
      },
      ...weatherResult
    });
  } catch (err: any) {
    res.status(500).json({
      error: 'Weather Service Error',
      message: err.message
    });
  }
});

/**
 * POST /api/weather/wind/historical
 * Dedicated Historical Wind Analysis Service endpoint.
 * Function: getHistoricalWind(latitude, longitude, startDate, endDate)
 * 
 * Calculates:
 * - Daily wind speed
 * - Average wind speed
 * - Maximum wind speed where available
 * - Daily wind direction (degrees & 8-point compass: N, NE, E, SE, S, SW, W, NW)
 * - Dominant wind direction (degrees & 8-point compass: N, NE, E, SE, S, SW, W, NW)
 * 
 * Strict non-causality rule:
 * - Does not claim that wind caused a disease.
 * - Wind is treated strictly as a supporting environmental factor.
 */
weatherRouter.post('/wind/historical', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, startDate, endDate } = req.body;

    if (latitude === undefined || longitude === undefined || !startDate || !endDate) {
      return res.status(400).json({
        error: 'Missing Parameters',
        message: 'latitude, longitude, startDate, and endDate (YYYY-MM-DD) are required for historical wind analysis.'
      });
    }

    const latNum = Number(latitude);
    const lonNum = Number(longitude);

    if (isNaN(latNum) || isNaN(lonNum)) {
      return res.status(400).json({
        error: 'Invalid Coordinates',
        message: 'latitude and longitude must be valid numbers.'
      });
    }

    const windResult = await getHistoricalWind(latNum, lonNum, startDate, endDate);

    res.json(windResult);
  } catch (err: any) {
    res.status(500).json({
      error: 'Wind Analysis Service Error',
      message: err.message
    });
  }
});

/**
 * POST /api/weather/scan/:scanId/analyze-30days
 * Retrieves historical weather AND wind for the previous 30 days ending on the scan date,
 * persists the calculation into WEATHER_ANALYSIS, and returns the result.
 */
weatherRouter.post('/scan/:scanId/analyze-30days', async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { scanId } = req.params;

  const scanResult = db.getScanById(scanId, userId);
  if (scanResult.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Not Found', message: `Scan '${scanId}' not found.` });
  }
  if (scanResult.error === 'FORBIDDEN') {
    return res.status(403).json({ error: 'Forbidden', message: `Access denied: Scan '${scanId}' belongs to another user.` });
  }

  const scan = scanResult.scan!;
  const fieldResult = db.getFieldById(scan.field_id, userId);
  if (!fieldResult.field) {
    return res.status(400).json({ error: 'Missing Field', message: 'Associated field coordinates could not be resolved.' });
  }

  const field = fieldResult.field;

  try {
    // 30 days ending on scan date
    const { startDate, endDate } = computePrevious30DaysRange(scan.scan_date);

    const [weatherResult, windResult] = await Promise.all([
      getHistoricalWeather(field.latitude, field.longitude, startDate, endDate),
      getHistoricalWind(field.latitude, field.longitude, startDate, endDate)
    ]);

    const weatherRecord: WeatherAnalysis = {
      id: `weather_${scan.id}`,
      scan_id: scan.id,
      ...buildWeatherAnalysis(weatherResult, windResult, startDate, endDate)
    };

    const saved = db.upsertWeatherAnalysis(weatherRecord);

    res.json({
      message: '30-day historical weather and wind analysis retrieved and persisted into WEATHER_ANALYSIS.',
      weather_analysis: saved
    });
  } catch (err: any) {
    res.status(500).json({
      error: 'Weather Ingestion Failed',
      message: err.message
    });
  }
});

/**
 * GET /api/weather/scan/:scanId/wind
 * Retrieves the structured wind analysis stored with the scan's weather analysis
 */
weatherRouter.get('/scan/:scanId/wind', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { scanId } = req.params;

  const scanResult = db.getScanById(scanId, userId);
  if (scanResult.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Not Found', message: `Scan '${scanId}' not found.` });
  }
  if (scanResult.error === 'FORBIDDEN') {
    return res.status(403).json({ error: 'Forbidden', message: `Access denied to scan '${scanId}'.` });
  }

  const analysis = db.getWeatherAnalysisByScanId(scanId);
  if (!analysis) {
    return res.status(404).json({
      error: 'Not Found',
      message: `No WEATHER_ANALYSIS record found for scan '${scanId}'.`
    });
  }

  if (!analysis.wind_analysis) {
    // If wind_analysis is not yet separated, build structured wind result from persisted metrics
    return res.json({
      scan_id: scanId,
      status: analysis.status,
      stored_with_weather: true,
      wind_summary: {
        average_wind_speed: analysis.average_wind_speed,
        max_wind_speed: analysis.max_wind_speed || null,
        dominant_wind_direction: analysis.dominant_wind_direction,
        dominant_wind_degrees: analysis.dominant_wind_degrees || null
      },
      environmental_role: {
        classification: 'supporting_environmental_factor',
        is_disease_cause: false,
        causality_guardrail:
          'Strict Scientific Guardrail: Wind does NOT cause plant disease. Wind is evaluated strictly as a supporting environmental factor.'
      }
    });
  }

  res.json({
    scan_id: scanId,
    stored_with_weather: true,
    wind_analysis: analysis.wind_analysis
  });
});

/**
 * GET /api/weather/scan/:scanId
 * Retrieves the persisted WEATHER_ANALYSIS record for a specific scan
 */
weatherRouter.get('/scan/:scanId', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { scanId } = req.params;

  const scanResult = db.getScanById(scanId, userId);
  if (scanResult.error === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Not Found', message: `Scan '${scanId}' not found.` });
  }
  if (scanResult.error === 'FORBIDDEN') {
    return res.status(403).json({ error: 'Forbidden', message: `Access denied to scan '${scanId}'.` });
  }

  const analysis = db.getWeatherAnalysisByScanId(scanId);
  if (!analysis) {
    return res.status(404).json({
      error: 'Not Found',
      message: `No WEATHER_ANALYSIS record found for scan '${scanId}'.`
    });
  }

  res.json({ weather_analysis: analysis });
});
