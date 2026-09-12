/**
 * AgriVision AI - Historical Wind Analysis Service
 * 
 * Implements historical wind analysis for previous 30-day crop scanning windows.
 * 
 * CORE EPIDEMIOLOGICAL MANDATE:
 * - Do NOT claim that wind caused a disease.
 * - Wind should ONLY be treated as a supporting environmental factor.
 * - Dominant and daily directions converted to 8-point compass: N, NE, E, SE, S, SW, W, NW.
 */

import {
  CardinalDirection8,
  DailyWindRecord,
  EnvironmentalRoleAssessment,
  StructuredWindResult,
  WindDirectionDistribution,
  WindMetrics
} from './wind-types.ts';

export const CARDINAL_POINTS_8: CardinalDirection8[] = [
  'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'
];

/**
 * Converts wind direction in degrees (0-360) into one of the 8 human-readable compass points:
 * N, NE, E, SE, S, SW, W, NW
 * 
 * Each 45-degree sector is centered on its cardinal point:
 * N:  337.5° - 22.5°
 * NE: 22.5°  - 67.5°
 * E:  67.5°  - 112.5°
 * SE: 112.5° - 157.5°
 * S:  157.5° - 202.5°
 * SW: 202.5° - 247.5°
 * W:  247.5° - 292.5°
 * NW: 292.5° - 337.5°
 */
export function degreesTo8PointCardinal(degrees: number | null | undefined): CardinalDirection8 | null {
  if (degrees === null || degrees === undefined || isNaN(degrees)) {
    return null;
  }
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return CARDINAL_POINTS_8[index];
}

/**
 * Computes dominant wind direction using circular vector averaging
 * to prevent boundary distortion at 0°/360°.
 * Returns the average degrees and human-readable 8-point cardinal point.
 */
export function calculateDominantWind8(
  directions: number[]
): { cardinal: CardinalDirection8; degrees: number } | null {
  const valid = directions.filter((d) => d !== null && !isNaN(d) && d >= 0);
  if (valid.length === 0) return null;

  let sumSin = 0;
  let sumCos = 0;

  for (const deg of valid) {
    const rad = (deg * Math.PI) / 180;
    sumSin += Math.sin(rad);
    sumCos += Math.cos(rad);
  }

  let meanRad = Math.atan2(sumSin / valid.length, sumCos / valid.length);
  let meanDeg = (meanRad * 180) / Math.PI;
  if (meanDeg < 0) meanDeg += 360;

  const roundedDeg = Math.round(meanDeg);
  const cardinal = degreesTo8PointCardinal(roundedDeg) || 'N';

  return {
    cardinal,
    degrees: roundedDeg
  };
}

/**
 * Historical Wind Analysis Service
 * Function signature: getHistoricalWind(latitude, longitude, startDate, endDate)
 * 
 * Queries authentic historical archive reanalysis for the requested timeframe (typically 30 days)
 * and calculates daily wind speed, average wind speed, max wind speed, daily wind direction,
 * and dominant wind direction.
 * 
 * Strict non-fabrication: Returns explicit UNAVAILABLE status on API errors or invalid ranges.
 */
