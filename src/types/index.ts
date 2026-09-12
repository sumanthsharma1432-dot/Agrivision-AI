export type Screen =
  | 'welcome'
  | 'otp'
  | 'home'
  | 'scan'
  | 'result'
  | 'history'
  | 'treatment'
  | 'ai'
  | 'profile'
  | 'fields'
  | 'fieldAdd'
  | 'fieldEdit'
  | 'fieldDetails';

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  farmName: string | null;
  location: string | null;
  createdAt: string | null;
}

export interface FieldRecord {
  id: string;
  name: string;
  crop: string;
  latitude: number | null;
  longitude: number | null;
  locationName: string;
  riskStatus: 'low' | 'moderate' | 'high' | 'unknown';
  lastScanDate: string | null;
  createdAt: string;
}

export interface ScanRecord {
  id: string;
  crop: string;
  disease: string;
  confidence: number;
  date: string;
  thumbnail: string | null;
  severity: 'low' | 'moderate' | 'high';
  status: 'analyzed' | 'pending';
}

export interface CropOption {
  id: string;
  name: string;
  emoji: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface DetectionResult {
  scanId: string;
  crop: string;
  disease: string;
  confidence: number;
  symptoms: string[];
  fieldName: string | null;
  fieldId: string | null;
  imageUrl: string | null;
  createdAt: string;
  isMock: boolean;
}
