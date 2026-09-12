import { WeatherAnalysis } from '../../db/schema.ts';
import { HistoricalWeatherResult } from './types.ts';
import { StructuredWindResult } from './wind-types.ts';

export function buildWeatherAnalysis(
  weatherResult: HistoricalWeatherResult,
  windResult: StructuredWindResult,
  startDate: string,
  endDate: string
): Omit<WeatherAnalysis, 'id' | 'scan_id'> {
  return {
    start_date: startDate,
    end_date: endDate,
    status: weatherResult.status,
    average_temperature: weatherResult.metrics.average_temperature,
    max_temperature: weatherResult.metrics.max_temperature,
    min_temperature: weatherResult.metrics.min_temperature,
    average_humidity: weatherResult.metrics.average_humidity,
    total_rainfall: weatherResult.metrics.total_rainfall,
    rainy_days: weatherResult.metrics.rainy_days,
    average_wind_speed: windResult.metrics.average_wind_speed ?? weatherResult.metrics.average_wind_speed,
    max_wind_speed: windResult.metrics.max_wind_speed ?? weatherResult.metrics.max_wind_speed,
    dominant_wind_direction: windResult.metrics.dominant_wind_direction ?? weatherResult.metrics.dominant_wind_direction,
    dominant_wind_degrees: windResult.metrics.dominant_wind_degrees ?? weatherResult.metrics.dominant_wind_degrees,
    wind_analysis: windResult,
    analysis_summary: `${weatherResult.analysis_summary} Supporting wind factor: ${windResult.environmental_role.agronomic_role_summary}`,
    provider: weatherResult.provider,
    error_message: weatherResult.error || weatherResult.error_message,
    daily_data: weatherResult.dailyRecords.map((record, index) => {
      const windRecord = windResult.daily_records[index];
      return {
        date: record.date,
        temperature_mean: record.temperature_mean,
        temperature_max: record.temperature_max,
        temperature_min: record.temperature_min,
        relative_humidity: record.relative_humidity,
        precipitation: record.precipitation,
        wind_speed: windRecord?.wind_speed ?? record.wind_speed,
        max_wind_speed: windRecord?.max_wind_speed ?? record.max_wind_speed,
        wind_direction: windRecord?.wind_direction_degrees ?? record.wind_direction,
        wind_direction_cardinal: windRecord?.wind_direction ?? record.wind_direction_cardinal
      };
    })
  };
}
