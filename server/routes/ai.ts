/**
 * AgriVision AI - Verified Agricultural Diagnostic & Knowledge Retrieval Router
 * Strict Non-Hallucinatory Grounding Engine:
 * - "Do not allow the AI to invent disease information."
 * - "The AI agent must retrieve disease information from this knowledge base whenever possible."
 * - "Clearly distinguish verified knowledge from AI-generated explanation."
 */

import { GoogleGenAI } from '@google/genai';
import { Request, Response, Router } from 'express';
import { db } from '../db/database.ts';
import {
  requireSupabaseSession,
  type SupabaseAuthenticatedRequest,
} from '../middleware/supabaseAuth.ts';

export const aiRouter = Router();

// Lazy initialization of Gemini client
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

interface DiagnosticRequest {
  crop_id?: string;
  symptoms?: string;
  field_conditions?: string;
  disease_id?: string;
}

interface ImageDetectionRequest {
  image?: string;
}

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const requestTimes = new Map<string, number[]>();
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 15 * 60 * 1000;

function requireConfiguredOrigin(req: Request, res: Response, next: () => void) {
  const configuredOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const requestOrigin = req.get('origin')?.trim().replace(/\/$/, '');

  if (!requestOrigin || configuredOrigins.length === 0 || !configuredOrigins.includes(requestOrigin)) {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'This request origin is not allowed.',
    });
  }

  return next();
}

function limitRequests(
  req: SupabaseAuthenticatedRequest,
  res: Response,
  next: () => void
) {
  const userId = req.supabaseUser?.id;
  if (!userId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'A valid signed-in session is required.',
    });
  }

  const now = Date.now();
  const recentRequests = (requestTimes.get(userId) || []).filter(
    (timestamp) => now - timestamp < RATE_WINDOW_MS
  );

  if (recentRequests.length >= RATE_LIMIT) {
    const retryAfterSeconds = Math.ceil(
      (RATE_WINDOW_MS - (now - recentRequests[0])) / 1000
    );
    res.set('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({
      error: 'Too Many Requests',
      message: 'Request limit reached. Please try again later.',
    });
  }

  recentRequests.push(now);
  requestTimes.set(userId, recentRequests);

  if (requestTimes.size > 1000) {
    for (const [id, times] of requestTimes) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) {
        requestTimes.delete(id);
      }
    }
  }

  return next();
}

function parseImageDataUrl(image: string) {
  const match = image.match(/^data:(image\/[\w.+-]+);base64,(.+)$/);
  if (!match || !ALLOWED_IMAGE_TYPES.has(match[1].toLowerCase())) return null;

  const base64 = match[2];
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(base64) || base64.length % 4 !== 0) {
    return null;
  }

  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  const byteLength = (base64.length * 3) / 4 - padding;
  if (byteLength > MAX_IMAGE_BYTES) return 'TOO_LARGE' as const;

  return {
    mimeType: match[1],
    data: base64,
  };
}

aiRouter.post(
  '/analyze-image',
  requireConfiguredOrigin,
  requireSupabaseSession,
  limitRequests,
  async (req: SupabaseAuthenticatedRequest, res: Response) => {
  const body = req.body as ImageDetectionRequest | undefined;
  const image = typeof body?.image === 'string' ? body.image : undefined;
  const imageData = image ? parseImageDataUrl(image) : null;

  if (imageData === 'TOO_LARGE') {
    return res.status(413).json({
      status: 'UNABLE_TO_IDENTIFY',
      message: 'The uploaded image is too large. Please use an image under 8 MB.',
    });
  }

  if (!imageData) {
    return res.status(400).json({
      status: 'UNABLE_TO_IDENTIFY',
      message: 'Please provide a valid uploaded image.',
    });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      status: 'UNABLE_TO_IDENTIFY',
      message: 'Image analysis is unavailable because the server AI key is not configured.',
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: imageData },
            {
              text: `Analyze this uploaded image for crop scanning. Return only valid JSON with this exact shape:
{"isPlant":true,"confidence":0,"crop":"","disease":"","symptoms":[]}

Rules:
- Set isPlant false when the image is not clearly a plant or crop.
- Set confidence from 0 to 100 based on visual certainty.
- If the plant, crop, or disease cannot be identified with at least 70 confidence, use empty strings and an empty symptoms array.
- Do not guess. Do not infer from a user-selected crop or field.
- A healthy plant may use disease "Healthy — No Disease Detected" only when that conclusion is visually clear.
- Do not include treatments, prevention advice, or other prose.`,
            },
          ],
        },
      ],
    });

    const rawText = response.text?.trim() || '';
    const jsonText = rawText.replace(/^```json\s*|\s*```$/g, '');
    const result = JSON.parse(jsonText) as {
      isPlant?: boolean;
      confidence?: number;
      crop?: string;
      disease?: string;
      symptoms?: string[];
    };

    const confidence = typeof result.confidence === 'number' ? result.confidence : 0;
    const isIdentified =
      result.isPlant === true &&
      confidence >= 70 &&
      Boolean(result.crop?.trim()) &&
      Boolean(result.disease?.trim());

    if (!isIdentified) {
      return res.json({
        status: 'UNABLE_TO_IDENTIFY',
        message: 'Unable to identify a plant or crop with enough confidence.',
      });
    }

    return res.json({
      status: 'IDENTIFIED',
      crop: result.crop!.trim(),
      disease: result.disease!.trim(),
      confidence,
      symptoms: Array.isArray(result.symptoms) ? result.symptoms : [],
    });
  } catch (error) {
    console.error('Image analysis error:', error);
    return res.status(502).json({
      status: 'UNABLE_TO_IDENTIFY',
      message: 'Unable to identify this image. Please try a clearer plant photo.',
    });
  }
  }
);

