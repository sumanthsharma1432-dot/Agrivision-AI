export * from './wind-types.ts';
import { StructuredWindResult } from './wind-types.ts';

export interface HistoricalWeatherQuery {
  latitude: number;
  longitude: number;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface DailyHistoricalWeatherRecord {
  date: string;
  temperature_mean: number | null;
  temperature_max: number | null;
  temperature_min: number | null;
  relative_humidity: number | null;
  precipitation: number | null;
  wind_speed: number | null;
  max_wind_speed?: number | null;
  wind_direction: number | null; // degrees (0-360)
  wind_direction_cardinal?: string;
}

export interface HistoricalWeatherMetrics {
  average_temperature: number | null;
  max_temperature: number | null;
  min_temperature: number | null;
  average_humidity: number | null;
  total_rainfall: number | null;
  rainy_days: number | null;
  average_wind_speed: number | null;
  max_wind_speed?: number | null;
  dominant_wind_direction: string | null;
  dominant_wind_degrees: number | null;
}

export interface HistoricalWeatherResult {
  status: 'AVAILABLE' | 'UNAVAILABLE';
  provider: string;
  latitude: number;
  longitude: number;
  startDate: string;
  endDate: string;
  daysCount: number;
  metrics: HistoricalWeatherMetrics;
  dailyRecords: DailyHistoricalWeatherRecord[];
  analysis_summary: string;
  wind_analysis?: StructuredWindResult;
  error?: string;
  error_message?: string;
}

/**
 * Service Abstraction Interface
 * Enables plugging in alternative historical providers (e.g. NOAA, Copernicus, NASA POWER)
 */
export interface IHistoricalWeatherProvider {
  name: string;
  description: string;
  fetchHistoricalWeather(query: HistoricalWeatherQuery): Promise<HistoricalWeatherResult>;
}
