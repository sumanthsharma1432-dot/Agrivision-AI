/*
# Switch profiles to email/password login support

1. Modified tables
- `profiles`: adds `email` (text) and makes `phone` nullable, because the app is moving from phone-OTP login to email/password login. Existing rows keep their phone values; new email users will have a null phone and a set email.

2. Security changes
- None: RLS and existing owner-only policies are unchanged. `email` is the user's own login identity and is only readable through their own row, same as `phone`.

3. Important notes
- No data is removed or overwritten. The change is safe to re-run.
*/

ALTER TABLE profiles ALTER COLUMN phone DROP NOT NULL;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email text;
