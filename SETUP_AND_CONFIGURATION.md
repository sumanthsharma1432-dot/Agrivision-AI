# AgriVision / CareCrop Setup and Configuration

This guide is for setting the project up later. No real API keys belong in GitHub.

## Project status

This is a prototype. Type checking and production build have passed in the local workspace, but live Supabase authentication, Gemini image analysis, database migrations, and cross-user storage access still need to be tested against a real Supabase project and Gemini key.

## Files to keep in the repository

- `README.md` — project overview, prerequisites, and quick start.
- `SETUP_AND_CONFIGURATION.md` — this full configuration and verification guide.
- `.env.example` — names of required and optional settings, with placeholders only.
- `.gitignore` — excludes `.env`, `.env.local`, other `*.local` files, `node_modules`, and build output.
- `package.json` and `package-lock.json` — dependencies and repeatable npm installation.
- `src/` — React application.
- `server/` and `server.ts` — API, authentication checks, and Gemini integration.
- `supabase/migrations/` — database and storage policies needed by the app.

## Where settings go

Create a private file named `.env.local` in the repository root. Copy the placeholders from `.env.example`, then fill in the values from your own services. `.env.local` is ignored by Git and must never be committed.

| Setting | Required? | Used by | What to put there |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes for image analysis | Server only | Gemini API key from Google AI Studio. Never prefix it with `VITE_`. |
| `VITE_SUPABASE_URL` | Yes | Browser | Project URL from Supabase. |
| `VITE_SUPABASE_ANON_KEY` | Yes | Browser | Supabase publishable key (or legacy anon key if that is what the project provides). The variable name is retained because the app reads it. Access must still be protected by Row Level Security. Never put a secret/service-role key here. |
| `SUPABASE_URL` | Optional alias | Server | Same Supabase project URL. If omitted, server auth falls back to `VITE_SUPABASE_URL`. |
| `SUPABASE_ANON_KEY` | Optional alias | Server | Same publishable/anon key. If omitted, server auth falls back to `VITE_SUPABASE_ANON_KEY`. Do not use a secret/service-role key. |
| `CORS_ORIGIN` | Required for image analysis | Server | Exact browser origin, for local work `http://localhost:5173`. For a hosted app, set the exact hosted origin. Multiple origins may be comma-separated. |
| `PORT` | Optional | Server | API port. Defaults to `3001`. |
| `VITE_API_URL` | Optional | Vite development proxy | Backend URL. Defaults to `http://localhost:3001`; set it only when the API is elsewhere. |

The Supabase aliases are optional: the current server accepts either the `SUPABASE_*` names or the browser `VITE_SUPABASE_*` names. For local development, the simplest setup is to fill the two `VITE_SUPABASE_*` values and leave the server aliases blank.

Example `.env.local` shape (replace every placeholder locally):

```dotenv
GEMINI_API_KEY=your_server_only_gemini_key
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
# Optional server aliases; leave blank to use the VITE_ values above.
SUPABASE_URL=
SUPABASE_ANON_KEY=
CORS_ORIGIN=http://localhost:5173
# Optional overrides:
# PORT=3001
# VITE_API_URL=http://localhost:3001
```

Do not paste keys into chat, screenshots, issues, or source files. Do not add a Supabase secret/service-role key; this app should use the publishable/anon key and its Row Level Security policies.

## Supabase project setup

1. Create a Supabase project and copy its Project URL and publishable key into `.env.local`.
2. In Supabase Auth settings, enable Phone sign-in and configure an SMS provider. This app uses real Supabase phone OTP; there is no fixed demo code or anonymous fallback.
3. Apply all migrations in `supabase/migrations/` to the project. Use a new development project first, and check that the CLI is linked to the intended project before pushing migrations.

Current migration files:

- `20260911055716_create_profiles_table.sql`
- `20260911060500_create_fields_table.sql`
- `20260911061049_create_scans_table.sql`
- `20261212090000_create_scan_photos_storage.sql`
- `20261213091000_harden_scan_field_ownership.sql`

If the Supabase CLI is not installed/configured, add it to this project and initialize its local config once:

```powershell
npm.cmd install --save-dev supabase
npx supabase init
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase migration list --remote
npx supabase db push --remote
npx supabase migration list --remote
```

Review the target and migration list before `db push`. Do not use a production project containing important data for first-time setup. The Supabase dashboard SQL editor is another way to apply the migration SQL files in timestamp order.

## Install and run locally

From the repository root in PowerShell:

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

The app is at `http://localhost:5173`; the API health endpoint is `http://localhost:3001/api/health`. Keep the terminal open while using the app. Press `Ctrl+C` to stop the development servers.

## Manual checks before sharing or deployment

1. Sign up with a phone number that can receive the configured SMS code.
2. Create a field, upload a clear plant image, and analyze it.
3. Confirm the result and private photo appear in History after refreshing the app.
4. Try a non-plant image; it should show “Unable to identify” and should not save a guessed scan.
5. Make an unauthenticated image request; it should be rejected.
6. Use two separate accounts and confirm each only sees their own fields, scans, and photos. Test with the second account's session and the first account's storage path; do not share a signed URL because it temporarily grants access to whoever has it.

Live checks require `.env.local`, a configured Supabase project, and a Gemini API key. Until those checks have been run, do not describe live detection or cross-account privacy as verified. The full lint command currently reports older issues outside the recently changed files; typecheck, production build, and focused lint have passed in the reported workspace.

## Later deployment

Before deployment, configure the same secrets and exact frontend origin in the hosting provider's server environment, apply migrations to the intended Supabase project, and repeat the manual checks against the hosted app. Keep `GEMINI_API_KEY` server-only. Do not publish this prototype as a dependable crop diagnosis service until the image results and agricultural advice have been reviewed on labeled real-world photos.
