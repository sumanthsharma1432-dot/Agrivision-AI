# Project memory

## Product intent & audience

- **Agrivision-AI (CareCrop)**: crop-disease scanning app for farmers (India-focused, +91 phone normalization). Users photograph leaves; AI returns a real diagnosis or an honest "not sure / not a plant", plus treatment advice, weather/wind risk, and scan history. Phone-OTP login via Supabase.
- **MVP goal (user-defined)**: sign in → add field → upload leaf photo → real AI result or honest fallback → treatment advice → history persists across logout/login → works on a public link on a phone.
- User is a beginner student; mentor-style guidance expected (simple English, short sentences).

## Brand personality & voice

- Practical, farmer-friendly utility; concise plain-language explanations. Result screen must include the disclaimer: "AI suggestion, not a guaranteed diagnosis. Confirm with a local agriculture officer for serious cases."

## Visual design & UX direction

- React + Vite + Tailwind, lucide-react icons, `@/` path alias; no router — manual screen switching via back-history stack in `App.tsx`.
- Single-page flow: login → fields → scan → AI result/treatment → history.
- No UI redesign or new libraries without user approval; fix existing UI only.

## Decisions, constraints & rationale

- Stack: React/Vite frontend; Supabase (DB, auth, private photo storage) accessed directly from browser; Express server (port 3001, `/api` proxy) **only** for AI routes.
- AI: Google Gemini via `GEMINI_API_KEY` (server-only; browser gets only Supabase URL + anon key). Chat grounded on a disease knowledge base with fallback on failure.
- Weather: Open-Meteo (no key), 30-day history for wind risk.
- Uploads: private bucket, 8 MB limit, image-only.
- Tables: `profiles`, `fields`, `scans` — RLS, owner-only policies, field-ownership checks; security linter 0 issues.
- `/api/ai/analyze-image`: auth + rate limit (10/15 min) + image validation.
- **Workflow rules**: one task per message; 3-line file-change plan before edits; verify by running and label claims VERIFIED / NOT TESTED / ASSUMPTION; deletions only with explicit user yes, in small groups; never guess Gemini model names/limits — ask user to paste from Google AI Studio docs; ask at most one question when unsure; keep answers short.

## Open questions & assumptions

- **Unverified claims** (from prior report; treat as claims until checked in code/run): OTP login, analyze-image route limits, diagnose-consult lacking auth/rate limit, RLS policies, weather risk — all pending verification.
- Known issues claimed: `/api/ai/diagnose-consult` no auth/rate limit (main security gap); duplicate auth middleware on AI routes; unbounded rate-limit map; dead broken `client-sdk/agrivision-client.ts`; large unused Express routes (users, fields, scans, weather, 13-step agent workflow); `src/data/mockData.ts` is actually the live crop list; no tests; Express deployment not set up.
- Prior-audit bugs to re-check: sign-up lands on sign-in screen; Analyze button disabled when field chosen on Scan tab; old history items show latest result; fake weather/scans shown as real.
- Phone login depends on Supabase SMS provider; not documented in `.env.example`.
- All tables have 0 rows — nothing tested with real data.
- Pending: user to supply current Gemini model name/limits from Google AI Studio docs (not to be guessed).