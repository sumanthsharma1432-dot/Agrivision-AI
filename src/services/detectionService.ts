// Detection Service Abstraction
//
// This interface defines the contract for crop disease detection.
// The current implementation is a MOCK that returns placeholder data.
// To connect the real disease detection backend, implement this interface
// with a real provider (e.g. an edge function calling a ML model) and
// swap the export at the bottom of this file.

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

// ─── MOCK IMPLEMENTATION (development only) ──────────────────────────
//
// The data below is clearly labeled mock data. It does NOT use a real AI
// model. Every result is randomly selected from a small set of predefined
// crop/disease combinations. Replace this with a real provider before
// production use.

const MOCK_DETECTIONS: DetectionResult[] = [
  {
    crop: 'Tomato',
    disease: 'Early Blight',
    confidence: 87,
    symptoms: [
      'Dark brown spots with concentric rings on lower leaves',
      'Yellowing and wilting of affected leaves',
      'Lesions may develop on stems and fruits',
    ],
  },
  {
    crop: 'Tomato',
    disease: 'Late Blight',
    confidence: 91,
    symptoms: [
      'Water-soaked lesions on leaves that turn dark brown',
      'White fungal growth on undersides of leaves',
      'Firm, dark brown patches on fruits',
    ],
  },
  {
    crop: 'Maize',
    disease: 'Northern Corn Leaf Blight',
    confidence: 84,
    symptoms: [
      'Cigar-shaped grayish-green lesions on leaves',
      'Lesions enlarge and turn tan to brown',
      'Severe infection causes leaf necrosis',
    ],
  },
  {
    crop: 'Cassava',
    disease: 'Cassava Mosaic Disease',
    confidence: 78,
    symptoms: [
      'Yellow-green mosaic pattern on leaves',
      'Leaf distortion and reduced leaf size',
      'Stunted plant growth',
    ],
  },
  {
    crop: 'Pepper',
    disease: 'Anthracnose',
    confidence: 81,
    symptoms: [
      'Sunken, water-soaked lesions on fruits',
      'Pink to orange spore masses on lesions',
      'Leaf yellowing and premature fruit drop',
    ],
  },
  {
    crop: 'Rice',
    disease: 'Rice Blast',
    confidence: 89,
    symptoms: [
      'Diamond-shaped lesions on leaves with gray centers',
      'Neck and node rot on panicles',
      'Reduced grain filling and yield loss',
    ],
  },
  {
    crop: 'Tomato',
    disease: 'Healthy — No Disease Detected',
    confidence: 95,
    symptoms: [
      'No visible disease symptoms detected',
      'Leaves appear healthy and green',
      'No lesions, spots, or discoloration present',
    ],
  },
];

const mockDetectionService: DetectionService = {
  async detectCropDisease(_image: string): Promise<DetectionResult> {
    // Simulate network/model processing delay
    await new Promise((resolve) => setTimeout(resolve, 2500));

    // Return a random mock detection — NOT real AI analysis
    const idx = Math.floor(Math.random() * MOCK_DETECTIONS.length);
    return MOCK_DETECTIONS[idx];
  },
};

// Export the active service. Swap this with a real implementation when ready.
export const detectionService: DetectionService = mockDetectionService;
