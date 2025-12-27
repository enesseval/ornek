import { create } from 'zustand';

interface OnboardingState {
    nativeLanguage: string;
    targetLanguage: string;
    interests: string[];
    level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'UNSURE' | null;
    name: string;
    age: string;
    gender: string;
    goals: string[];

    setNativeLanguage: (lang: string) => void;
    setTargetLanguage: (lang: string) => void;
    setInterests: (interests: string[]) => void;
    setLevel: (level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'UNSURE' | null) => void;
    setName: (name: string) => void;
    setAge: (age: string) => void;
    setGender: (gender: string) => void;
    setGoals: (goals: string[]) => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
    nativeLanguage: 'tr-TR', // Default to Turkish context since user requested Turkish app
    targetLanguage: '',
    interests: [],
    level: null,
    name: '',
    age: '',
    gender: '',
    goals: [],

    setNativeLanguage: (lang) => set({ nativeLanguage: lang }),
    setTargetLanguage: (lang) => set({ targetLanguage: lang }),
    setInterests: (interests) => set({ interests }),
    setLevel: (level) => set({ level }),
    setName: (name) => set({ name }),
    setAge: (age) => set({ age }),
    setGender: (gender) => set({ gender }),
    setGoals: (goals) => set({ goals }),
}));
