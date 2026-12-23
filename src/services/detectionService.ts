export interface AnalyzeResult {
  status: 'IDENTIFIED' | 'UNABLE_TO_IDENTIFY';
  crop?: string;
  cropType?: string;
  disease?: string;
  description?: string;
  confidence?: number;
  sureness?: number;
  symptoms?: string[];
  prevention?: string[];
  message?: string;
}

export class DetectionError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'DetectionError';
  }
}

export async function analyzeImage(imageDataUrl: string, crop?: string): Promise<AnalyzeResult> {
  let response: Response;

  try {
    response = await fetch('/api/ai/analyze-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageDataUrl, crop: crop || undefined }),
    });
  } catch {
    throw new DetectionError(
      'NETWORK',
      'No internet connection. Please check your network and try again.'
    );
  }

  let data: AnalyzeResult | { error?: string; message?: string } | null = null;
  try {
    data = await response.json();
  } catch {
    throw new DetectionError('BAD_RESPONSE', 'Unexpected server response. Please try again.');
  }

  if (!response.ok) {
    const msg =
      (data as { message?: string })?.message ||
      'Unable to analyze this image. Please try again.';
    throw new DetectionError(`HTTP_${response.status}`, msg);
  }

  if (data?.status !== 'IDENTIFIED' && data?.status !== 'UNABLE_TO_IDENTIFY') {
    throw new DetectionError('BAD_RESPONSE', 'Unexpected server response. Please try again.');
  }

  return data as AnalyzeResult;
}
