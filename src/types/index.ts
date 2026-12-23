export type Screen =
  | 'welcome'
  | 'home'
  | 'scan'
  | 'result'
  | 'history';

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  farmName: string | null;
  location: string | null;
  createdAt: string | null;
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
  cropType: string;
  disease: string;
  description: string;
  confidence: number;
  sureness: number;
  symptoms: string[];
  prevention: string[];
  imageUrl: string | null;
  createdAt: string;
}
