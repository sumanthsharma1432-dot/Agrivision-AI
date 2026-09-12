/**
 * AgriVision AI - AI Agent Architecture Types
 * Standardized interfaces for tools, environmental risk analysis, and ScanAnalysis workflow
 */

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'UNKNOWN';

export interface EnvironmentalRiskAnalysis {
  level: RiskLevel;
  factors: string[];
  explanation: string;
}

export interface AgentToolParamSchema {
  type: string;
  description: string;
  enum?: string[];
  items?: { type: string };
}

export interface AgentTool<TParams = any, TResult = any> {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, AgentToolParamSchema>;
    required: string[];
  };
  execute: (params: TParams) => Promise<TResult>;
}

export interface NaturalTreatmentResult {
  available: boolean;
  name: string | null;
  ingredients: string[];
  preparation: string | null;
  application: string | null;
  precautions: string | null;
  source: string | null;
}

export interface CropDiseaseDetectionResult {
  crop_name: string;
  crop_id?: string;
  disease_name: string;
  disease_id?: string;
  confidence: number;
  severity: string;
  symptoms: string[];
  is_uncertain: boolean;
  notes?: string;
}

export interface ScanAnalysis {
  scan_id: string;

  field: {
    id: string;
    name: string;
    latitude: number;
    longitude: number;
  };

  crop: {
    name: string;
  };

  disease: {
    name: string;
    confidence: number;
    severity: string;
    symptoms: string[];
  };

  weather: {
    available: boolean;
    period_days: number;
    average_temperature: number | null;
    average_humidity: number | null;
    total_rainfall: number | null;
    rainy_days: number | null;
    daily_data: any[];
  };

  wind: {
    available: boolean;
    average_speed: number | null;
    dominant_direction: string | null;
    daily_data: any[];
  };

  risk: {
    level: RiskLevel;
    factors: string[];
    explanation: string;
  };

  treatment: NaturalTreatmentResult;

  prevention: string[];

  ai_explanation: string;

  disclaimer: string;
}
