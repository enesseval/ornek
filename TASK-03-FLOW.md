# TASK-03: UI/UX Flow & Cold Start Fix

**Context:**
Eliminate the empty home screen and force the user into a session.

**1. Refactor `HomeScreen` (`src/app/(tabs)/index.tsx`):**
- Extract logic: Move search, sort, filter, and `filteredWords` logic to a custom hook `src/hooks/useWordList.ts`.
- **Constraint:** `index.tsx` should only handle UI rendering.
- **Unlock Quiz:** Remove `disabled={words.length < 5}`. If words < 5, show a "Demo/Practice" action or allow starting with what they have.

**2. The Bridge Screen (`src/app/onboarding/success.tsx`):**
- Create this new screen.
- **UI:** High energy, "Plan Hazırlandı" title.
- **Logic:**
  - `useEffect`: Call `gemini.fetchStarterDeck` immediately.
  - Show a loading spinner inside the "Başla" button.
  - When data returns: Call `wordStore.addWords(data)` -> Enable button.
  - On Press: Navigate to `/quiz/intro` (REPLACE stack, don't push).
- **Fail-safe:** Even if logic fails, allow navigation to Home.

**3. Routing Update:**
- In `src/app/onboarding/user-info.tsx` (or final onboarding step), change navigation:
  - FROM: `router.push('/(tabs)')`
  - TO: `router.push('/onboarding/success')`