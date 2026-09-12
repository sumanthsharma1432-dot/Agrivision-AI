# CareCrop Unified

One project that combines the CareCrop mobile-style interface with the AgriVision AI Studio backend.

## What is included

- CareCrop screens, navigation, scan history, fields, and Supabase integration.
- A local AgriVision API server with verified crop-disease knowledge.
- Gemini-backed responses in the **AI Assistant** screen. The Gemini key stays on the server and is never sent to the browser.

## First-time setup

1. Open this folder in VS Code.
2. Create a file named `.env.local` in this folder. Use `.env.example` as the template.
3. Add your Gemini key:

   ```env
   GEMINI_API_KEY=your_key_here
   ```

4. Copy these two values from the `.env` file of the original `carecrop-ai` project. They are required for the existing CareCrop login, fields, and scan history to start:

   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

5. In the VS Code terminal, run:

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

## Open the app

- CareCrop interface: `http://localhost:5173`
- Private AI API health check: `http://localhost:3001/api/health`

Keep the terminal open while using the app. Press `Ctrl + C` to stop both servers.

## Important security note

Never upload `.env.local`, never commit it to GitHub, and never place `GEMINI_API_KEY` in a `src/` file or a variable starting with `VITE_`.
