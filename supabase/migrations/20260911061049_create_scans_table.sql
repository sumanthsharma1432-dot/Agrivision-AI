/*
# Create scans table for AgriVision AI

## Purpose
Stores crop scan records — each scan is created when a farmer analyzes a crop
image. A scan belongs to one user and optionally references one field.

## New Tables
- `scans`
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to auth.uid(), references auth.users ON DELETE CASCADE)
  - `field_id` (uuid, nullable, references fields ON DELETE SET NULL)
  - `crop` (text, not null) — crop type scanned
  - `disease` (text, not null) — detected disease name
  - `confidence` (integer, not null, default 0) — confidence percentage 0-100
  - `symptoms` (jsonb, nullable) — array of symptom strings
  - `severity` (text, not null, default 'unknown') — 'low', 'moderate', 'high', or 'unknown'
  - `image_url` (text, nullable) — URL to the scanned image if stored
  - `created_at` (timestamptz, default now())

## Security
- Row Level Security enabled on `scans`.
- Owner-scoped CRUD: each authenticated user can only access their own scan rows.
- `user_id` defaults to `auth.uid()` so client inserts that omit it still pass the INSERT WITH CHECK policy.
- The `field_id` is optional — a scan may not be tied to a field.

## Important Notes
1. `user_id` has `DEFAULT auth.uid()` — frontend can insert without passing it.
2. `severity` defaults to 'unknown' for new scans until risk is calculated.
3. `symptoms` stored as jsonb array for flexibility.
4. Index on `user_id` for efficient per-user queries.
*/

CREATE TABLE IF NOT EXISTS scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  field_id uuid REFERENCES fields(id) ON DELETE SET NULL,
  crop text NOT NULL,
  disease text NOT NULL,
  confidence integer NOT NULL DEFAULT 0,
  symptoms jsonb,
  severity text NOT NULL DEFAULT 'unknown',
  image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE scans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_scans" ON scans;
CREATE POLICY "select_own_scans"
  ON scans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_scans" ON scans;
CREATE POLICY "insert_own_scans"
  ON scans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_scans" ON scans;
CREATE POLICY "update_own_scans"
  ON scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_scans" ON scans;
CREATE POLICY "delete_own_scans"
  ON scans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_scans_user_id ON scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_field_id ON scans(field_id);
