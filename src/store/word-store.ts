import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../utils/storage';

export interface Word {
    id: string;
    text: string;
    translation: string;
    type: string;
    definition?: string;
    meanings: { type: string; translation: string; example?: string }[];
    exampleSentences: { original: string; translated: string }[];
    createdAt: string;
    nativeLanguage: string;
    targetLanguage: string;
    // Shell properties (kept for type compatibility with UI, but unused logic)
    learningState: 'NEW' | 'LEARNING' | 'REVIEW' | 'MASTERED';
    confidenceScore: number;
    lastReviewDate: number | null;
    consecutiveCorrect: number;
    stats: { correct: number; wrong: number; };
}

interface WordState {
    words: Word[];
    addWord: (word: any) => void;
    addWords: (words: any[]) => void;
    removeWord: (id: string) => void;
    updateWordStats: (id: string, updates: any) => void;
    clearWords: () => void;
}

export const useWordStore = create<WordState>()(
    persist(
        (set) => ({
            words: [],
            addWord: (word) => {
                console.log('[WordStore] Mock Add Word:', word.text);
            },
            addWords: (newWords) => set((state) => {
                // We actually accept words here to populate the UI from the mock service
                console.log(`[WordStore] Adding ${newWords.length} words to store.`);
                return { words: [...newWords, ...state.words] };
            }),
            removeWord: (id) => set((state) => ({
                words: state.words.filter((w) => w.id !== id)
            })),
            updateWordStats: (id, updates) => {
                console.log('[WordStore] Mock Update Stats', id);
            },
            clearWords: () => set({ words: [] }),
        }),
        {
            name: 'word-storage',
            storage: createJSONStorage(() => zustandStorage),
        }
    )
);
