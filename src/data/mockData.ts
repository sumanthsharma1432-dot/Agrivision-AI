import type { ScanRecord, CropOption } from '@/types';

// NOTE: All data below is MOCK DATA for UI development only.
// Replace with real API/database calls in future steps.

export const MOCK_SCANS: ScanRecord[] = [
  {
    id: 'scan-001',
    crop: 'Tomato',
    disease: 'Early Blight',
    confidence: 87,
    date: '2025-09-09',
    thumbnail: null,
    severity: 'moderate',
    status: 'analyzed',
  },
  {
    id: 'scan-002',
    crop: 'Maize',
    disease: 'Northern Corn Leaf Blight',
    confidence: 92,
    date: '2025-09-05',
    thumbnail: null,
    severity: 'high',
    status: 'analyzed',
  },
  {
    id: 'scan-003',
    crop: 'Cassava',
    disease: 'Cassava Mosaic Disease',
    confidence: 78,
    date: '2025-08-28',
    thumbnail: null,
    severity: 'moderate',
    status: 'analyzed',
  },
  {
    id: 'scan-004',
    crop: 'Tomato',
    disease: 'Healthy — No Disease Detected',
    confidence: 95,
    date: '2025-08-20',
    thumbnail: null,
    severity: 'low',
    status: 'analyzed',
  },
  {
    id: 'scan-005',
    crop: 'Pepper',
    disease: 'Anthracnose',
    confidence: 81,
    date: '2025-08-15',
    thumbnail: null,
    severity: 'high',
    status: 'analyzed',
  },
];

export const CROP_OPTIONS: CropOption[] = [
  { id: 'tomato', name: 'Tomato', emoji: '🍅' },
  { id: 'maize', name: 'Maize', emoji: '🌽' },
  { id: 'cassava', name: 'Cassava', emoji: '🥔' },
  { id: 'pepper', name: 'Pepper', emoji: '🌶️' },
  { id: 'rice', name: 'Rice', emoji: '🌾' },
  { id: 'yam', name: 'Yam', emoji: '🍠' },
  { id: 'cocoa', name: 'Cocoa', emoji: '🍫' },
  { id: 'plantain', name: 'Plantain', emoji: '🍌' },
];

export const MOCK_WEATHER = {
  // MOCK DATA — placeholder for future weather API integration
  temperature: 28,
  condition: 'Partly Cloudy',
  humidity: 65,
  rainfallChance: 30,
  location: 'Kumasi, Ghana',
};
