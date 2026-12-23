# Project memory

## Product intent & audience

- **Agrivision-AI (CareCrop)**: crop-disease scanning app for farmers (India-focused). Core minimum: photograph a crop/leaf with camera or gallery → app returns crop name, crop type, disease, description, symptoms, prevention/treatment — plus a **sureness rating 1–10** (1–3 "Not sure", 4–6 "Okay but not fully sure", 7–8 "Good confidence", 9–10 "Completely sure") and disclaimer to confirm with a local agriculture officer.
- **Demo mode now (no sign-in)**: user explicitly removed authentication — app opens to a "Start Scanning" button; optional crop-type selection only, no fields/structures required.
- User is a beginner student; mentor-style guidance expected (simple English, short sentences).

## Brand personality & voice

- Practical, farmer-friendly utility; plain-language results. Disclaimer always shown: "AI suggestion, not a guaranteed diagnosis. Confirm with a local agriculture officer for serious cases."

## Visual design & UX direction

- React + Vite + Tailwind, lucide-react icons, `@/` path alias; no router — manual screen switching via back-history stack in `App.tsx`.
- Scan-first flow: Start Scanning → Take Photo (camera) or Upload Gallery → optional crop type → Analyze → result screen with sureness meter. All auth/login screens removed.
- No UI redesign or new libraries without user approval; fix existing UI only.

## Decisions, constraints & rationale

- Stack: React/Vite frontend; Express server (`npx tsx server.ts`, port 3001, `/api` proxy) **only** for one AI route using Google Gemini via `GEMINI_API_KEY` (server-only, `.env`). Env: `GEMINI_API_KEY`, `CORS_ORIGIN=http://localhost:5173` for local.
- AI analysis needs internet (Gemini); trained TFLite model may replace it later for offline scanning.
- **Cleanup done (assistant VERIFIED typecheck/build + live API test)**: deleted 11 unused Express routes, fake database/mock data, agent/weather services, dead `client-sdk/` folder, all Supabase auth code; server is one small file with just the AI route.
- **Training notebook**: `colab_train_crop_model.ipynb` — PlantVillage dataset, MobileNetV2 classifier on free Colab T4 (~15 min), exports `crop_disease_model.tflite` + `class_names.txt` for offline/mobile use. User wants to train the model themselves in Colab.
- **Workflow rules**: one task per message; 3-line file-change plan before edits; verify by running and label VERIFIED / NOT TESTED / ASSUMPTION; deletions only with explicit user yes, in small groups; never guess Gemini model names/limits — ask user to paste from Google AI Studio docs; ask at most one question when unsure; keep answers short.

## Open questions & assumptions

- Latest changes (demo mode, route deletions, sureness meter) were NOT TESTED live in a browser — verify by scanning a real leaf photo in the preview.
- Prior-audit bugs to re-check if still present: old history items showing latest result; fake weather/scans shown as real (weather/agent services deleted — confirm fully gone).
- Whether the Colab-trained TFLite model will replace the Gemini route (offline) or run alongside it — undecided.
- `CORS_ORIGIN` for deployed/public URL still unresolved if user deploys later.
- Supabase/DB storage removed with auth; scan history persistence in demo mode unclear (may be local-only).