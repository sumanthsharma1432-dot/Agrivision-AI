/*
# Create profiles table for AgriVision AI

## Purpose
Stores authenticated user profile data (full name, phone, farm info) separate from
Supabase's built-in auth.users table. Each row is linked 1:1 to an auth user via
the `id` column which references auth.users(id).

## New Tables
- `profiles`
  - `id` (uuid, primary key, references auth.users.id ON DELETE CASCADE)
  - `full_name` (text, not null) — the user's display name entered at signup
  - `phone` (text, not null) — the user's mobile number (E.164 format)
  - `farm_name` (text, nullable) — optional farm name
  - `location` (text, nullable) — optional location
  - `created_at` (timestamptz, defaults to now())

## Security
- Row Level Security enabled on `profiles`.
- Users can read only their own profile row (SELECT, auth.uid() = id).
- Users can insert only their own profile row (INSERT, WITH CHECK auth.uid() = id).
- Users can update only their own profile row (UPDATE, auth.uid() = id).
- Users can delete only their own profile row (DELETE, auth.uid() = id).

## Important Notes
1. The `id` column defaults to `auth.uid()` so inserts from the client that omit
   `id` will still satisfy the INSERT policy's WITH CHECK.
2. No `user_id` column — `id` IS the auth user's UUID, keeping a clean 1:1 relationship.
3. Phone numbers are stored in E.164 format (e.g. +919876543210).
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  phone text NOT NULL,
  farm_name text,
  location text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own"
  ON profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);
