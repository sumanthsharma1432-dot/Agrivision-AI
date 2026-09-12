import { supabase } from '@/lib/supabase';
import type { ScanRecord } from '@/types';

export interface ScanInsertInput {
  fieldId: string | null;
  crop: string;
  disease: string;
  confidence: number;
  symptoms: string[];
  severity: 'low' | 'moderate' | 'high' | 'unknown';
  imageUrl: string | null;
}

export interface ScanUpdateInput {
  fieldId?: string | null;
  disease?: string;
  confidence?: number;
  symptoms?: string[];
  severity?: 'low' | 'moderate' | 'high' | 'unknown';
  imageUrl?: string | null;
}

function mapRow(row: Record<string, unknown>): ScanRecord {
  return {
    id: row.id as string,
    crop: row.crop as string,
    disease: row.disease as string,
    confidence: row.confidence as number,
    date: row.created_at as string,
    thumbnail: (row.image_url as string | null) ?? null,
    severity: ((row.severity as string) === 'unknown' ? 'moderate' : row.severity) as ScanRecord['severity'],
    status: 'analyzed' as const,
  };
}

export async function createScan(input: ScanInsertInput): Promise<ScanRecord> {
  const { data, error } = await supabase
    .from('scans')
    .insert({
      field_id: input.fieldId,
      crop: input.crop,
      disease: input.disease,
      confidence: input.confidence,
      symptoms: input.symptoms,
      severity: input.severity,
      image_url: input.imageUrl,
    })
    .select('id, crop, disease, confidence, severity, image_url, created_at')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRow(data);
}

export async function fetchScans(): Promise<ScanRecord[]> {
  const { data, error } = await supabase
    .from('scans')
    .select('id, crop, disease, confidence, severity, image_url, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapRow);
}

export async function fetchScan(id: string): Promise<ScanRecord | null> {
  const { data, error } = await supabase
    .from('scans')
    .select('id, crop, disease, confidence, severity, image_url, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) return null;
  return mapRow(data);
}

export async function updateFieldLastScan(
  fieldId: string,
  riskStatus: 'low' | 'moderate' | 'high'
): Promise<void> {
  const { error } = await supabase
    .from('fields')
    .update({
      last_scan_date: new Date().toISOString(),
      risk_status: riskStatus,
    })
    .eq('id', fieldId);

  if (error) {
    throw new Error(error.message);
  }
}
