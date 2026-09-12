import { OpenMeteoHistoricalWeatherProvider } from './open-meteo-provider.ts';
import {
  HistoricalWeatherQuery,
  HistoricalWeatherResult,
  IHistoricalWeatherProvider
} from './types.ts';

// Default active provider
let activeWeatherProvider: IHistoricalWeatherProvider = new OpenMeteoHistoricalWeatherProvider();

/**
 * Configure or replace the historical weather provider
 * Supports testing, NOAA, Copernicus, NASA POWER, or custom meteorology service integrations
 */
export function setWeatherProvider(provider: IHistoricalWeatherProvider): void {
  activeWeatherProvider = provider;
}

export function getActiveWeatherProvider(): { name: string; description: string } {
  return {
    name: activeWeatherProvider.name,
    description: activeWeatherProvider.description
  };
}

/**
 * Computes the 30 calendar days ending on the scan date.
 * Example: For a scan date of 2026-08-30, endDate is 2026-08-30 and startDate is 2026-08-01 (30 days total).
 */
export function computePrevious30DaysRange(scanDateInput: string | Date): { startDate: string; endDate: string } {
  const end = new Date(scanDateInput);
  if (isNaN(end.getTime())) {
    throw new Error(`Invalid scan date supplied: "${scanDateInput}"`);
  }

  // Set time to noon UTC to avoid daylight saving shifts
  const endDateStr = end.toISOString().split('T')[0];

  const start = new Date(end);
  // Subtract 29 days so that startDate through endDate is exactly 30 days inclusive
  start.setUTCDate(start.getUTCDate() - 29);
  const startDateStr = start.toISOString().split('T')[0];

  return {
    startDate: startDateStr,
    endDate: endDateStr
  };
}

/**
 * Backend Function: getHistoricalWeather(latitude, longitude, startDate, endDate)
 * Mandated core backend signature.
 * Retrieves actual historical weather data from the abstracted historical provider.
 * Never fabricates weather data; returns explicit UNAVAILABLE status on missing data or API error.
 */
export async function getHistoricalWeather(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string
): Promise<HistoricalWeatherResult> {
  const query: HistoricalWeatherQuery = {
    latitude: Number(latitude),
    longitude: Number(longitude),
    startDate: startDate.trim(),
    endDate: endDate.trim()
  };

  return await activeWeatherProvider.fetchHistoricalWeather(query);
}

// Re-export Historical Wind Analysis Service
export {
  getHistoricalWind,
  degreesTo8PointCardinal,
  calculateDominantWind8,
  CARDINAL_POINTS_8
} from './wind-service.ts';
export * from './wind-types.ts';

