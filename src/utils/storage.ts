import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

// Note: MMKV is not supported in Expo Go.
// We are using AsyncStorage for compatibility.
// For production/development builds, we can switch back to MMKV for performance.

export const zustandStorage: StateStorage = {
    setItem: (name, value) => {
        return AsyncStorage.setItem(name, value);
    },
    getItem: async (name) => {
        const value = await AsyncStorage.getItem(name);
        return value ?? null;
    },
    removeItem: (name) => {
        return AsyncStorage.removeItem(name);
    },
};