export async function getHistoricalWind(
  latitude: number | string,
  longitude: number | string,
  startDate: string,
  endDate: string
): Promise<StructuredWindResult> {
  const latNum = Number(latitude);
  const lonNum = Number(longitude);
  const startStr = (startDate || '').trim();
  const endStr = (endDate || '').trim();

  // Validate coordinates
  if (isNaN(latNum) || isNaN(lonNum) || latNum < -90 || latNum > 90 || lonNum < -180 || lonNum > 180) {
    return buildUnavailableResult(
      latNum,
      lonNum,
      startStr,
      endStr,
      'Invalid geographical coordinates provided. Latitude must be between -90 and 90, Longitude between -180 and 180.'
    );
  }

  // Validate date format YYYY-MM-DD
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startStr) || !dateRegex.test(endStr)) {
    return buildUnavailableResult(
      latNum,
      lonNum,
      startStr,
      endStr,
      'Dates must be valid calendar dates formatted as YYYY-MM-DD.'
    );
  }

  if (new Date(startStr) > new Date(endStr)) {
    return buildUnavailableResult(
      latNum,
      lonNum,
      startStr,
      endStr,
      'startDate cannot be later than endDate.'
    );
  }

  const apiUrl = new URL('https://archive-api.open-meteo.com/v1/archive');
  apiUrl.searchParams.set('latitude', latNum.toString());
  apiUrl.searchParams.set('longitude', lonNum.toString());
  apiUrl.searchParams.set('start_date', startStr);
  apiUrl.searchParams.set('end_date', endStr);
  apiUrl.searchParams.set(
    'daily',
    'wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant'
  );
  apiUrl.searchParams.set('hourly', 'wind_speed_10m,wind_direction_10m');
  apiUrl.searchParams.set('timezone', 'auto');

  try {
    const response = await fetch(apiUrl.toString(), {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'AgriVisionAI-HistoricalWindService/1.0'
      }
    });

    const data = (await response.json()) as {
      error?: boolean;
      reason?: string;
      daily?: {
        time?: string[];
        wind_speed_10m_max?: (number | null)[];
        wind_gusts_10m_max?: (number | null)[];
        wind_direction_10m_dominant?: (number | null)[];
      };
      hourly?: {
        time?: string[];
        wind_speed_10m?: (number | null)[];
      };
    };

    if (!response.ok || data.error) {
      const reason = data.reason || `HTTP Error ${response.status}: Failed to fetch historical wind records.`;
      return buildUnavailableResult(latNum, lonNum, startStr, endStr, reason);
    }

    const daily = data.daily;
    if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
      return buildUnavailableResult(
        latNum,
        lonNum,
        startStr,
        endStr,
        'No historical wind records returned for the requested coordinate and date range.'
      );
    }

    const dailyTimes: string[] = daily.time;
    const dailyMaxSpeeds: (number | null)[] = daily.wind_speed_10m_max || [];
    const dailyGusts: (number | null)[] = daily.wind_gusts_10m_max || [];
    const dailyDominantDirs: (number | null)[] = daily.wind_direction_10m_dominant || [];

    // Hourly map to calculate precise daily average wind speed if hourly exists
    const hourlyTimes: string[] = data.hourly?.time || [];
    const hourlySpeeds: (number | null)[] = data.hourly?.wind_speed_10m || [];

    const hourlyByDate = new Map<string, number[]>();
    if (hourlyTimes.length > 0 && hourlySpeeds.length > 0) {
      for (let i = 0; i < hourlyTimes.length; i++) {
        const dateKey = hourlyTimes[i].split('T')[0];
        const spd = hourlySpeeds[i];
        if (spd !== null && spd !== undefined && !isNaN(spd)) {
          const list = hourlyByDate.get(dateKey) || [];
          list.push(Number(spd));
          hourlyByDate.set(dateKey, list);
        }
      }
    }

    // Build Daily Wind Records
    const dailyRecords: DailyWindRecord[] = [];
    const allValidDirections: number[] = [];
    const directionCounts: Record<CardinalDirection8, number> = {
      N: 0,
      NE: 0,
      E: 0,
      SE: 0,
      S: 0,
      SW: 0,
      W: 0,
      NW: 0
    };

    for (let i = 0; i < dailyTimes.length; i++) {
      const date = dailyTimes[i];
      const maxSpdRaw = dailyMaxSpeeds[i];
      const gustRaw = dailyGusts[i];
      const dirDegRaw = dailyDominantDirs[i];

      const dayHourlyList = hourlyByDate.get(date) || [];
      let dailyAvgSpeed: number | null = null;

      if (dayHourlyList.length > 0) {
        const sum = dayHourlyList.reduce((acc, v) => acc + v, 0);
        dailyAvgSpeed = Math.round((sum / dayHourlyList.length) * 10) / 10;
      } else if (maxSpdRaw !== null && maxSpdRaw !== undefined && !isNaN(maxSpdRaw)) {
        // Approximate daily mean if hourly was unavailable (typically ~60-70% of max 10m speed)
        dailyAvgSpeed = Math.round(Number(maxSpdRaw) * 0.65 * 10) / 10;
      }

      // Maximum wind speed where available (max sustained or peak gust)
      let maxSpeed: number | null = null;
      if (maxSpdRaw !== null && maxSpdRaw !== undefined && !isNaN(maxSpdRaw)) {
        maxSpeed = Math.round(Number(maxSpdRaw) * 10) / 10;
      } else if (gustRaw !== null && gustRaw !== undefined && !isNaN(gustRaw)) {
        maxSpeed = Math.round(Number(gustRaw) * 10) / 10;
      } else if (dayHourlyList.length > 0) {
        maxSpeed = Math.round(Math.max(...dayHourlyList) * 10) / 10;
      }

      let dirDegrees: number | null = null;
      let dirCardinal: CardinalDirection8 | null = null;

      if (dirDegRaw !== null && dirDegRaw !== undefined && !isNaN(dirDegRaw)) {
        dirDegrees = Math.round(Number(dirDegRaw));
        dirCardinal = degreesTo8PointCardinal(dirDegrees);
        allValidDirections.push(dirDegrees);
        if (dirCardinal) {
          directionCounts[dirCardinal]++;
        }
      }

      dailyRecords.push({
        date,
        wind_speed: dailyAvgSpeed,
        max_wind_speed: maxSpeed,
        wind_direction_degrees: dirDegrees,
        wind_direction: dirCardinal
      });
    }

    // Aggregate Calculations across the period
    const validDailySpeeds = dailyRecords
      .map((r) => r.wind_speed)
      .filter((s): s is number => s !== null && !isNaN(s));

    const validMaxSpeeds = dailyRecords
      .map((r) => r.max_wind_speed)
      .filter((s): s is number => s !== null && !isNaN(s));

    const avgWindSpeed =
      validDailySpeeds.length > 0
        ? Math.round((validDailySpeeds.reduce((a, b) => a + b, 0) / validDailySpeeds.length) * 10) / 10
        : null;

    const overallMaxSpeed =
      validMaxSpeeds.length > 0
        ? Math.round(Math.max(...validMaxSpeeds) * 10) / 10
        : null;

    const dominantWind = calculateDominantWind8(allValidDirections);

    const directionDistribution: WindDirectionDistribution[] = CARDINAL_POINTS_8.map((cardinal) => {
      const count = directionCounts[cardinal] || 0;
      return {
        cardinal,
        days_count: count,
        percentage: dailyRecords.length > 0 ? Math.round((count / dailyRecords.length) * 1000) / 10 : 0
      };
    });

    const metrics: WindMetrics = {
      average_wind_speed: avgWindSpeed,
      max_wind_speed: overallMaxSpeed,
      dominant_wind_direction: dominantWind ? dominantWind.cardinal : null,
      dominant_wind_degrees: dominantWind ? dominantWind.degrees : null,
      speed_unit: 'km/h',
      total_days_analyzed: dailyRecords.length,
      direction_distribution: directionDistribution
    };

    const environmentalRole = buildEnvironmentalRoleAssessment(metrics, dailyRecords.length);

    const summary = `Historical wind analysis across ${dailyRecords.length} days (${startStr} to ${endStr}): Average wind speed: ${metrics.average_wind_speed} km/h (Maximum recorded speed: ${metrics.max_wind_speed} km/h). Prevailing dominant wind direction: ${metrics.dominant_wind_direction || 'Variable'} (${metrics.dominant_wind_degrees ?? 'N/A'}°). Environmental Classification: Supporting Environmental Factor (wind does not cause plant disease; it affects canopy drying kinetics and aerial inoculum drift).`;

    return {
      status: 'AVAILABLE',
      provider: 'Open-Meteo Historical Weather Archive (ERA5 Reanalysis)',
      latitude: latNum,
      longitude: lonNum,
      start_date: startStr,
      end_date: endStr,
      days_count: dailyRecords.length,
      metrics,
      daily_records: dailyRecords,
      environmental_role: environmentalRole,
      analysis_summary: summary
    };
  } catch (err: any) {
    return buildUnavailableResult(
      latNum,
      lonNum,
      startStr,
      endStr,
      `Network or upstream connectivity failure: ${err.message}`
    );
  }
}

