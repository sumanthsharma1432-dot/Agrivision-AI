-- Ensure a user can only attach a scan to one of their own fields.

DROP POLICY IF EXISTS "insert_own_scans" ON scans;
CREATE POLICY "insert_own_scans"
  ON scans FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND (
      field_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM fields
        WHERE fields.id = scans.field_id
          AND fields.user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "update_own_scans" ON scans;
CREATE POLICY "update_own_scans"
  ON scans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND (
      field_id IS NULL
      OR EXISTS (
        SELECT 1
        FROM fields
        WHERE fields.id = scans.field_id
          AND fields.user_id = auth.uid()
      )
    )
  );
