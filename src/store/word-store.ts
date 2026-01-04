import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { LearningState } from '../types/quiz';

export interface Meaning {
    type: string;
    translation: string;
    definition?: string;
    example?: string;
}

export interface ExampleSentence {
    original: string;
    translated: string;
}

export interface Word {
    id: string;
    text: string;
    translation: string;
    type: string;
    definition?: string;
    meanings: Meaning[];
    exampleSentences: ExampleSentence[];
    createdAt: string;
    nativeLanguage: string;
    targetLanguage: string;
    phonetic?: string;
    level?: string;

    // Learning Stats
    learningState: LearningState;
    confidenceScore: number; // 0-100
    lastReviewDate: number | null; // Timestamp (UTC)
    consecutiveCorrect: number;
    stats: {
        correct: number;
        wrong: number;
    };
}

interface WordState {
    words: Word[];
    addWord: (word: Omit<Word, 'learningState' | 'confidenceScore' | 'lastReviewDate' | 'consecutiveCorrect' | 'stats'>) => void;
    removeWord: (id: string) => void;
    updateWordStats: (id: string, updates: Partial<Word>) => void;
    clearWords: () => void;
}

export const useWordStore = create<WordState>()(
    persist(
        (set) => ({
            words: [],
            addWord: (wordData) => set((state) => {
                const newWord: Word = {
                    ...wordData,
                    // Default learning values
                    learningState: 'NEW',
                    confidenceScore: 0,
                    lastReviewDate: null,
                    consecutiveCorrect: 0,
                    stats: { correct: 0, wrong: 0 }
                };
                return { words: [newWord, ...state.words] };
            }),
            removeWord: (id) => set((state) => ({ words: state.words.filter((w) => w.id !== id) })),
            updateWordStats: (id, updates) => set((state) => ({
                words: state.words.map((w) => w.id === id ? { ...w, ...updates } : w)
            })),
            clearWords: () => set({ words: [] }),
        }),
        {
            name: 'word-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
