/**
 * AgriVision AI - Backend Data Architecture Schema
 * Entity Definitions, Relations, and Constraints
 */

export type UserRole = 'admin' | 'curator' | 'farmer';

export interface User {
  id: string;
  name: string;
  phone_number: string;
  created_at: string;
  role: UserRole;
}

export interface Crop {
  id: string;
  crop_name: string;
  scientific_name: string;
  description: string;
}

export interface Disease {
  id: string;
  crop_id: string;
  disease_name: string;
  description: string;
  symptoms: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  prevention: string;
  source: string;
}

export interface Treatment {
  id: string;
  disease_id: string;
  treatment_name: string;
  treatment_type: 'cultural' | 'biological' | 'chemical' | 'organic';
  ingredients: string;
  preparation: string;
  application_method: string;
  frequency?: string;
  precautions: string;
  source: string;
}

export interface Field {
  id: string;
  user_id: string;
  field_name: string;
  crop_id: string;
  latitude: number;
  longitude: number;
  location_name: string;
  created_at: string;
}

export interface Scan {
  id: string;
  user_id: string;
  field_id: string;
  image_url: string;
  crop_id: string;
  disease_id: string | null;
  confidence: number;
  scan_date: string;
  status: 'pending' | 'completed' | 'failed' | 'flagged';
}

import { StructuredWindResult } from '../services/weather/wind-types.ts';

export interface WeatherAnalysis {
  id: string;
  scan_id: string;
  start_date: string;
  end_date: string;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  average_temperature: number | null;
  max_temperature?: number | null;
  min_temperature?: number | null;
  average_humidity: number | null;
  total_rainfall: number | null;
  rainy_days: number | null;
  average_wind_speed: number | null;
  max_wind_speed?: number | null;
  dominant_wind_direction: string | null;
  dominant_wind_degrees?: number | null;
  analysis_summary: string;
  provider?: string;
  error_message?: string;
  wind_analysis?: StructuredWindResult | null;
  daily_data?: Array<{
    date: string;
    temperature_mean: number | null;
    temperature_max: number | null;
    temperature_min: number | null;
    relative_humidity: number | null;
    precipitation: number | null;
    wind_speed: number | null;
    max_wind_speed?: number | null;
    wind_direction: number | null;
    wind_direction_cardinal?: string;
  }>;
}

export interface ScanRisk {
  id: string;
  scan_id: string;
  risk_level: 'low' | 'medium' | 'high' | 'severe';
  risk_factors: string[];
  explanation: string;
}

// Relational composite types for joined API responses
export interface FieldWithRelations extends Field {
  user?: User;
  crop?: Crop;
  scansCount?: number;
}

export interface ScanWithRelations extends Scan {
  user?: User;
  field?: Field;
  crop?: Crop;
  disease?: Disease | null;
  treatments?: Treatment[];
  weather_analysis?: WeatherAnalysis | null;
  scan_risk?: ScanRisk | null;
}

export interface DiseaseWithTreatments extends Disease {
  crop?: Crop;
  treatments?: Treatment[];
}

/**
 * SQL DDL Schema for AgriVision AI relational deployment
 * Defines all 8 entities, Primary Keys, Foreign Keys with ON DELETE actions, and Indexes.
 */
