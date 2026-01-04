# TASK-01: Infrastructure & Performance Refactor

**Context:**
Migrate storage from slow `AsyncStorage` to `react-native-mmkv` and setup Supabase client.

**Credentials:**
- SUPABASE_URL: `https://mcymafbvkayozgdhhpgc.supabase.co`
- SUPABASE_ANON_KEY: `sb_publishable_Me10raUm7tW8xjuPo0Oi5A_3Q1ZO4bb`

**1. Install Dependencies:**
(Run these commands or equivalent)
- `npx expo install react-native-mmkv`
- `npx expo install @supabase/supabase-js`

**2. Environment Setup:**
- Update `.env` file with the Supabase credentials provided above as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- Create `src/lib/supabase.ts`: Initialize and export the Supabase client.

**3. High-Performance Storage (`src/utils/storage.ts`):**
- Create a storage utility using `react-native-mmkv`.
- Export a `zustand` storage adapter that replaces `createJSONStorage(() => AsyncStorage)`.
- **Constraint:** MMKV is synchronous. Remove async/await patterns from store initialization if present.

**4. Store Migration:**
- Refactor `src/store/word-store.ts`:
  - Use the new MMKV adapter.
  - Add action: `addWords(words: Word[])` for bulk insertion.
  - Ensure `learningState` defaults to 'NEW'.
- Refactor `src/store/onboarding-store.ts`:
  - Use the new MMKV adapter.

**5. Type Safety:**
- Review `src/types/quiz.ts`. Ensure `LearningState` is strictly typed ('NEW' | 'PRACTICING' | 'CONFIDENT' | 'MASTERED').