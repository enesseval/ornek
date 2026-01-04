import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../utils/storage';

interface OnboardingState {
    isOnboardingCompleted: boolean;
    nativeLanguage: string;
    targetLanguage: string;
    interests: string[];
    level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'UNSURE' | null;
    name: string;
    age: string;
    gender: string;
    goals: string[];
    profileImage: string | null;
    userPersona: 'Student' | 'Professional' | 'Traveler' | 'General' | null;

    completeOnboarding: () => void;
    setNativeLanguage: (lang: string) => void;
    setTargetLanguage: (lang: string) => void;
    setInterests: (interests: string[]) => void;
    setLevel: (level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'UNSURE' | null) => void;
    setName: (name: string) => void;
    setAge: (age: string) => void;
    setGender: (gender: string) => void;
    setGoals: (goals: string[]) => void;
    setProfileImage: (uri: string | null) => void;
    setUserPersona: (persona: 'Student' | 'Professional' | 'Traveler' | 'General' | null) => void;
    reset: () => void;

    // Hydration state
    _hasHydrated: boolean;
    setHasHydrated: (state: boolean) => void;
}

export const useOnboardingStore = create<OnboardingState>()(
    persist(
        (set) => ({
            isOnboardingCompleted: false,
            nativeLanguage: 'tr-TR', // Default to Turkish context since user requested Turkish app
            targetLanguage: '',
            interests: [],
            level: null,
            name: '',
            age: '',
            gender: '',
            userPersona: null,
            goals: [],
            profileImage: null,

            completeOnboarding: () => set({ isOnboardingCompleted: true }),
            setNativeLanguage: (lang) => set({ nativeLanguage: lang }),
            setTargetLanguage: (lang) => set({ targetLanguage: lang }),
            setInterests: (interests) => set({ interests }),
            setLevel: (level) => set({ level }),
            setName: (name) => set({ name }),
            setAge: (age) => set({ age }),
            setGender: (gender) => set({ gender }),
            setGoals: (goals) => set({ goals }),
            setProfileImage: (uri) => set({ profileImage: uri }),
            setUserPersona: (persona) => set({ userPersona: persona }),
            reset: () => set({
                isOnboardingCompleted: false,
                nativeLanguage: 'tr-TR',
                targetLanguage: '',
                interests: [],
                level: null,
                name: '',
                age: '',
                gender: '',
                userPersona: null,
                goals: [],
                profileImage: null
            }),

            _hasHydrated: false,
            setHasHydrated: (state) => set({ _hasHydrated: state }),
        }),
        {
            name: 'onboarding-storage',
            storage: createJSONStorage(() => zustandStorage),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        }
    )
);
