import { supabase } from '@/lib/supabase';
import type { FieldRecord } from '@/types';

export interface FieldInput {
  name: string;
  crop: string;
  latitude: number | null;
  longitude: number | null;
  locationName: string;
}

function mapRow(row: Record<string, unknown>): FieldRecord {
  return {
    id: row.id as string,
    name: row.name as string,
    crop: row.crop as string,
    latitude: row.latitude as number | null,
    longitude: row.longitude as number | null,
    locationName: row.location_name as string,
    riskStatus: (row.risk_status as FieldRecord['riskStatus']) ?? 'unknown',
    lastScanDate: (row.last_scan_date as string | null) ?? null,
    createdAt: row.created_at as string,
  };
}

export async function fetchFields(): Promise<FieldRecord[]> {
  const { data, error } = await supabase
    .from('fields')
    .select('id, name, crop, latitude, longitude, location_name, risk_status, last_scan_date, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map(mapRow);
}

export async function fetchField(id: string): Promise<FieldRecord | null> {
  const { data, error } = await supabase
    .from('fields')
    .select('id, name, crop, latitude, longitude, location_name, risk_status, last_scan_date, created_at')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) return null;
  return mapRow(data);
}

export async function createField(input: FieldInput): Promise<FieldRecord> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('You must be logged in to create a field.');
  }

  const { data, error } = await supabase
    .from('fields')
    .insert({
      user_id: user.id,
      name: input.name,
      crop: input.crop,
      latitude: input.latitude,
      longitude: input.longitude,
      location_name: input.locationName,
    })
    .select(
      'id, name, crop, latitude, longitude, location_name, risk_status, last_scan_date, created_at'
    )
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRow(data);
}

export async function updateField(id: string, input: FieldInput): Promise<FieldRecord> {
  const { data, error } = await supabase
    .from('fields')
    .update({
      name: input.name,
      crop: input.crop,
      latitude: input.latitude,
      longitude: input.longitude,
      location_name: input.locationName,
    })
    .eq('id', id)
    .select('id, name, crop, latitude, longitude, location_name, risk_status, last_scan_date, created_at')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return mapRow(data);
}

export async function deleteField(id: string): Promise<void> {
  const { error } = await supabase
    .from('fields')
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}
