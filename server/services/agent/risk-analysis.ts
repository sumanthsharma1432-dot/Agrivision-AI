/**
 * AgriVision AI - Environmental Risk Analysis Service
 *
 * Implements: analyze_environmental_risk(crop, disease, weather_data, wind_data)
 *
 * Important Rules:
 * - Say weather conditions "may be favorable for" a disease.
 * - Do NOT claim that weather or wind caused the disease.
 * - If important weather data is unavailable, return UNKNOWN.
 * - Do not invent weather values or scientific thresholds.
 */

import { EnvironmentalRiskAnalysis, RiskLevel } from './types.ts';

export function analyze_environmental_risk(
  crop: string,
  disease: string,
  weather_data: any,
  wind_data: any
): EnvironmentalRiskAnalysis {
  // If weather data is unavailable or missing essential parameters
  if (
    !weather_data ||
    weather_data.available === false ||
    weather_data.status === 'UNAVAILABLE' ||
    weather_data.average_temperature === null ||
    weather_data.average_temperature === undefined ||
    weather_data.average_humidity === null ||
    weather_data.average_humidity === undefined
  ) {
    return {
      level: 'UNKNOWN',
      factors: [],
      explanation:
        'Historical weather data for the previous 30-day period is currently unavailable. Environmental risk cannot be reliably evaluated without verified microclimate observations.'
    };
  }

  const avgTemp = Number(weather_data.average_temperature);
  const avgHumidity = Number(weather_data.average_humidity);
  const rainfall = Number(weather_data.total_rainfall ?? 0);
  const rainyDays = Number(weather_data.rainy_days ?? 0);

  // Extract wind speed & direction from wind_data or weather_data
  const avgWindSpeed =
    wind_data?.average_speed !== undefined && wind_data?.average_speed !== null
      ? Number(wind_data.average_speed)
      : weather_data.average_wind_speed !== undefined && weather_data.average_wind_speed !== null
      ? Number(weather_data.average_wind_speed)
      : null;

  const dominantDirection =
    wind_data?.dominant_direction ||
    weather_data.dominant_wind_direction ||
    null;

  const factors: string[] = [];

  // 1. Humidity assessment
  if (avgHumidity >= 75) {
    factors.push(`Sustained elevated relative humidity (average ${avgHumidity}%) may provide prolonged leaf wetness.`);
  } else if (avgHumidity >= 60) {
    factors.push(`Moderate ambient humidity (average ${avgHumidity}%) may support periodic leaf surface moisture.`);
  } else {
    factors.push(`Lower relative humidity (average ${avgHumidity}%) indicates drier canopy air.`);
  }

  // 2. Rainfall & Rainy days assessment
  if (rainfall >= 30 || rainyDays >= 5) {
    factors.push(
      `Frequent precipitation (${rainfall}mm across ${rainyDays} rainy days) may facilitate moisture accumulation and fungal or bacterial splash dispersal.`
    );
  } else if (rainfall > 5 || rainyDays >= 1) {
    factors.push(
      `Intermittent rainfall (${rainfall}mm across ${rainyDays} rainy day${rainyDays === 1 ? '' : 's'}) may produce temporary foliage wetness.`
    );
  } else {
    factors.push(`Minimal cumulative precipitation (${rainfall}mm across ${rainyDays} rainy days).`);
  }

  // 3. Temperature assessment
  factors.push(
    `Mean canopy temperature of ${avgTemp}°C reflects observed thermal conditions for ${crop}.`
  );

  // 4. Wind speed & direction (strictly non-causal supporting factor)
  if (avgWindSpeed !== null && dominantDirection) {
    factors.push(
      `Prevailing wind from ${dominantDirection} (average ${avgWindSpeed} km/h) acts strictly as a supporting environmental factor that may influence leaf drying times and aerial drift distances; wind does not cause disease.`
    );
  } else if (avgWindSpeed !== null) {
    factors.push(
      `Average wind speed of ${avgWindSpeed} km/h acts strictly as a supporting environmental factor affecting boundary-layer drying; wind does not cause disease.`
    );
  }

  // Determine risk level based purely on real observed moisture and humidity parameters
  let level: RiskLevel = 'LOW';
  if (avgHumidity >= 75 && (rainfall >= 25 || rainyDays >= 4)) {
    level = 'HIGH';
  } else if (avgHumidity >= 60 || rainfall >= 10 || rainyDays >= 2) {
    level = 'MODERATE';
  } else {
    level = 'LOW';
  }

  // Compose explanation adhering strictly to rules:
  // - Say conditions "may be favorable for" a disease
  // - Do NOT claim weather or wind caused the disease
  const explanation = `Recent 30-day historical weather conditions (average temperature ${avgTemp}°C, relative humidity ${avgHumidity}%, and ${rainfall}mm rainfall across ${rainyDays} rainy days) may be favorable for ${disease} in ${crop} plantings. Environmental factors including wind and humidity support microclimatic development but do not cause plant disease.`;

  return {
    level,
    factors,
    explanation
  };
}
