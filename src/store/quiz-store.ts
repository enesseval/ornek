import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface QuizStoreState {
    activeQuiz: any | null;
    lastResult: any | null;
    startQuiz: (session: any, questions: any[]) => void;
    submitAnswer: (questionId: string, answer: string, isCorrect: boolean, timeTaken: number) => void;
    nextQuestion: () => void;
    endQuiz: (reason?: 'completed' | 'aborted', result?: any) => void;
    clearQuiz: () => void;
}

export const useQuizStore = create<QuizStoreState>()(
    persist(
        (set, get) => ({
            activeQuiz: null,
            lastResult: null,

            startQuiz: (session, questions) => {
                console.log('[QuizStore] Start Quiz with', questions.length, 'questions');
                set({
                    activeQuiz: {
                        ...session,
                        questions,
                        currentQuestionIndex: 0,
                        totalQuestions: questions.length,
                        answers: {},
                        status: 'active'
                    },
                    lastResult: null
                });
            },

            submitAnswer: (questionId, answer, isCorrect) => set((state) => {
                if (!state.activeQuiz) return state;
                console.log('[QuizStore] Answer:', isCorrect ? 'Correct' : 'Wrong');
                return {
                    activeQuiz: {
                        ...state.activeQuiz,
                        answers: {
                            ...state.activeQuiz.answers,
                            [questionId]: { answer, isCorrect }
                        }
                    }
                };
            }),

            nextQuestion: () => set((state) => {
                if (!state.activeQuiz) return state;
                const nextIndex = state.activeQuiz.currentQuestionIndex + 1;
                console.log('[QuizStore] Next Question:', nextIndex);
                if (nextIndex >= state.activeQuiz.totalQuestions) {
                    // Auto-end? No, let UI handle it.
                    return state;
                }
                return {
                    activeQuiz: {
                        ...state.activeQuiz,
                        currentQuestionIndex: nextIndex
                    }
                };
            }),

            endQuiz: (reason = 'completed', result) => set((state) => {
                console.log('[QuizStore] End Quiz:', reason);
                return {
                    activeQuiz: null,
                    lastResult: result || {
                        correctCount: 0,
                        totalQuestions: 0
                    }
                };
            }),

            clearQuiz: () => set({ activeQuiz: null })
        }),
        {
            name: 'quiz-session-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