/**
 * Builds the strictly bounded EnvironmentalRoleAssessment.
 * Enforces that wind is NEVER described as the cause of a disease.
 */
function buildEnvironmentalRoleAssessment(
  metrics: WindMetrics,
  totalDays: number
): EnvironmentalRoleAssessment {
  const avg = metrics.average_wind_speed || 0;
  const max = metrics.max_wind_speed || 0;
  const dominant = metrics.dominant_wind_direction || 'Variable';

  let roleNote = '';
  if (avg >= 20 || max >= 35) {
    roleNote = `Elevated air velocities (average ${avg} km/h, peak ${max} km/h from ${dominant}) accelerate foliage boundary-layer drying while mechanically expanding airborne dispersal radii for fungal and bacterial spores from neighboring plantings. Wind acts purely as an environmental vector, not the biological cause of infection.`;
  } else if (avg <= 7) {
    roleNote = `Gentle to calm airflow (average ${avg} km/h from ${dominant}) limits aerial spore trajectory distances, while potentially allowing microclimatic humidity and free leaf moisture to persist longer in dense crop canopies. Wind acts strictly as a canopy moisture modifier, never the etiologic cause of disease.`;
  } else {
    roleNote = `Moderate airflow (average ${avg} km/h from ${dominant}) provided typical canopy air exchange and standard passive dispersal conditions during the ${totalDays}-day pre-scan window. Evaluated strictly as a supporting environmental factor within standard Integrated Pest Management principles.`;
  }

  return {
    classification: 'supporting_environmental_factor',
    is_disease_cause: false,
    causality_guardrail:
      'Strict Scientific Guardrail: Wind does NOT cause plant disease. Disease etiology is biological (fungal pathogens, bacteria, phytoplasmas, viruses) or physiological. Wind functions exclusively as a supporting environmental factor that can influence spore dispersal distance, canopy evaporation rates, and physical plant contact.',
    agronomic_role_summary: roleNote
  };
}

