# AgriVision AI / CareCrop Unified

A prototype crop-support app with a React interface, Supabase phone sign-in and storage, and a server-side Gemini image-analysis endpoint.

## Current status

The project code includes field management, image analysis, scan history, private scan-photo storage, and API authentication. Type checking and the production build have passed in the local workspace. Live Supabase, Gemini, migration, and cross-user storage checks still need to be run with your own service configuration.

Image analysis can be uncertain. Treat results as guidance for a prototype, not as a confirmed diagnosis. Do not rely on unreviewed treatment advice.

## Quick start

1. Install Node.js and npm.
2. Copy `.env.example` to `.env.local` and fill in the values from your Supabase and Google AI Studio projects. Keep `.env.local` private.
3. Configure Phone sign-in and an SMS provider in Supabase, then apply the migrations in `supabase/migrations/`.
4. In PowerShell, run:

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

5. Open `http://localhost:5173`. The API health endpoint is `http://localhost:3001/api/health`.

For exact setup steps, environment-variable meanings, migration commands, security notes, and manual checks, read [SETUP_AND_CONFIGURATION.md](SETUP_AND_CONFIGURATION.md).

## Checks

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run lint
```

The full lint command has known older failures in unrelated files; check the latest project status before treating lint as clean.

## Secrets

Never commit `.env.local`, Gemini keys, Supabase secret/service-role keys, or real user data. Only use a Supabase publishable/anon key in the browser, protected by Row Level Security. Keep `GEMINI_API_KEY` on the server.
