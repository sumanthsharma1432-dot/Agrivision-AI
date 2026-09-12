/*
# Create fields table for AgriVision AI

## Purpose
Stores agricultural field records for each authenticated farmer. Each field
belongs to exactly one user and contains location coordinates, crop type,
and risk status. Coordinates are protected by RLS — only the owner can read
or modify their own fields' precise locations.

## New Tables
- `fields`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to auth.uid(), references auth.users ON DELETE CASCADE)
  - `name` (text, not null) — field name given by the farmer
  - `crop` (text, not null) — crop type grown on this field
  - `latitude` (double precision, nullable) — GPS latitude; null if manual entry without coords
  - `longitude` (double precision, nullable) — GPS longitude; null if manual entry without coords
  - `location_name` (text, not null) — human-readable location label
  - `risk_status` (text, not null, default 'unknown') — 'low', 'moderate', 'high', or 'unknown'
  - `last_scan_date` (timestamptz, nullable) — timestamp of the most recent scan on this field
  - `created_at` (timestamptz, default now())

## Security
- Row Level Security enabled on `fields`.
- Owner-scoped CRUD: each authenticated user can only SELECT, INSERT, UPDATE, DELETE their own rows.
- The `user_id` column defaults to `auth.uid()` so client inserts that omit `user_id` still pass the INSERT WITH CHECK policy.
- Precise coordinates (latitude/longitude) are never exposed to other users — RLS ensures only the owner can read their own field rows.

## Important Notes
1. `user_id` has `DEFAULT auth.uid()` — the frontend can insert without passing `user_id`.
2. `risk_status` defaults to 'unknown' for new fields until a scan updates it.
3. `last_scan_date` is nullable and updated when a scan is associated with the field.
4. An index on `user_id` is created for efficient per-user queries.
*/

CREATE TABLE IF NOT EXISTS fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  crop text NOT NULL,
  latitude double precision,
  longitude double precision,
  location_name text NOT NULL,
  risk_status text NOT NULL DEFAULT 'unknown',
  last_scan_date timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fields ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_fields" ON fields;
CREATE POLICY "select_own_fields"
  ON fields FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_fields" ON fields;
CREATE POLICY "insert_own_fields"
  ON fields FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_fields" ON fields;
CREATE POLICY "update_own_fields"
  ON fields FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_fields" ON fields;
CREATE POLICY "delete_own_fields"
  ON fields FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_fields_user_id ON fields(user_id);
