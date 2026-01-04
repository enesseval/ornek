import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { QuestionCard } from '../../components/quiz/QuestionCard';
import { QuizService } from '../../services/quiz/QuizService';
import { useQuizStore } from '../../store/quiz-store';

export default function QuizSessionScreen() {
    const router = useRouter();
    const activeQuiz = useQuizStore(state => state.activeQuiz);
    const nextQuestion = useQuizStore(state => state.nextQuestion);

    // Local State
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isprocessing, setProcessing] = useState(false);
    const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
    const [correctAnswer, setCorrectAnswer] = useState<string | undefined>(undefined);

    const startTimeRef = useRef<number>(Date.now());

    // Timer (Countdown) logic REMOVED for Storyteller mode (Stress-free)
    const mode = activeQuiz?.mode || 'full';
    // const TOTAL_TIME ... removed

    // Initial check effect
    useEffect(() => {
        if (!activeQuiz || activeQuiz.status !== 'active') {
            console.log("SessionScreen: No active quiz found, redirecting");
            router.replace('/quiz/intro' as any);
        } else {
            startTimeRef.current = Date.now();
        }
    }, [activeQuiz?.sessionId]);

    // No timer effect.




    const handleAnswer = async (answer: string) => {
        if (isprocessing || !activeQuiz) return;

        setProcessing(true);
        setSelectedOption(answer);

        const timeTaken = Date.now() - startTimeRef.current;
        const currentQuestion = activeQuiz.questions[activeQuiz.currentQuestionIndex];

        // Optimistic UI
        const isCorrect = answer === currentQuestion.correctAnswer;
        setFeedback(isCorrect ? 'correct' : 'wrong');
        setCorrectAnswer(currentQuestion.correctAnswer);

        // Haptics
        if (isCorrect) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }

        // Processing (Submit to Logic) - Time is 0 for stress-free mode
        QuizService.submitAnswer(currentQuestion.id, answer, 0);

        // Delay for feedback
        setTimeout(() => {
            if (activeQuiz.currentQuestionIndex >= activeQuiz.totalQuestions - 1) {
                // Determine mock "time used" or just 0
                QuizService.completeSession(0, 0);
                router.replace('/quiz/result' as any);
            } else {
                nextQuestion();
                setSelectedOption(null);
                setFeedback(null);
                setProcessing(false);
                setCorrectAnswer(undefined);
                startTimeRef.current = Date.now();
            }
        }, 1200);
    };

    const handleQuit = () => {
        Alert.alert(
            "Çıkış Yap?",
            "İlerlemeniz kaydedilmeyecek.",
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Çık", style: "destructive", onPress: () => {
                        useQuizStore.getState().endQuiz('aborted');
                        router.replace('/(tabs)');
                    }
                }
            ]
        );
    };

    const formatTime = (totalSeconds: number) => {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (!activeQuiz) return null;

    const currentQuestion = activeQuiz.questions[activeQuiz.currentQuestionIndex];
    const progress = ((activeQuiz.currentQuestionIndex + 1) / activeQuiz.totalQuestions) * 100;

    return (
        <View className="flex-1">

            {/* Header: Progress Only (No Timer) */}
            <View className="px-6 py-4 flex-col space-y-4">
                {/* Row: Question Index + Question Progress Bar */}
                <View className="flex-row items-center space-x-3 mt-2">
                    {/* Index (Fixed) */}
                    <Text className="font-bold text-zinc-500 dark:text-zinc-400 text-sm w-10">
                        {activeQuiz.currentQuestionIndex + 1}/{activeQuiz.totalQuestions}
                    </Text>

                    {/* Question Progress Bar (Expands) */}
                    <View className="flex-1 h-4 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <View
                            className="h-full bg-zinc-900 dark:bg-zinc-400 rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </View>
                </View>
            </View>

            {/* Question Card */}
            <View className="flex-1 mt-4">
                <QuestionCard
                    question={currentQuestion}
                    selectedOption={selectedOption}
                    onAnswer={handleAnswer}
                    disabled={isprocessing}
                    correctAnswer={correctAnswer}
                />
            </View>

        </View>
    );
}
