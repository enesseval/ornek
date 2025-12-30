import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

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
    text: string; // The word itself
    translation: string; // The main translation selected
    type: string; // noun, verb, etc.
    definition?: string;
    meanings: Meaning[]; // Keep all meanings just in case
    exampleSentences: ExampleSentence[];
    createdAt: string;
    nativeLanguage: string;
    targetLanguage: string;
    phonetic?: string;
    level?: string;
}

interface WordState {
    words: Word[];
    addWord: (word: Word) => void;
    removeWord: (id: string) => void;
    clearWords: () => void;
}

export const useWordStore = create<WordState>()(
    persist(
        (set) => ({
            words: [],
            addWord: (word) => set((state) => ({ words: [word, ...state.words] })),
            removeWord: (id) => set((state) => ({ words: state.words.filter((w) => w.id !== id) })),
            clearWords: () => set({ words: [] }),
        }),
        {
            name: 'word-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