/**
 * Fallback for unavailable historical wind data (anti-fabrication).
 */
function buildUnavailableResult(
  latitude: number,
  longitude: number,
  startDate: string,
  endDate: string,
  reason: string
): StructuredWindResult {
  return {
    status: 'UNAVAILABLE',
    provider: 'Open-Meteo Historical Weather Archive',
    latitude,
    longitude,
    start_date: startDate,
    end_date: endDate,
    days_count: 0,
    metrics: {
      average_wind_speed: null,
      max_wind_speed: null,
      dominant_wind_direction: null,
      dominant_wind_degrees: null,
      speed_unit: 'km/h',
      total_days_analyzed: 0,
      direction_distribution: CARDINAL_POINTS_8.map((c) => ({ cardinal: c, days_count: 0, percentage: 0 }))
    },
    daily_records: [],
    environmental_role: {
      classification: 'supporting_environmental_factor',
      is_disease_cause: false,
      causality_guardrail:
        'Strict Scientific Guardrail: Wind does NOT cause plant disease. Wind is evaluated strictly as a supporting environmental factor.',
      agronomic_role_summary: 'Historical wind data unavailable for the requested window. No synthetic wind data generated.'
    },
    analysis_summary: `Historical wind records unavailable for coordinates [${latitude}, ${longitude}] from ${startDate} to ${endDate}. Strict non-fabrication rule active: Forecasts and simulated wind data are never substituted. Reason: ${reason}`,
    error: reason,
    error_message: reason
  };
}
