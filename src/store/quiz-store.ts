import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Question, QuizSession } from '../types/quiz';

interface ActiveQuizState extends QuizSession {
    questions: Question[];
    answers: Record<string, {
        answer: string;
        isCorrect: boolean;
        timeTaken: number;
    }>;
}

interface QuizResult {
    sessionId: string;
    xpEarned: number;
    correctCount: number;
    totalQuestions: number;
    improvedWordIds: string[];
    needsReviewWordIds: string[];
}

interface QuizStoreState {
    activeQuiz: ActiveQuizState | null;
    lastResult: QuizResult | null;

    // Actions
    startQuiz: (session: QuizSession, questions: Question[]) => void;
    submitAnswer: (questionId: string, answer: string, isCorrect: boolean, timeTaken: number) => void;
    nextQuestion: () => void;
    endQuiz: (reason?: 'completed' | 'aborted', result?: QuizResult) => void;
    clearQuiz: () => void;
}

export const useQuizStore = create<QuizStoreState>()(
    persist(
        (set, get) => ({
            activeQuiz: null,
            lastResult: null,

            startQuiz: (session, questions) => {
                set({
                    activeQuiz: {
                        ...session,
                        questions, // Store questions in the session for persistence
                        answers: {},
                    },
                    lastResult: null
                });
            },

            submitAnswer: (questionId, answer, isCorrect, timeTaken) => set((state) => {
                if (!state.activeQuiz) return state;
                return {
                    activeQuiz: {
                        ...state.activeQuiz,
                        answers: {
                            ...state.activeQuiz.answers,
                            [questionId]: { answer, isCorrect, timeTaken }
                        }
                    }
                };
            }),

            nextQuestion: () => set((state) => {
                if (!state.activeQuiz) return state;
                return {
                    activeQuiz: {
                        ...state.activeQuiz,
                        currentQuestionIndex: state.activeQuiz.currentQuestionIndex + 1
                    }
                };
            }),

            endQuiz: (reason = 'completed', result) => set((state) => {
                if (!state.activeQuiz) return state;
                return {
                    activeQuiz: {
                        ...state.activeQuiz,
                        status: reason
                    },
                    lastResult: result || null
                };
            }),

            clearQuiz: () => set({ activeQuiz: null })
        }),
        {
            name: 'quiz-session-storage', // Separate storage for isolation
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
