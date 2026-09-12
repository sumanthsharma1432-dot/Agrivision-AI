/**
 * AgriVision AI - Single Crop Scan Agent Workflow
 *
 * Implements: analyze_crop_scan(params)
 *
 * Sequence:
 * User uploads crop image
 *         ↓
 * Identify selected field
 *         ↓
 * Get field location
 *         ↓
 * Detect crop/disease
 *         ↓
 * Get disease information
 *         ↓
 * Get previous 30 days weather
 *         ↓
 * Get previous 30 days wind
 *         ↓
 * Analyze environmental risk
 *         ↓
 * Get verified natural treatment
 *         ↓
 * Get prevention methods
 *         ↓
 * Generate simple farmer-friendly explanation
 *         ↓
 * Save scan
 *         ↓
 * Return final ScanAnalysis
 */

import { GoogleGenAI } from '@google/genai';
import { db } from '../../db/database.ts';
import {
  analyzeEnvironmentalRiskTool,
  detectCropDiseaseTool,
  getDiseaseInformationTool,
  getHistoricalWeatherTool,
  getHistoricalWindTool,
  getNaturalTreatmentTool,
  getPreventionMethodsTool,
  saveScanResultTool
} from './tools.ts';
import { ScanAnalysis } from './types.ts';

// Lazy initialized Gemini client for farmer-friendly explanation
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (process.env.GEMINI_API_KEY) {
    if (!geminiClient) {
      geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return geminiClient;
  }
  return null;
}

export interface AnalyzeCropScanParams {
  user_id: string;
  field_id: string;
  crop_image: string;
  scan_id?: string;
}

/**
 * Main Agent Workflow: analyze_crop_scan
 */
