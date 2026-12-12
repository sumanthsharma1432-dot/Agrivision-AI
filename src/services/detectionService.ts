import { supabase } from '@/lib/supabase';

export interface DetectionResult {
  crop: string;
  disease: string;
  confidence: number;
  symptoms: string[];
}

export class DetectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DetectionError';
  }
}

export interface DetectionService {
  detectCropDisease(image: string): Promise<DetectionResult>;
}

interface ImageAnalysisResponse {
  status?: 'IDENTIFIED' | 'UNABLE_TO_IDENTIFY';
  message?: string;
  crop?: string;
  disease?: string;
  confidence?: number;
  symptoms?: string[];
}

const detectionService: DetectionService = {
  async detectCropDisease(image: string): Promise<DetectionResult> {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      throw new DetectionError('You must be signed in to analyze an image.');
    }

    const response = await fetch('/api/ai/analyze-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ image }),
    });

    let data: ImageAnalysisResponse;
    try {
      data = (await response.json()) as ImageAnalysisResponse;
    } catch {
      throw new DetectionError('Unable to identify the image. Please try again.');
    }

    if (!response.ok) {
      throw new DetectionError(
        data.message || 'Image analysis is temporarily unavailable.'
      );
    }

    if (
      data.status !== 'IDENTIFIED' ||
      !data.crop ||
      !data.disease ||
      typeof data.confidence !== 'number'
    ) {
      throw new DetectionError(
        data.message || 'Unable to identify this image. Please upload a clear photo of a plant.'
      );
    }

    return {
      crop: data.crop,
      disease: data.disease,
      confidence: data.confidence,
      symptoms: Array.isArray(data.symptoms) ? data.symptoms : [],
    };
  },
};

export { detectionService };
