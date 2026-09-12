import {
  DailyHistoricalWeatherRecord,
  HistoricalWeatherMetrics,
  HistoricalWeatherQuery,
  HistoricalWeatherResult,
  IHistoricalWeatherProvider
} from './types.ts';

const COMPASS_POINTS = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW',
  'W', 'WNW', 'NW', 'NNW'
];

export function degreesToCardinal(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS[index];
}

/**
 * Computes dominant wind direction using circular/vector averaging
 * to avoid discontinuity around 0°/360°
 */
export function calculateDominantWind(directions: number[]): { cardinal: string; degrees: number } | null {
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
  return {
    cardinal: degreesToCardinal(roundedDeg),
    degrees: roundedDeg
  };
}

/**
 * Open-Meteo Historical Archive Provider
 * Retrieves real historical reanalysis weather data from the open Open-Meteo Archive API.
 * Strictly adheres to non-fabrication policies: returns explicit UNAVAILABLE status on API errors or missing records.
 */
export class OpenMeteoHistoricalWeatherProvider implements IHistoricalWeatherProvider {
  public readonly name = 'Open-Meteo Historical Weather Archive';
  public readonly description = 'Global ERA5 / ECMWF historical archive reanalysis data (1940-present)';

  public async fetchHistoricalWeather(query: HistoricalWeatherQuery): Promise<HistoricalWeatherResult> {
    const { latitude, longitude, startDate, endDate } = query;

    // Validate coordinates
    if (isNaN(latitude) || isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return this.buildUnavailableResult(query, 'Invalid geographical coordinates provided.');
    }

    // Validate ISO date format YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
      return this.buildUnavailableResult(query, 'Dates must be formatted as YYYY-MM-DD.');
    }

    if (new Date(startDate) > new Date(endDate)) {
      return this.buildUnavailableResult(query, 'startDate cannot be after endDate.');
    }

    const apiUrl = new URL('https://archive-api.open-meteo.com/v1/archive');
    apiUrl.searchParams.set('latitude', latitude.toString());
    apiUrl.searchParams.set('longitude', longitude.toString());
    apiUrl.searchParams.set('start_date', startDate);
    apiUrl.searchParams.set('end_date', endDate);
    apiUrl.searchParams.set(
      'daily',
      'temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,relative_humidity_2m_mean,wind_speed_10m_max,wind_direction_10m_dominant'
    );
    apiUrl.searchParams.set('timezone', 'auto');

    try {
      const response = await fetch(apiUrl.toString(), {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'AgriVisionAI-HistoricalWeatherService/1.0'
        }
      });

      const data = (await response.json()) as {
        error?: boolean;
        reason?: string;
        daily?: {
          time?: string[];
          temperature_2m_mean?: (number | null)[];
          temperature_2m_max?: (number | null)[];
          temperature_2m_min?: (number | null)[];
          precipitation_sum?: (number | null)[];
          relative_humidity_2m_mean?: (number | null)[];
          wind_speed_10m_max?: (number | null)[];
          wind_direction_10m_dominant?: (number | null)[];
        };
      };

      if (!response.ok || data.error) {
        const errorReason = data.reason || `HTTP Error ${response.status}: Failed to retrieve historical weather.`;
        return this.buildUnavailableResult(query, errorReason);
      }