export const SQL_DDL_SCHEMA = `
-- ==========================================================
-- AgriVision AI Relational Database Schema
-- Standard ANSI SQL / PostgreSQL Compatible
-- ==========================================================

-- 1. USER Entity
CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(32) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. CROP Entity (Global Catalog)
CREATE TABLE crops (
    id VARCHAR(64) PRIMARY KEY,
    crop_name VARCHAR(128) NOT NULL UNIQUE,
    scientific_name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL
);

-- 3. DISEASE Entity (Citations to scientific sources)
CREATE TABLE diseases (
    id VARCHAR(64) PRIMARY KEY,
    crop_id VARCHAR(64) NOT NULL,
    disease_name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    symptoms TEXT NOT NULL,
    severity VARCHAR(32) CHECK (severity IN ('low', 'moderate', 'high', 'critical')) NOT NULL,
    prevention TEXT NOT NULL,
    source TEXT NOT NULL,
    CONSTRAINT fk_disease_crop FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE CASCADE
);
CREATE INDEX idx_diseases_crop_id ON diseases(crop_id);

-- 4. TREATMENT Entity (Curated agricultural prescriptions)
CREATE TABLE treatments (
    id VARCHAR(64) PRIMARY KEY,
    disease_id VARCHAR(64) NOT NULL,
    treatment_name VARCHAR(255) NOT NULL,
    treatment_type VARCHAR(32) CHECK (treatment_type IN ('cultural', 'biological', 'chemical', 'organic')) NOT NULL,
    ingredients TEXT NOT NULL,
    preparation TEXT NOT NULL,
    application_method TEXT NOT NULL,
    frequency TEXT NOT NULL,
    precautions TEXT NOT NULL,
    source TEXT NOT NULL,
    CONSTRAINT fk_treatment_disease FOREIGN KEY (disease_id) REFERENCES diseases(id) ON DELETE CASCADE
);
CREATE INDEX idx_treatments_disease_id ON treatments(disease_id);

-- 5. FIELD Entity (Scoped strictly to user)
CREATE TABLE fields (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    crop_id VARCHAR(64) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_fields_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_fields_crop FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE RESTRICT
);
CREATE INDEX idx_fields_user_id ON fields(user_id);
CREATE INDEX idx_fields_crop_id ON fields(crop_id);

-- 6. SCAN Entity (Scoped to user & field)
CREATE TABLE scans (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    field_id VARCHAR(64) NOT NULL,
    image_url TEXT NOT NULL,
    crop_id VARCHAR(64) NOT NULL,
    disease_id VARCHAR(64),
    confidence DECIMAL(5, 4) NOT NULL CHECK (confidence >= 0.0 AND confidence <= 1.0),
    scan_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status VARCHAR(32) CHECK (status IN ('pending', 'completed', 'failed', 'flagged')) NOT NULL,
    CONSTRAINT fk_scans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_scans_field FOREIGN KEY (field_id) REFERENCES fields(id) ON DELETE CASCADE,
    CONSTRAINT fk_scans_crop FOREIGN KEY (crop_id) REFERENCES crops(id) ON DELETE RESTRICT,
    CONSTRAINT fk_scans_disease FOREIGN KEY (disease_id) REFERENCES diseases(id) ON DELETE SET NULL
);
CREATE INDEX idx_scans_user_id ON scans(user_id);
CREATE INDEX idx_scans_field_id ON scans(field_id);
CREATE INDEX idx_scans_disease_id ON scans(disease_id);

-- 7. WEATHER_ANALYSIS Entity (1:1 / 1:N with SCAN)
CREATE TABLE weather_analyses (
    id VARCHAR(64) PRIMARY KEY,
    scan_id VARCHAR(64) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(32) DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'UNAVAILABLE')) NOT NULL,
    average_temperature DECIMAL(5, 2), -- °C (null if unavailable)
    max_temperature DECIMAL(5, 2),     -- °C
    min_temperature DECIMAL(5, 2),     -- °C
    average_humidity DECIMAL(5, 2),    -- %
    total_rainfall DECIMAL(6, 2),      -- mm
    rainy_days INT,
    average_wind_speed DECIMAL(5, 2),  -- km/h
    max_wind_speed DECIMAL(5, 2),      -- Peak wind speed km/h where available
    dominant_wind_direction VARCHAR(16),
    dominant_wind_degrees INT,
    analysis_summary TEXT NOT NULL,
    provider VARCHAR(128) DEFAULT 'Open-Meteo Historical Weather Archive',
    error_message TEXT,
    daily_data JSONB,
    wind_analysis JSONB,               -- Structured wind result (supporting environmental factor only, not disease cause)
    CONSTRAINT fk_weather_scan FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX idx_weather_scan_id ON weather_analyses(scan_id);

-- 8. SCAN_RISK Entity (Risk evaluation linked to SCAN)
CREATE TABLE scan_risks (
    id VARCHAR(64) PRIMARY KEY,
    scan_id VARCHAR(64) NOT NULL,
    risk_level VARCHAR(32) CHECK (risk_level IN ('low', 'medium', 'high', 'severe')) NOT NULL,
    risk_factors JSONB NOT NULL,
    explanation TEXT NOT NULL,
    CONSTRAINT fk_risk_scan FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX idx_risk_scan_id ON scan_risks(scan_id);
`.trim();
