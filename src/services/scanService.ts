import { supabase } from '@/lib/supabase';
import type { ScanRecord } from '@/types';

const SCAN_PHOTO_BUCKET = 'scan-photos';
const SIGNED_URL_SECONDS = 60 * 60;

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

async function getSignedPhotoUrl(path: string | null): Promise<string | null> {
  if (!path) return null;

  const { data, error } = await supabase.storage
    .from(SCAN_PHOTO_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);

  if (error) {
    console.error('Failed to create scan photo URL:', error.message);
    return null;
  }

  return data.signedUrl;
}

async function mapRow(row: Record<string, unknown>): Promise<ScanRecord> {
  return {
    id: row.id as string,
    crop: row.crop as string,
    disease: row.disease as string,
    confidence: row.confidence as number,
    date: row.created_at as string,
    thumbnail: await getSignedPhotoUrl((row.image_url as string | null) ?? null),
    severity: ((row.severity as string) === 'unknown' ? 'moderate' : row.severity) as ScanRecord['severity'],
    status: 'analyzed' as const,
  };
}

export async function createScan(input: ScanInsertInput): Promise<ScanRecord> {
  let imagePath: string | null = null;

  if (input.imageUrl) {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error('You must be signed in to save a scan photo.');
    }

    const imageMatch = input.imageUrl.match(/^data:(image\/[\w.+-]+);base64,/);
    if (!imageMatch) {
      throw new Error('The scan photo has an invalid image format.');
    }

    const mimeType = imageMatch[1].toLowerCase();
    const extension = mimeType.split('/')[1] === 'jpeg' ? 'jpg' : mimeType.split('/')[1];
    const imageBlob = await fetch(input.imageUrl).then((response) => response.blob());
    imagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(SCAN_PHOTO_BUCKET)
      .upload(imagePath, imageBlob, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Unable to upload scan photo: ${uploadError.message}`);
    }
  }

  const { data, error } = await supabase
    .from('scans')
    .insert({
      field_id: input.fieldId,
      crop: input.crop,
      disease: input.disease,
      confidence: input.confidence,
      symptoms: input.symptoms,
      severity: input.severity,
      image_url: imagePath,
    })
    .select('id, crop, disease, confidence, severity, image_url, created_at')
    .single();

  if (error) {
    if (imagePath) {
      await supabase.storage.from(SCAN_PHOTO_BUCKET).remove([imagePath]);
    }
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

  return Promise.all((data ?? []).map(mapRow));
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
