import { create } from 'zustand';

export interface DevLog {
    id: string;
    timestamp: number;
    type: 'request' | 'response' | 'error';
    model?: string;
    data: any;
}

interface DevLogState {
    logs: DevLog[];
    addLog: (log: Omit<DevLog, 'id' | 'timestamp'>) => void;
    clearLogs: () => void;
}

export const useDevLogStore = create<DevLogState>((set) => ({
    logs: [],
    addLog: (log) => set((state) => ({
        logs: [{
            id: Math.random().toString(36).substring(7),
            timestamp: Date.now(),
            ...log
        }, ...state.logs].slice(0, 50) // Keep last 50
    })),
    clearLogs: () => set({ logs: [] })
}));
