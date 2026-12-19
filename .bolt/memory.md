# Project memory

## Product intent & audience

- **AgriVision (CareCrop)**: crop-disease scanning app for farmers (India-focused, +91 phone normalization). Users photograph plants; AI identifies disease with severity, treatment advice, wind/weather risk; saves scan history; phone-OTP login via Supabase.

## Brand personality & voice

- Practical, farmer-friendly utility; concise, plain-language explanations (user values brevity and detail-efficiency).

## Visual design & UX direction

- React + Vite + Tailwind, lucide-react icons, `@/` path alias, manual screen switching via back-history stack in `App.tsx` (no router).
- Single-page flow: login → scan → AI detection → result/treatment → history → fields.

## Decisions, constraints & rationale

- Stack: React/Vite frontend; Supabase (DB, auth, storage) accessed directly from browser; Express server (port 3001, `/api` proxy) used **only** for AI routes.
- AI: Google Gemini `gemini-2.5-flash` via `GEMINI_API_KEY`; diagnosis chat grounded on verified disease knowledge base with fallback on Gemini failure.
- Weather: Open-Meteo (no key), 30-day history for wind risk analysis.
- Storage: private bucket, 8 MB limit, image-only uploads.
- Tables: `profiles`, `fields`, `scans` — RLS enabled, owner-only policies, field-ownership checks on scans; security linter reports 0 issues.
- AI analyze-image route: auth + rate limit (10/15 min) + image validation.

## Open questions & assumptions

- Known issues to fix: `/api/ai/diagnose-consult` lacks auth/rate limiting (main security gap); dead broken `client-sdk/agrivision-client.ts` (safe to delete); large unused Express routes (users, fields, scans, weather, agent workflow — frontend never calls them); rate-limit map grows unbounded; duplicate auth middleware on AI routes.
- Phone login depends on Supabase SMS provider (e.g. Twilio) being configured; not documented in `.env.example`.
- `src/data/mockData.ts` is actually the live crop list despite its name.
- All tables currently have 0 rows — no real user data yet; user was offered cleanup of the above issues (response pending).