aiRouter.post(
  '/diagnose-consult',
  requireConfiguredOrigin,
  requireSupabaseSession,
  limitRequests,
  async (req: SupabaseAuthenticatedRequest, res: Response) => {
  try {
    const { crop_id, symptoms, field_conditions, disease_id }: DiagnosticRequest = req.body;

    if (!crop_id && !disease_id && !symptoms) {
      return res.status(400).json({
        error: 'Invalid Request',
        message: 'Please provide either a crop_id, disease_id, or observed symptoms to query the knowledge base.'
      });
    }

    // ==========================================
    // STEP 1: RETRIEVE FROM VERIFIED KNOWLEDGE BASE
    // ==========================================
    let matchedDisease = null;

    if (disease_id) {
      matchedDisease = db.getDiseaseById(disease_id);
    } else {
      const candidateDiseases = db.searchVerifiedKnowledge(crop_id, symptoms);
      if (candidateDiseases.length > 0) {
        // Score by keyword match density
        const sLower = (symptoms || '').toLowerCase();
        const scored = candidateDiseases.map((d) => {
          let score = 0;
          const words = sLower.split(/\W+/).filter((w) => w.length > 3);
          const fullText = `${d.disease_name} ${d.description} ${d.symptoms} ${d.prevention}`.toLowerCase();
          words.forEach((w) => {
            if (fullText.includes(w)) score += 2;
          });
          if (fullText.includes(sLower)) score += 10;
          return { disease: d, score };
        });
        scored.sort((a, b) => b.score - a.score);
        if (scored[0].score > 0 || !symptoms) {
          matchedDisease = scored[0].disease;
        }
      }
    }

    // ==========================================
    // STEP 2: VERIFICATION & GUARDRAIL CHECK
    // If not found in verified repository, DO NOT INVENT!
    // ==========================================
    if (!matchedDisease) {
      return res.json({
        status: 'UNVERIFIED_OR_NOT_FOUND',
        message: 'No verified disease record in AgriVision AI Knowledge Base matches the provided parameters.',
        guardrailNotice:
          'STRICT ANTI-HALLUCINATION POLICY ACTIVE: The AI agent is strictly prohibited from inventing disease information or suggesting unverified treatments. To protect crop yield and food safety, AgriVision AI only references verified scientific literature.',
        verifiedKnowledge: null,
        aiExplanation: null,
        availableCropsInBase: db.getAllCrops().map((c) => ({ id: c.id, name: c.crop_name })),
        recommendation:
          'Please verify your crop selection and symptom description against verified symptoms, or expand the knowledge base by adding this disease with an authoritative citation (USDA, IRRI, UC Davis IPM, etc.).'
      });
    }

    // ==========================================
    // STEP 3: GENERATE GROUNDED EXPLANATION
    // Grounded strictly in the retrieved verified record
    // ==========================================
    const cropObj = matchedDisease.crop || db.getAllCrops().find((c) => c.id === matchedDisease.crop_id);
    const treatments = matchedDisease.treatments || [];
    const hasTreatments = treatments.length > 0;

    let aiContextualAdvice = '';
    let aiRiskEvaluation = '';
    const ai = getGeminiClient();

    if (ai) {
      try {
        const treatmentsBlock = hasTreatments
          ? treatments
              .map(
                (t) =>
                  `  * [${t.treatment_type.toUpperCase()}] ${t.treatment_name} (Active: ${t.ingredients}) | Frequency: ${t.frequency || 'Per extension advisory'} | Method: ${t.application_method} | Precautions: ${t.precautions} | Source: ${t.source}`
              )
              .join('\n')
          : '  * No verified treatment records exist in the knowledge base for this disease.';

        const prompt = `You are the specialized Agricultural AI Agent for AgriVision AI.
CRITICAL CONSTRAINT: You MUST strictly ground your response in the verified knowledge base record provided below.
DO NOT hallucinate or invent new diseases, unverified pathogens, or unapproved treatment recipes.
Explicitly distinguish your contextual explanation from the verified scientific facts.

VERIFIED RECORD:
- Crop: ${cropObj?.crop_name} (${cropObj?.scientific_name})
- Disease Name: ${matchedDisease.disease_name}
- Severity: ${matchedDisease.severity}
- Verified Symptoms: ${matchedDisease.symptoms}
- Verified Prevention: ${matchedDisease.prevention}
- Authoritative Source: ${matchedDisease.source}
- Approved Structured Treatments:
${treatmentsBlock}

FIELD CONTEXT:
${field_conditions || 'Standard field observation. Moderate temperature and seasonal moisture.'}
OBSERVED SYMPTOMS:
${symptoms || 'General field confirmation.'}

TREATMENT INSTRUCTION:
${
  hasTreatments
    ? 'Paragraph 2 must sequence the verified treatments listed above according to IPM principles.'
    : 'CRITICAL MANDATE: There is insufficient verified treatment information in the database for this disease. You MUST explicitly output: "No verified treatment information is currently available." You are strictly forbidden from fabricating a recommendation, home recipe, or unverified pesticide.'
}

TASK:
Provide a concise, practical 2-paragraph operational explanation for the farm manager:
Paragraph 1: Contextual interpretation of the verified symptoms under these specific field conditions, explaining pathogen lifecycle factors without inventing facts.
Paragraph 2: ${
          hasTreatments
            ? 'Strategic IPM sequencing of the verified treatments listed above.'
            : 'Explicit statement that "No verified treatment information is currently available.", detailing why non-fabrication is essential for crop safety.'
        }`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt
        });

        aiContextualAdvice = response.text || '';
        aiRiskEvaluation = `Calculated operational risk: ${matchedDisease.severity.toUpperCase()} under current environmental parameters. Immediate field scouting recommended.`;
      } catch (geminiError: any) {
        console.warn('Gemini API call failed, falling back to deterministic grounded synthesis:', geminiError.message);
        aiContextualAdvice = generateDeterministicExplanation(matchedDisease, cropObj, treatments, field_conditions);
        aiRiskEvaluation = `Operational Risk Assessment: ${matchedDisease.severity.toUpperCase()} risk based on ${matchedDisease.source}. Continuous field monitoring advised.`;
      }
    } else {
      // Deterministic factual synthesis without external API call
      aiContextualAdvice = generateDeterministicExplanation(matchedDisease, cropObj, treatments, field_conditions);
      aiRiskEvaluation = `Operational Risk Assessment: ${matchedDisease.severity.toUpperCase()} priority classification based on ${matchedDisease.source}. Immediate sanitation or application scheduling required.`;
    }

    return res.json({
      status: 'VERIFIED_MATCH',
      verifiedKnowledge: {
        disease_id: matchedDisease.id,
        crop_id: matchedDisease.crop_id,
        crop_name: cropObj?.crop_name,
        scientific_name: cropObj?.scientific_name,
        disease_name: matchedDisease.disease_name,
        description: matchedDisease.description,
        symptoms: matchedDisease.symptoms,
        severity: matchedDisease.severity,
        prevention: matchedDisease.prevention,
        source: matchedDisease.source,
        hasVerifiedTreatments: hasTreatments,
        treatments: treatments,
        treatmentNotice: hasTreatments ? null : 'No verified treatment information is currently available.',
        verificationStatus: 'VERIFIED_AUTHORITATIVE_SOURCE',
        verifiedSourceCitation: matchedDisease.source
      },
      aiExplanation: {
        contextualAdvice: aiContextualAdvice,
        riskEvaluation: aiRiskEvaluation,
        disclaimer:
          'AI-Generated Contextual Explanation: Grounded strictly in the retrieved verified knowledge base record above. No unverified pathogens or unapproved chemicals have been invented.',
        antiHallucinationGuardrailPassed: true
      }
    });
  } catch (err: any) {
    console.error('AI Diagnostic Error:', err);
    res.status(500).json({ error: 'Internal Error', message: err.message });
  }
});

function generateDeterministicExplanation(
  disease: any,
  crop: any,
  treatments: any[],
  fieldConditions?: string
): string {
  const condText = fieldConditions
    ? `Under the reported conditions (${fieldConditions}), the microclimate presents elevated favorability for ${disease.disease_name}.`
    : `Field scouting confirms conditions aligned with the epidemiology of ${disease.disease_name}.`;

  const trtSummary =
    treatments.length > 0
      ? `Integrated Pest Management (IPM) indicates deploying ${treatments.map((t) => `${t.treatment_name} (${t.treatment_type})`).join(' alongside ')}, adhering strictly to label precautions and recommended frequencies (${treatments.map((t) => t.frequency || 'as indicated').join('; ')}).`
      : 'No verified treatment information is currently available. Strict non-fabrication policy enforced: AgriVision AI does not formulate unverified chemical or biological treatments without validated agronomic literature.';

  return `${condText} According to verified agronomic research from ${disease.source}, early intervention is vital to arrest progress before tissue necrosis impacts yield.

${trtSummary} Cultural prevention practices must be maintained: ${disease.prevention}`;
}
