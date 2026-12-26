import { GoogleGenAI } from '@google/genai';
import { Request, Response, Router } from 'express';

export const aiRouter = Router();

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

interface AnalyzeRequest {
  image?: string;
  crop?: string;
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

function limitRequests(req: Request, res: Response, next: () => void) {
  // Demo mode: no login, so rate-limit by IP.
  const key = req.ip || 'unknown';

  const now = Date.now();
  const recent = (requestTimes.get(key) || []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );

  if (recent.length >= RATE_LIMIT) {
    const retryAfter = Math.ceil((RATE_WINDOW_MS - (now - recent[0])) / 1000);
    res.set('Retry-After', String(retryAfter));
    return res.status(429).json({
      error: 'Too Many Requests',
      message: 'Request limit reached. Please try again later.',
    });
  }

  recent.push(now);
  requestTimes.set(key, recent);

  if (requestTimes.size > 1000) {
    for (const [k, times] of requestTimes) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) {
        requestTimes.delete(k);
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

const ANALYZE_PROMPT = `Analyze this uploaded image for crop scanning. Return only valid JSON with this exact shape:
{"isPlant":true,"confidence":0,"sureness":5,"crop":"","cropType":"","disease":"","description":"","symptoms":[],"prevention":[]}

Rules:
- isPlant: false when the image is not clearly a plant or crop photo.
- confidence: 0-100, your visual certainty the image shows a plant.
- sureness: 1-10 rating of how sure you are about the identification:
  1-3 = not sure, 4-6 = okay but not fully sure, 7-8 = good confidence, 9-10 = completely sure.
- crop: the crop name (e.g. "Tomato"). Empty string if unknown.
- cropType: the variety/type if identifiable, else "".
- disease: the disease name. Use "Healthy — No Disease Detected" only when clearly healthy.
- description: 1-2 sentence plain-language explanation of what is seen.
- symptoms: visible symptoms as short strings.
- prevention: 2-4 short practical prevention/treatment measures.
- Do not guess. If the crop or disease cannot be identified with confidence >= 70, use empty strings and empty arrays.
- Do not invent treatments or chemicals not appropriate for the identified disease.`;

aiRouter.post(
  '/analyze-image',
  requireConfiguredOrigin,
  limitRequests,
  async (req: Request, res: Response) => {
    const body = req.body as AnalyzeRequest | undefined;
    const image = typeof body?.image === 'string' ? body.image : undefined;
    const cropHint = typeof body?.crop === 'string' ? body.crop.trim() : '';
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
        model: 'gemini-3.5-flash-lite',
        contents: [
          {
            role: 'user',
            parts: [
              { inlineData: imageData },
              {
                text:
                  (cropHint
                    ? `The user says the crop is: ${cropHint}. Verify this from the image itself; do not trust the hint blindly.\n`
                    : '') + ANALYZE_PROMPT,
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
        sureness?: number;
        crop?: string;
        cropType?: string;
        disease?: string;
        description?: string;
        symptoms?: string[];
        prevention?: string[];
      };

      const confidence = typeof result.confidence === 'number' ? result.confidence : 0;
      const sureness = typeof result.sureness === 'number' ? Math.min(10, Math.max(1, Math.round(result.sureness))) : 1;
      const isIdentified =
        result.isPlant === true &&
        confidence >= 70 &&
        Boolean(result.disease?.trim());

      if (!isIdentified) {
        return res.json({
          status: 'UNABLE_TO_IDENTIFY',
          message: 'Unable to identify a plant or disease with enough confidence.',
        });
      }

      return res.json({
        status: 'IDENTIFIED',
        crop: result.crop?.trim() || cropHint || 'Unknown crop',
        cropType: result.cropType?.trim() || '',
        disease: result.disease!.trim(),
        description: result.description?.trim() || '',
        confidence,
        sureness,
        symptoms: Array.isArray(result.symptoms) ? result.symptoms : [],
        prevention: Array.isArray(result.prevention) ? result.prevention : [],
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
