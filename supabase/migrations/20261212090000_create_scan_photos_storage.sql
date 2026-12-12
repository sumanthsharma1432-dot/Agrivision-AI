/*
  Private storage for scan photos.

  Object paths must begin with the authenticated user's UUID:
  <auth.uid()>/<generated-file-name>.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'scan-photos',
  'scan-photos',
  false,
  8388608,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[];

DROP POLICY IF EXISTS "scan_photos_select_own" ON storage.objects;
CREATE POLICY "scan_photos_select_own"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'scan-photos'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  );

DROP POLICY IF EXISTS "scan_photos_insert_own" ON storage.objects;
CREATE POLICY "scan_photos_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'scan-photos'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  );

DROP POLICY IF EXISTS "scan_photos_delete_own" ON storage.objects;
CREATE POLICY "scan_photos_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'scan-photos'
    AND (storage.foldername(name))[1] = (select auth.uid()::text)
  );