export async function analyze_crop_scan(params: {
  user_id: string;
  field_id: string;
  crop_image: string;
  scan_id?: string;
}): Promise<ScanAnalysis> {
  const { user_id, field_id, crop_image, scan_id } = params;

  // ==========================================
  // STEP 1 & 2: IDENTIFY SELECTED FIELD & DATA SAFETY
  // Users can only access their own fields
  // ==========================================
  if (!field_id || !field_id.trim()) {
    throw new Error('Missing required parameter: field_id is required to execute scan analysis.');
  }
  if (!user_id || !user_id.trim()) {
    throw new Error('Missing required parameter: user_id is required for scan authorization.');
  }

  const fieldLookup = db.getFieldById(field_id, user_id);
  if (fieldLookup.error === 'NOT_FOUND') {
    throw new Error(`Field not found: No registered field with ID '${field_id}' exists.`);
  }
  if (fieldLookup.error === 'FORBIDDEN' || !fieldLookup.field) {
    throw new Error(`Unauthorized Access: User '${user_id}' does not own field '${field_id}'. Access denied.`);
  }
  const field = fieldLookup.field;

  // Validate crop image
  if (!crop_image || !crop_image.trim()) {
    throw new Error('Invalid image: Please upload or provide a valid crop foliage image reference.');
  }

  // ==========================================
  // STEP 3: GET FIELD LOCATION & CROP CONTEXT
  // ==========================================
  const cropRecord = db.getCropById(field.crop_id);
  const cropName = cropRecord?.crop_name || 'Crop';
  const hasCoordinates =
    typeof field.latitude === 'number' &&
    typeof field.longitude === 'number' &&
    !isNaN(field.latitude) &&
    !isNaN(field.longitude) &&
    !(field.latitude === 0 && field.longitude === 0);

  // ==========================================
  // STEP 4: DETECT CROP / DISEASE (Tool 1)
  // ==========================================
  let detection;
  try {
    detection = await detectCropDiseaseTool.execute({
      image_url: crop_image,
      crop_hint: cropName,
      field_crop_id: field.crop_id
    });
  } catch (detErr: any) {
    throw new Error(`Disease detection failure: ${detErr.message || 'Unable to analyze crop image'}`);
  }

  const isLowConfidence = detection.confidence < 0.70 || detection.is_uncertain;

  // ==========================================
  // STEP 5: GET DISEASE INFORMATION (Tool 2)
  // ==========================================
  const diseaseRecord = await getDiseaseInformationTool.execute({
    disease_name: detection.disease_name,
    disease_id: detection.disease_id,
    crop_id: field.crop_id
  });

  const verifiedDiseaseName = diseaseRecord?.disease_name || detection.disease_name;
  const verifiedSeverity = diseaseRecord?.severity || detection.severity || 'moderate';

  let symptomsList = detection.symptoms;
  if ((!symptomsList || symptomsList.length === 0) && diseaseRecord?.symptoms) {
    symptomsList = diseaseRecord.symptoms
      .split(/[;.]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 5);
  }
  if (!symptomsList || symptomsList.length === 0) {
    symptomsList = ['Visible foliar discoloration and lesion formation'];
  }

  // ==========================================
  // STEP 6 & 7: GET 30 DAYS WEATHER & WIND (Tools 3 & 4)
  // Non-blocking: Workflow continues if weather is unavailable
  // ==========================================
  let weatherResult = {
    available: false,
    period_days: 30,
    average_temperature: null as number | null,
    average_humidity: null as number | null,
    total_rainfall: null as number | null,
    rainy_days: null as number | null,
    daily_data: [] as any[]
  };

  let windResult = {
    available: false,
    average_speed: null as number | null,
    dominant_direction: null as string | null,
    daily_data: [] as any[]
  };

  if (hasCoordinates) {
    try {
      const [wRes, windRes] = await Promise.all([
        getHistoricalWeatherTool.execute({
          latitude: field.latitude,
          longitude: field.longitude
        }),
        getHistoricalWindTool.execute({
          latitude: field.latitude,
          longitude: field.longitude
        })
      ]);

      weatherResult = wRes;
      windResult = windRes;
    } catch (weatherErr) {
      console.warn('Historical weather / wind retrieval encountered an error:', weatherErr);
      // Keep weatherResult.available = false and proceed
    }
  }

  // ==========================================
  // STEP 8: ANALYZE ENVIRONMENTAL RISK (Tool 5)
  // Rule: If weather data is unavailable, level becomes UNKNOWN
  // ==========================================
  const riskResult = await analyzeEnvironmentalRiskTool.execute({
    crop: cropName,
    disease: verifiedDiseaseName,
    weather_data: weatherResult,
    wind_data: windResult
  });

  // ==========================================
  // STEP 9: GET VERIFIED NATURAL TREATMENT (Tool 6)
  // ==========================================
  const treatmentResult = await getNaturalTreatmentTool.execute({
    disease_id: diseaseRecord?.id,
    disease_name: verifiedDiseaseName
  });

  // ==========================================
  // STEP 10: GET PREVENTION METHODS (Tool 7)
  // ==========================================
  const preventionMethods = await getPreventionMethodsTool.execute({
    disease_id: diseaseRecord?.id,
    disease_name: verifiedDiseaseName
  });

  // ==========================================
  // STEP 11: GENERATE SIMPLE FARMER-FRIENDLY EXPLANATION
  // Non-hallucinatory: Uses only retrieved information
  // ==========================================
  const aiExplanation = await generateFarmerFriendlyExplanation({
    cropName,
    diseaseName: verifiedDiseaseName,
    confidence: detection.confidence,
    isLowConfidence,
    symptoms: symptomsList,
    weatherAvailable: weatherResult.available,
    riskLevel: riskResult.level,
    riskExplanation: riskResult.explanation,
    treatment: treatmentResult,
    prevention: preventionMethods
  });

  // ==========================================
  // STEP 12: SAVE SCAN TO USER'S HISTORY (Tool 8)
  // ==========================================
  let savedScanId = scan_id || `scan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  try {
    const saveRes = await saveScanResultTool.execute({
      user_id,
      field_id: field.id,
      crop_id: field.crop_id,
      disease_id: diseaseRecord?.id || null,
      confidence: detection.confidence,
      image_url: crop_image,
      weather: weatherResult.available
        ? {
            start_date: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
            end_date: new Date().toISOString().split('T')[0],
            status: 'AVAILABLE',
            average_temperature: weatherResult.average_temperature,
            average_humidity: weatherResult.average_humidity,
            total_rainfall: weatherResult.total_rainfall,
            rainy_days: weatherResult.rainy_days,
            average_wind_speed: windResult.average_speed,
            dominant_wind_direction: windResult.dominant_direction,
            provider: 'Open-Meteo Historical Weather Archive',
            analysis_summary: riskResult.explanation
          }
        : {
            start_date: new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0],
            end_date: new Date().toISOString().split('T')[0],
            status: 'UNAVAILABLE',
            analysis_summary: 'Historical weather records unavailable for field coordinates.'
          },
      risk: {
        risk_level:
          riskResult.level === 'HIGH' ? 'high' : riskResult.level === 'MODERATE' ? 'medium' : 'low',
        risk_factors: riskResult.factors,
        explanation: riskResult.explanation
      },
      scan_id: savedScanId
    });
    savedScanId = saveRes.scan_id;
  } catch (saveErr: any) {
    console.warn('Failed to persist scan history:', saveErr.message);
  }

  // ==========================================
  // STEP 13: RETURN FINAL ScanAnalysis (Exact JSON structure)
  // ==========================================
  const finalResponse: ScanAnalysis = {
    scan_id: savedScanId,

    field: {
      id: field.id,
      name: field.field_name,
      latitude: field.latitude,
      longitude: field.longitude
    },

    crop: {
      name: cropName
    },

    disease: {
      name: verifiedDiseaseName,
      confidence: Math.round(detection.confidence * 100) / 100,
      severity: verifiedSeverity,
      symptoms: symptomsList
    },

    weather: {
      available: weatherResult.available,
      period_days: 30,
      average_temperature: weatherResult.average_temperature,
      average_humidity: weatherResult.average_humidity,
      total_rainfall: weatherResult.total_rainfall,
      rainy_days: weatherResult.rainy_days,
      daily_data: weatherResult.daily_data || []
    },

    wind: {
      available: windResult.available,
      average_speed: windResult.average_speed,
      dominant_direction: windResult.dominant_direction,
      daily_data: windResult.daily_data || []
    },

    risk: {
      level: riskResult.level,
      factors: riskResult.factors,
      explanation: riskResult.explanation
    },

    treatment: {
      available: treatmentResult.available,
      name: treatmentResult.name,
      ingredients: treatmentResult.ingredients,
      preparation: treatmentResult.preparation,
      application: treatmentResult.application,
      precautions: treatmentResult.precautions,
      source: treatmentResult.source
    },

    prevention: preventionMethods,

    ai_explanation: aiExplanation,

    disclaimer: 'This result is AI-assisted and should not replace professional agricultural advice.'
  };

  return finalResponse;
}

/**
 * Generate a short, simple explanation for the farmer using ONLY retrieved information.
 * Does not invent diseases, treatments, ingredients, dosages, weather values, or scientific claims.
 */
async function generateFarmerFriendlyExplanation(data: {
  cropName: string;
  diseaseName: string;
  confidence: number;
  isLowConfidence: boolean;
  symptoms: string[];
  weatherAvailable: boolean;
  riskLevel: string;
  riskExplanation: string;
  treatment: any;
  prevention: string[];
}): Promise<string> {
  const ai = getGeminiClient();

  if (ai) {
    try {
      const prompt = `You are an empathetic agricultural extension advisor explaining a plant diagnostic scan to a farmer.
CRITICAL CONSTRAINT: Use ONLY the provided factual data below. You are STRICTLY FORBIDDEN from inventing unverified diseases, chemical recipes, home remedies, dosages, or weather claims. If information is missing or unavailable, you must state "Information currently unavailable."

FACTS:
- Crop: ${data.cropName}
- Detected Disease: ${data.diseaseName}
- Confidence Score: ${(data.confidence * 100).toFixed(0)}%
- Is Uncertain/Low Confidence: ${data.isLowConfidence ? 'YES (Confidence is low - advise professional verification)' : 'NO'}
- Visible Symptoms: ${data.symptoms.join('; ')}
- Historical Weather Available: ${data.weatherAvailable ? 'YES' : 'NO'}
- Environmental Risk: ${data.riskLevel}
- Environmental Summary: ${data.weatherAvailable ? data.riskExplanation : 'Information currently unavailable.'}
- Verified Natural Treatment Available: ${data.treatment.available ? 'YES' : 'NO'}
${
  data.treatment.available
    ? `- Treatment Name: ${data.treatment.name}
- Ingredients: ${data.treatment.ingredients.join(', ')}
- Preparation: ${data.treatment.preparation}
- Application: ${data.treatment.application}
- Precautions: ${data.treatment.precautions}
- Scientific Source: ${data.treatment.source}`
    : '- Treatment Details: Information currently unavailable.'
}
- Prevention Methods: ${data.prevention.length > 0 ? data.prevention.join('; ') : 'Information currently unavailable.'}

INSTRUCTIONS:
Write a clear, simple 2-paragraph explanation for the farmer:
Paragraph 1: State what was detected, confidence, symptoms, and if confidence is low, clearly advise that this is preliminary and requires professional confirmation. Describe whether recent environmental conditions may be favorable (or note that weather information is currently unavailable).
Paragraph 2: Detail the verified natural treatment if available (or clearly state "Information currently unavailable"), followed by basic cultural prevention advice.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt
      });

      if (response.text && response.text.trim()) {
        return response.text.trim();
      }
    } catch (aiErr) {
      console.warn('Gemini explanation synthesis failed, using deterministic grounded explanation:', aiErr);
    }
  }

  // Deterministic grounded synthesis adhering strictly to rules
  const confidencePercent = `${(data.confidence * 100).toFixed(0)}%`;
  const diagnosisIntro = data.isLowConfidence
    ? `Preliminary scan indicates possible ${data.diseaseName} on ${data.cropName} (Low diagnostic confidence: ${confidencePercent}). Because confidence is below standard thresholds, professional field inspection by an agricultural extension specialist is strongly recommended before initiating interventions.`
    : `Diagnostic analysis identified ${data.diseaseName} on ${data.cropName} with ${confidencePercent} confidence. Observed foliar symptoms include: ${data.symptoms.join('; ')}.`;

  const weatherText = data.weatherAvailable
    ? data.riskExplanation
    : 'Historical weather data for the previous 30 days: Information currently unavailable.';

  const treatmentText = data.treatment.available
    ? `Verified Natural Treatment: ${data.treatment.name}. Active components: ${data.treatment.ingredients.join(', ')}. Application: ${data.treatment.application || 'Apply according to extension guidance'}. Precautions: ${data.treatment.precautions || 'Observe standard handling measures'}. Source: ${data.treatment.source}.`
    : 'Natural Treatment: Information currently unavailable.';

  const preventionText = data.prevention.length > 0
    ? `Recommended Cultural Prevention: ${data.prevention.join('; ')}`
    : 'Prevention methods: Information currently unavailable.';

  return `${diagnosisIntro}

${weatherText}

${treatmentText} ${preventionText}`;
}
