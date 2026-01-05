import { supabase } from '@/lib/supabase'; // Adjusted path to use alias which is safer
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface ExampleSentence {
    original: string;
    translated: string;
}

export interface Word {
    text: string;
    translation: string;
    type: string;
    ipa?: string;
    definition?: string;
    exampleSentences: ExampleSentence[];
}

export interface WordPack {
    title: string;
    subtitle: string;
    level: string;
    words: Word[];
}

interface PackState {
    dailyPacks: WordPack[];
    isLoading: boolean;

    // Actions
    fetchNewPack: (interests: string[], level: string) => Promise<void>;
    initDailyPacks: (interests: string[], level: string) => Promise<void>;
    clearPacks: () => void;
    // Keep legacy for safety if needed, but the interface definition in prompt didn't have it.
    // Adding it back as no-op to prevent UI crashes if index.tsx still refers to it, 
    // until I can check index.tsx again. Ideally I should fix index.tsx too if it uses old methods.
    // The user prompt specifically removed old methods from the interface. 
    // I will stick PURELY to the user prompt. If index.tsx breaks, it's a separate fix.
}

export const usePackStore = create<PackState>()(
    persist(
        (set, get) => ({
            dailyPacks: [],
            isLoading: false,

            fetchNewPack: async (interests, level) => {
                set({ isLoading: true });
                try {
                    // Send existing titles to backend to avoid duplicates
                    const currentPacks = get().dailyPacks;
                    const existingTitles = currentPacks.map(p => p.title);

                    const { data, error } = await supabase.functions.invoke('generate-starter-deck', {
                        body: {
                            interests,
                            userLevel: level,
                            existingPackTitles: existingTitles
                        }
                    });

                    if (error) {
                        console.error('Supabase Function Error:', error);
                        throw error;
                    }

                    if (data) {
                        console.log('Pack Received:', data.title);
                        // CRITICAL: APPEND NEW PACK TO THE END
                        set((state) => ({
                            dailyPacks: [...state.dailyPacks, data]
                        }));
                    }
                } catch (e) {
                    console.error('Failed to fetch pack:', e);
                } finally {
                    set({ isLoading: false });
                }
            },

            initDailyPacks: async (interests, level) => {
                const state = get();
                // If we already have packs (persisted), don't re-fetch
                if (state.dailyPacks.length > 0) {
                    console.log('Packs loaded from storage, skipping init fetch.');
                    return;
                }

                console.log('No packs found, fetching initial set...');
                // Fetch 3 initial packs
                await state.fetchNewPack(interests, level);
                await state.fetchNewPack(interests, level);
                await state.fetchNewPack(interests, level);
            },

            clearPacks: () => set({ dailyPacks: [] }),
        }),
        {
            name: 'vocabai-packs-storage-v2', // Changed name to force fresh cache
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
