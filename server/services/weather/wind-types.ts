/**
 * Historical Wind Analysis Types & Structures
 * AgriVision AI - Environmental Epidemiology Engine
 * 
 * Strict Constraint: Wind is treated strictly as a supporting environmental factor.
 * Wind must never be identified as the etiologic cause of a plant disease.
 */

export type CardinalDirection8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface DailyWindRecord {
  date: string; // YYYY-MM-DD
  wind_speed: number | null; // Daily average wind speed (km/h)
  max_wind_speed: number | null; // Maximum sustained/gust wind speed where available (km/h)
  wind_direction_degrees: number | null; // 0-360 degrees
  wind_direction: CardinalDirection8 | null; // Converted 8-point compass: N, NE, E, SE, S, SW, W, NW
}

export interface WindDirectionDistribution {
  cardinal: CardinalDirection8;
  days_count: number;
  percentage: number;
}

export interface WindMetrics {
  average_wind_speed: number | null; // km/h
  max_wind_speed: number | null; // km/h
  dominant_wind_direction: CardinalDirection8 | null; // N, NE, E, SE, S, SW, W, NW
  dominant_wind_degrees: number | null; // 0-360
  speed_unit: 'km/h';
  total_days_analyzed: number;
  direction_distribution: WindDirectionDistribution[];
}

export interface EnvironmentalRoleAssessment {
  classification: 'supporting_environmental_factor';
  is_disease_cause: false;
  causality_guardrail: string;
  agronomic_role_summary: string;
}

export interface StructuredWindResult {
  status: 'AVAILABLE' | 'UNAVAILABLE';
  provider: string;
  latitude: number;
  longitude: number;
  start_date: string;
  end_date: string;
  days_count: number;
  metrics: WindMetrics;
  daily_records: DailyWindRecord[];
  environmental_role: EnvironmentalRoleAssessment;
  analysis_summary: string;
  error?: string;
  error_message?: string;
}
