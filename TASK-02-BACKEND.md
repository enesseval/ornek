# TASK-02: Backend Security & Circuit Breaker

**Context:**
Move Gemini generation to Supabase Edge Function and implement fail-safe fetching.

**Secret Key:**
- GEMINI_API_KEY: `AIzaSyB76-BzalBeKCadcZaQpQQnXtTl3qRRbjg` (Use this ONLY in the Edge Function/Supabase secrets, never in Client).

**1. Supabase Edge Function (`supabase/functions/generate-starter-deck/index.ts`):**
- Create the function.
- **Logic:**
  - Receive `{ interests, userLevel, nativeLang, targetLang }`.
  - Call Gemini API using `Deno.env.get('GEMINI_API_KEY')`.
  - Prompt: "Generate 10 high-frequency words for [interests]. Return raw JSON array."
  - Return the JSON.
- **Note:** If you cannot deploy, create a mock implementation in the frontend service that simulates this API call structure for now, but structure it to be easily swapped with `supabase.functions.invoke`.

**2. Frontend Service (`src/services/gemini.ts`):**
- **Refactor:** Remove `analyzeWordStream` usage of the client-side key (or mark deprecated).
- **New Method:** `fetchStarterDeck(profile)`
- **Circuit Breaker Logic:**
  - Define `FALLBACK_DECK`: A constant array of 10 generic, valid `Word` objects (e.g., "Hello", "Time", "Water").
  - **Try:** Call `supabase.functions.invoke('generate-starter-deck', ...)`
  - **Timeout:** Enforce a 5-second timeout.
  - **Catch:** On ANY error (network, timeout, 500), log warning and return `FALLBACK_DECK`.
  - **Guarantee:** The function MUST return `Word[]` (10 items). Never throw.

**3. Security Check:**
- Ensure `EXPO_PUBLIC_GOOGLE_GEMINI_API_KEY` is NOT used in this new flow.