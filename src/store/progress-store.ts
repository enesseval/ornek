import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface QuizSessionRecord {
    sessionId: string;
    timestamp: number;
    mode: 'mini' | 'full' | 'retry';
    xpEarned: number;
    platform: string;
    performance: {
        accuracy: number;
        totalQuestions: number;
    };
}

interface Streak {
    current: number;
    best: number;
    lastActiveDate: string | null; // ISO Date string
}

interface ProgressState {
    xp: number;
    level: number; // Derived from XP usually, but stored for quick access
    streak: Streak;
    history: QuizSessionRecord[];

    // Actions
    addXp: (amount: number) => void;
    updateStreak: () => void;
    addHistory: (record: QuizSessionRecord) => void;
    resetProgress: () => void; // For debug/testing
}

// Simple level calculation: Level = floor(sqrt(XP / 100)) + 1 or similar
// For now, let's keep it simple: 1 level per 1000 XP
const calculateLevel = (xp: number) => Math.floor(xp / 1000) + 1;

export const useProgressStore = create<ProgressState>()(
    persist(
        (set, get) => ({
            xp: 0,
            level: 1,
            streak: {
                current: 0,
                best: 0,
                lastActiveDate: null,
            },
            history: [],

            addXp: (amount) => set((state) => {
                const newXp = state.xp + amount;
                return {
                    xp: newXp,
                    level: calculateLevel(newXp)
                };
            }),

            updateStreak: () => set((state) => {
                const today = new Date().toISOString().split('T')[0];
                const lastActive = state.streak.lastActiveDate ? state.streak.lastActiveDate.split('T')[0] : null;

                if (lastActive === today) {
                    return state; // Already active today
                }

                const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
                let currentStreak = state.streak.current;

                if (lastActive === yesterday) {
                    currentStreak += 1;
                } else {
                    currentStreak = 1; // Reset or start
                }

                return {
                    streak: {
                        current: currentStreak,
                        best: Math.max(currentStreak, state.streak.best),
                        lastActiveDate: new Date().toISOString()
                    }
                };
            }),

            addHistory: (record) => set((state) => ({
                history: [record, ...state.history].slice(0, 100) // Keep last 100 sessions
            })),

            resetProgress: () => set({
                xp: 0,
                level: 1,
                streak: { current: 0, best: 0, lastActiveDate: null },
                history: []
            })
        }),
        {
            name: 'progress-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