      const daily = data.daily;
      if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
        return this.buildUnavailableResult(query, 'No historical weather records returned for the requested timeframe.');
      }

      // Collect daily historical data
      const dailyRecords: DailyHistoricalWeatherRecord[] = [];
      const times: string[] = daily.time;
      const tempMeans: (number | null)[] = daily.temperature_2m_mean || [];
      const tempMaxs: (number | null)[] = daily.temperature_2m_max || [];
      const tempMins: (number | null)[] = daily.temperature_2m_min || [];
      const precipSums: (number | null)[] = daily.precipitation_sum || [];
      const humidityMeans: (number | null)[] = daily.relative_humidity_2m_mean || [];
      const windSpeedMaxs: (number | null)[] = daily.wind_speed_10m_max || [];
      const windDirDominants: (number | null)[] = daily.wind_direction_10m_dominant || [];

      for (let i = 0; i < times.length; i++) {
        const tMean = tempMeans[i] !== undefined && tempMeans[i] !== null ? Number(tempMeans[i]) : null;
        const tMax = tempMaxs[i] !== undefined && tempMaxs[i] !== null ? Number(tempMaxs[i]) : null;
        const tMin = tempMins[i] !== undefined && tempMins[i] !== null ? Number(tempMins[i]) : null;
        const precip = precipSums[i] !== undefined && precipSums[i] !== null ? Number(precipSums[i]) : null;
        const humidity = humidityMeans[i] !== undefined && humidityMeans[i] !== null ? Number(humidityMeans[i]) : null;
        const windSpd = windSpeedMaxs[i] !== undefined && windSpeedMaxs[i] !== null ? Number(windSpeedMaxs[i]) : null;
        const windDir = windDirDominants[i] !== undefined && windDirDominants[i] !== null ? Number(windDirDominants[i]) : null;

        dailyRecords.push({
          date: times[i],
          temperature_mean: tMean !== null ? Math.round(tMean * 10) / 10 : null,
          temperature_max: tMax !== null ? Math.round(tMax * 10) / 10 : null,
          temperature_min: tMin !== null ? Math.round(tMin * 10) / 10 : null,
          relative_humidity: humidity !== null ? Math.round(humidity * 10) / 10 : null,
          precipitation: precip !== null ? Math.round(precip * 10) / 10 : null,
          wind_speed: null,
          max_wind_speed: windSpd !== null ? Math.round(windSpd * 10) / 10 : null,
          wind_direction: windDir !== null ? Math.round(windDir) : null,
          wind_direction_cardinal: windDir !== null ? degreesToCardinal(windDir) : undefined
        });
      }

      // ==========================================
      // CALCULATE MANDATED AGGREGATE METRICS
      // ==========================================
      const validTempMeans = dailyRecords
        .map((r) => r.temperature_mean ?? (r.temperature_max !== null && r.temperature_min !== null ? (r.temperature_max + r.temperature_min) / 2 : null))
        .filter((t): t is number => t !== null && !isNaN(t));

      const validMaxTemps = dailyRecords.map((r) => r.temperature_max).filter((t): t is number => t !== null && !isNaN(t));
      const validMinTemps = dailyRecords.map((r) => r.temperature_min).filter((t): t is number => t !== null && !isNaN(t));
      const validHumidities = dailyRecords.map((r) => r.relative_humidity).filter((h): h is number => h !== null && !isNaN(h));
      const validPrecip = dailyRecords.map((r) => r.precipitation).filter((p): p is number => p !== null && !isNaN(p));
      const validMaxWindSpeeds = dailyRecords
        .map((r) => r.max_wind_speed)
        .filter((w): w is number => typeof w === 'number' && !isNaN(w));
      const validWindDirs = dailyRecords.map((r) => r.wind_direction).filter((d): d is number => d !== null && !isNaN(d));

      const avgTemp = validTempMeans.length > 0 ? validTempMeans.reduce((a, b) => a + b, 0) / validTempMeans.length : null;
      const maxTemp = validMaxTemps.length > 0 ? Math.max(...validMaxTemps) : null;
      const minTemp = validMinTemps.length > 0 ? Math.min(...validMinTemps) : null;
      const avgHumidity = validHumidities.length > 0 ? validHumidities.reduce((a, b) => a + b, 0) / validHumidities.length : null;
      const totalRainfall = validPrecip.length > 0 ? validPrecip.reduce((a, b) => a + b, 0) : null;
      const rainyDays = validPrecip.filter((p) => p > 0.1).length;
      const maxWindSpeed = validMaxWindSpeeds.length > 0 ? Math.max(...validMaxWindSpeeds) : null;

      const dominantWind = calculateDominantWind(validWindDirs);

      const metrics: HistoricalWeatherMetrics = {
        average_temperature: avgTemp !== null ? Math.round(avgTemp * 10) / 10 : null,
        max_temperature: maxTemp !== null ? Math.round(maxTemp * 10) / 10 : null,
        min_temperature: minTemp !== null ? Math.round(minTemp * 10) / 10 : null,
        average_humidity: avgHumidity !== null ? Math.round(avgHumidity * 10) / 10 : null,
        total_rainfall: totalRainfall !== null ? Math.round(totalRainfall * 10) / 10 : null,
        rainy_days: rainyDays,
        average_wind_speed: null,
        max_wind_speed: maxWindSpeed !== null ? Math.round(maxWindSpeed * 10) / 10 : null,
        dominant_wind_direction: dominantWind ? dominantWind.cardinal : null,
        dominant_wind_degrees: dominantWind ? dominantWind.degrees : null
      };

      const analysisSummary = `Actual historical weather retrieved via ${this.name} for ${query.startDate} to ${query.endDate} (${dailyRecords.length} days). Total rainfall: ${metrics.total_rainfall} mm across ${metrics.rainy_days} rainy days; Mean temperature: ${metrics.average_temperature}°C (Range: ${metrics.min_temperature}°C - ${metrics.max_temperature}°C); Mean relative humidity: ${metrics.average_humidity}%; Prevailing wind: ${metrics.dominant_wind_direction} (${metrics.dominant_wind_degrees}°) with a maximum daily wind speed of ${metrics.max_wind_speed} km/h.`;

      return {
        status: 'AVAILABLE',
        provider: this.name,
        latitude,
        longitude,
        startDate,
        endDate,
        daysCount: dailyRecords.length,
        metrics,
        dailyRecords,
        analysis_summary: analysisSummary
      };
    } catch (networkErr: any) {
      return this.buildUnavailableResult(query, `Network/Connectivity Error: ${networkErr.message}`);
    }
  }

  private buildUnavailableResult(query: HistoricalWeatherQuery, reason: string): HistoricalWeatherResult {
    return {
      status: 'UNAVAILABLE',
      provider: this.name,
      latitude: query.latitude,
      longitude: query.longitude,
      startDate: query.startDate,
      endDate: query.endDate,
      daysCount: 0,
      metrics: {
        average_temperature: null,
        max_temperature: null,
        min_temperature: null,
        average_humidity: null,
        total_rainfall: null,
        rainy_days: null,
        average_wind_speed: null,
        max_wind_speed: null,
        dominant_wind_direction: null,
        dominant_wind_degrees: null
      },
      dailyRecords: [],
      analysis_summary: `Historical weather data unavailable for the requested period (${query.startDate} to ${query.endDate}) at coordinates [${query.latitude}, ${query.longitude}]. Strict anti-fabrication policy enforced: No synthetic or forecast estimates substituted. Reason: ${reason}`,
      error: reason
    };
  }
}
